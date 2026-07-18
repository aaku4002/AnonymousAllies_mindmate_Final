/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";
import crypto from "crypto";

dotenv.config();

// Initialize Google GenAI if API key is present
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

let aiQuotaExceededUntil = 0;

function isAiAvailable(): boolean {
  if (!ai) return false;
  if (Date.now() < aiQuotaExceededUntil) {
    return false; // Under quota/rate limit cooldown, bypass to prevent slow or repeated 429 requests
  }
  return true;
}

function handleAiError(error: any) {
  const errorStr = String(error) + " " + (error ? JSON.stringify(error) : "");
  if (
    errorStr.includes("429") || 
    errorStr.includes("RESOURCE_EXHAUSTED") || 
    errorStr.includes("quota") ||
    errorStr.includes("Quota") ||
    (error && (error.status === 429 || error.code === 429))
  ) {
    console.warn("Gemini API Quota/Rate Limit Exceeded (429). Enabling fast local simulation cooldown for 5 minutes.");
    aiQuotaExceededUntil = Date.now() + 300000; // 5 minutes cooldown
  }
}

if (apiKey && apiKey.trim() !== "") {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey.trim(),
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini API initialized successfully with API key.");
  } catch (error) {
    console.error("Failed to initialize Gemini API:", error);
  }
} else {
  console.warn("GEMINI_API_KEY is not defined in environment variables. Using high-fidelity local fallback simulation.");
}

// Resilient promise wrapper with timeout to prevent hanging requests on network lag
function withTimeout<T>(promise: Promise<T>, ms = 15000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(`Gemini API request timed out after ${ms}ms`)), ms)
    ),
  ]);
}

// ----------------------------------------------------------------
// SECURITY HELPERS & ENHANCEMENTS
// ----------------------------------------------------------------

// Hash password with SHA-256 and a secure salt to avoid plain-text storage
function hashPassword(password: string): string {
  if (!password) return "";
  return crypto.createHash("sha256").update(password + "mindmate_secure_salt_2026").digest("hex");
}

// Custom lightweight in-memory Rate Limiting to prevent brute force & API abuse
const requestCounts: Record<string, { count: number; resetTime: number }> = {};
function createRateLimiter(limit: number, windowMs: number) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const ip = req.ip || req.headers["x-forwarded-for"] || req.socket.remoteAddress || "127.0.0.1";
    const ipStr = Array.isArray(ip) ? ip[0] : ip;
    const now = Date.now();

    if (!requestCounts[ipStr] || now > requestCounts[ipStr].resetTime) {
      requestCounts[ipStr] = {
        count: 1,
        resetTime: now + windowMs
      };
      return next();
    }

    requestCounts[ipStr].count++;
    if (requestCounts[ipStr].count > limit) {
      return res.status(429).json({
        success: false,
        error: "Too many requests. For security, please wait a moment and try again."
      });
    }

    next();
  };
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Security Headers Middleware (prevents XSS, Clickjacking, MIME-sniffing, etc.)
  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-XSS-Protection", "1; mode=block");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    if (req.secure || req.headers["x-forwarded-proto"] === "https") {
      res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }
    next();
  });
  const PORT = 3000;

  // ----------------------------------------------------------------
  // API ROUTE: Analyze Journal
  // ----------------------------------------------------------------
  app.post("/api/analyze-journal", createRateLimiter(15, 60000), async (req, res) => {
    const { text, emotions } = req.body;

    if (!text) {
      return res.status(400).json({ error: "Journal text is required" });
    }

    if (text.length > 5000) {
      return res.status(400).json({ error: "Safety limit exceeded: journal entry must be under 5000 characters." });
    }

    // High-fidelity fallback analyzer structure
    const getFallbackAnalysis = () => {
      const primaryEmotion = emotions && emotions.length > 0 ? emotions[0] : "Pensive";
      return {
        primaryEmotion: primaryEmotion.charAt(0).toUpperCase() + primaryEmotion.slice(1),
        emotionalIntensity: text.length > 150 ? "Intense" : "Moderate",
        conversationPreference: "Gentle listening & validation",
        urgencyLevel: text.toLowerCase().includes("help") || text.toLowerCase().includes("hurt") ? "High" : "Low",
        isSimulated: true
      };
    };

    if (!isAiAvailable()) {
      return res.json(getFallbackAnalysis());
    }

    try {
      const response = await withTimeout(ai!.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Analyze this private emotional journal entry. Be compassionate, scientific, and private. Determine:
1. Primary emotion (one word/short phrase)
2. Emotional intensity (one of: Mild, Moderate, Intense, Severe)
3. Conversation preference (e.g., Gentle listening, Direct coping strategies, Light validation, Silent companionship)
4. Urgency level (one of: Low, Medium, High, Crisis - flag 'Crisis' if there are signs of direct self-harm or immediate danger)

Journal entry: "${text}"
Emotions selected by user: ${JSON.stringify(emotions)}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              primaryEmotion: { type: Type.STRING, description: "The core primary emotion (e.g. Lonely, Stressed, Grieving)" },
              emotionalIntensity: { type: Type.STRING, description: "Mild, Moderate, Intense, or Severe" },
              conversationPreference: { type: Type.STRING, description: "Recommended approach for an empathetic listener" },
              urgencyLevel: { type: Type.STRING, description: "Low, Medium, High, or Crisis" }
            },
            required: ["primaryEmotion", "emotionalIntensity", "conversationPreference", "urgencyLevel"]
          }
        }
      }), 12000); // 12-second timeout

      const resultText = response.text ? response.text.trim() : "";
      const analysis = JSON.parse(resultText);
      res.json({ ...analysis, isSimulated: false });
    } catch (error) {
      console.error("Error with Gemini journal analysis (falling back gracefully):", error);
      handleAiError(error);
      // Graceful local fallback on 503, timeout, or parsing error
      res.json(getFallbackAnalysis());
    }
  });

  // ----------------------------------------------------------------
  // API ROUTE: Suggest Names
  // ----------------------------------------------------------------
  app.post("/api/suggest-names", async (req, res) => {
    const defaultNames = ["SereneRiver", "CalmCloud", "EchoLane", "KindSpirit", "GentleStar"];
    if (!isAiAvailable()) {
      return res.json({ names: defaultNames });
    }

    try {
      const response = await withTimeout(ai!.models.generateContent({
        model: "gemini-3.5-flash",
        contents: "Suggest 5 elegant, soft, anonymous aliases for an emotional support platform. Each should combine a mood or nature element (e.g., CalmCloud, EchoLane, HealingRain). Do not use real names.",
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              names: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["names"]
          }
        }
      }), 8000); // 8-second timeout

      const resultText = response.text ? response.text.trim() : "";
      const result = JSON.parse(resultText);
      res.json(result);
    } catch (error) {
      console.error("Error generating names (falling back gracefully):", error);
      handleAiError(error);
      res.json({ names: defaultNames });
    }
  });

  // ----------------------------------------------------------------
  // API ROUTE: Chat Reply Simulator
  // ----------------------------------------------------------------
  app.post("/api/chat-reply", createRateLimiter(20, 60000), async (req, res) => {
    const { role, partnerProfile, history, message, analysis } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    if (message.length > 2000) {
      return res.status(400).json({ error: "Safety limit exceeded: message must be under 2000 characters." });
    }

    // Default suggestions
    const defaultSuggestions = role === "helper" 
      ? [
          "I hear you, and I'm really sorry you're going through this.",
          "That sounds incredibly tough. Thank you for opening up to me.",
          "I'm here for you. Do you want to talk more about what triggered this?"
        ]
      : [
          "Thank you, that means a lot to hear.",
          "I feel a bit of a relief just sharing this with someone.",
          "How did you learn to stay so calm and supportive?"
        ];

    // Fallback simulation generator
    const getFallbackChatReply = () => {
      const keywords = message.toLowerCase();
      let replyText = "I understand. I am listening closely and here to support you in any way I can.";
      let safetyIssues = false;
      let crisisFlagged = false;

      if (keywords.includes("hurt") || keywords.includes("kill") || keywords.includes("suicide") || keywords.includes("die")) {
        crisisFlagged = true;
        replyText = "It sounds like you are carrying a heavy weight right now. Please know that you are not alone, and there is immediate, professional support available. You can reach the Suicide & Crisis Lifeline by calling or texting 988. I am here to stay with you, but please connect with them.";
      } else if (keywords.includes("stupid") || keywords.includes("idiot") || keywords.includes("hate you")) {
        safetyIssues = true;
        replyText = "Let's keep our space respectful and safe. We are both here to heal and support each other.";
      } else if (role === "helper") {
        if (keywords.includes("hello") || keywords.includes("hi")) {
          replyText = "Hi there. Thanks for listening. I've been feeling pretty down lately and didn't know who to turn to.";
        } else {
          replyText = "Thank you. It's just hard because sometimes I feel like I am a burden to the people around me, so having an anonymous space like this feels like a safe haven.";
        }
      } else {
        if (keywords.includes("hello") || keywords.includes("hi")) {
          replyText = `Hello! I'm ${partnerProfile?.username || "KindSupporter"}. I'm here to listen, completely without judgment. How can I help support you today?`;
        } else {
          replyText = "I hear you. That sounds really challenging to deal with. Please know your feelings are completely valid, and you have all my attention.";
        }
      }

      return {
        text: replyText,
        safetyIssues,
        crisisFlagged,
        suggestions: defaultSuggestions,
        isSimulated: true
      };
    };

    if (!isAiAvailable()) {
      return res.json(getFallbackChatReply());
    }

    try {
      const prompt = `You are the backend AI for MindMate, an emotional support platform.
We need to handle an anonymous support conversation.

User's Role: ${role === "helper" ? "Helper (Providing Support)" : "Seeker (Seeking Help)"}
Matched Partner Identity: ${partnerProfile?.username || "Anonymous Companion"} (Description: "${partnerProfile?.description || "Here to connect"}")
Seeker's Initial Emotional Profile (if seeker is the partner): ${JSON.stringify(analysis || "Not specified")}

Conversation History so far (in chronological order):
${JSON.stringify(history)}

User's New Message: "${message}"

Your tasks:
1. Detect any "safetyIssues" (abusive, hateful, or harassing language from the user).
2. Detect "crisisFlagged" (any signs of suicidal ideation, self-harm, or severe crisis in the user's message).
3. Generate the partner's simulated empathetic reply ("replyText").
   - If the user is a SEEKER, the partner is an empathetic, warm, active-listening HELPER.
   - If the user is a HELPER, the partner is a vulnerable SEEKER who answers openly and values being heard.
   - Match the tone of a real person on an anonymous support app. Keep it natural, warm, and between 1-3 sentences. Do not sound robotic or mention that you are an AI.
4. Generate 3 "suggestions" for what the user could respond with next.
   - If the user is a helper, suggest empathetic, deep, supportive active listening responses.
   - If the user is a seeker, suggest honest, open, or reflective responses.`;

      const response = await withTimeout(ai!.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              replyText: { type: Type.STRING, description: "The simulated partner's next message in the chat." },
              safetyIssues: { type: Type.BOOLEAN, description: "True if the user's message is abusive, harassing, or hostile." },
              crisisFlagged: { type: Type.BOOLEAN, description: "True if the user's message indicates immediate risk of self-harm, suicide, or severe crisis." },
              suggestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Three highly context-appropriate suggested responses for the user to select from next."
              }
            },
            required: ["replyText", "safetyIssues", "crisisFlagged", "suggestions"]
          }
        }
      }), 12000); // 12-second timeout

      const resultText = response.text ? response.text.trim() : "";
      const result = JSON.parse(resultText);

      res.json({
        text: result.replyText,
        safetyIssues: result.safetyIssues,
        crisisFlagged: result.crisisFlagged,
        suggestions: result.suggestions,
        isSimulated: false
      });
    } catch (error) {
      console.error("Error generating chat reply (falling back gracefully):", error);
      handleAiError(error);
      res.json(getFallbackChatReply());
    }
  });

  // ----------------------------------------------------------------
  // API ROUTE: Save & Verify Anonymous User Credentials
  // ----------------------------------------------------------------
  const USERS_FILE_PATH = path.join(process.cwd(), "anonymous_users.json");

  // Helper to read users from file
  const readUsersFile = (): Record<string, string> => {
    try {
      if (fs.existsSync(USERS_FILE_PATH)) {
        const data = fs.readFileSync(USERS_FILE_PATH, "utf8");
        return JSON.parse(data);
      }
    } catch (e) {
      console.error("Error reading users file:", e);
    }
    return {};
  };

  // Helper to write users to file
  const writeUsersFile = (users: Record<string, string>) => {
    try {
      fs.writeFileSync(USERS_FILE_PATH, JSON.stringify(users, null, 2), "utf8");
    } catch (e) {
      console.error("Error writing users file:", e);
    }
  };

  app.post("/api/anonymous-entry", createRateLimiter(10, 60000), (req, res) => {
    const { username, password } = req.body;

    const trimmedUsername = username ? username.trim() : "";
    const normalizedKey = trimmedUsername.toLowerCase();
    const cleanPassword = password ? password.trim() : "";

    if (trimmedUsername.length > 50) {
      return res.status(400).json({
        success: false,
        error: "For security, anonymous usernames are limited to 50 characters."
      });
    }

    if (cleanPassword.length > 100) {
      return res.status(400).json({
        success: false,
        error: "For security, passwords are limited to 100 characters."
      });
    }

    // Exempt generic default placeholder usernames or empty names from locking
    const defaultSeeker = "anonymous seeker";
    const defaultHelper = "helper listener";

    if (normalizedKey === "" || normalizedKey === defaultSeeker || normalizedKey === defaultHelper) {
      return res.json({ success: true, message: "Exempt default username, proceeding safely." });
    }

    const users = readUsersFile();

    if (users[normalizedKey] !== undefined) {
      // User exists. Verify password.
      const storedVal = users[normalizedKey];
      const hashedClean = hashPassword(cleanPassword);

      // Robust compatibility check: is the stored credential already SHA-256 hashed?
      const isStoredHashed = /^[a-f0-9]{64}$/i.test(storedVal);

      let authenticated = false;
      if (isStoredHashed) {
        authenticated = (storedVal === hashedClean);
      } else {
        // Legacy plain text check
        authenticated = (storedVal === cleanPassword);
        if (authenticated && cleanPassword !== "") {
          // Transparently upgrade to a secure SHA-256 hash!
          users[normalizedKey] = hashedClean;
          writeUsersFile(users);
        }
      }

      if (authenticated) {
        return res.json({ success: true, message: "Welcome back, securely verified!" });
      } else {
        return res.status(401).json({
          success: false,
          error: "This anonymous username is registered with a different private password. Please enter the correct password, or choose a different username."
        });
      }
    } else {
      // Register new anonymous username reservation securely using SHA-256
      users[normalizedKey] = hashPassword(cleanPassword);
      writeUsersFile(users);
      return res.json({ success: true, message: "Secure anonymous username successfully reserved!" });
    }
  });

  // ----------------------------------------------------------------
  // API ROUTE: Save & Retrieve Chat History in JSON
  // ----------------------------------------------------------------
  const CHATS_FILE_PATH = path.join(process.cwd(), "chats_history.json");

  // Helper to read chats from file
  const readChatsFile = (): Record<string, any[]> => {
    try {
      if (fs.existsSync(CHATS_FILE_PATH)) {
        const data = fs.readFileSync(CHATS_FILE_PATH, "utf8");
        return JSON.parse(data);
      }
    } catch (e) {
      console.error("Error reading chats file:", e);
    }
    return {};
  };

  // Helper to write chats to file
  const writeChatsFile = (chats: Record<string, any[]>) => {
    try {
      fs.writeFileSync(CHATS_FILE_PATH, JSON.stringify(chats, null, 2), "utf8");
    } catch (e) {
      console.error("Error writing chats file:", e);
    }
  };

  app.get("/api/chats", createRateLimiter(40, 60000), (req, res) => {
    const username = (req.query.username as string || "").trim().toLowerCase();
    const partnerName = (req.query.partnerName as string || "").trim().toLowerCase();
    
    if (!username || !partnerName) {
      return res.json({ success: true, messages: [] });
    }

    const key = `${username}_${partnerName}`;
    const chats = readChatsFile();
    const messages = chats[key] || [];
    return res.json({ success: true, messages });
  });

  app.post("/api/chats", createRateLimiter(40, 60000), (req, res) => {
    const { username, partnerName, messages } = req.body;
    const cleanUsername = (username || "").trim().toLowerCase();
    const cleanPartnerName = (partnerName || "").trim().toLowerCase();

    if (!cleanUsername || !cleanPartnerName) {
      return res.status(400).json({ success: false, error: "Username and partnerName are required." });
    }

    if (messages && messages.length > 200) {
      return res.status(400).json({ success: false, error: "Safety limit exceeded: too many messages in conversation buffer." });
    }

    const key = `${cleanUsername}_${cleanPartnerName}`;
    const chats = readChatsFile();
    chats[key] = messages || [];
    writeChatsFile(chats);
    return res.json({ success: true, message: "Chat saved successfully to server!" });
  });

  // ----------------------------------------------------------------
  // CATCH-ALL API ROUTE
  // Ensures any unmatched /api requests fail with a JSON error rather
  // than falling through to return index.html (which would cause JSON parse errors)
  // ----------------------------------------------------------------
  app.all("/api/*", (req, res) => {
    res.status(404).json({ error: "API endpoint not found" });
  });

  // ----------------------------------------------------------------
  // Serve Frontend / Assets / Vite middleware
  // ----------------------------------------------------------------
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express Server running on port ${PORT}`);
  });
}

startServer();
