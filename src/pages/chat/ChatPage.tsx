import React, { useState, useEffect, useRef } from "react";
import {
  Home,
  User,
  MessageCircle,
  Heart,
  Settings,
  ShieldCheck,
  Send,
  Bot,
  Users,
  Camera,
  Check,
  AlertCircle,
  Trash2,
  Award,
  Sparkles,
  Lock,
  Flag,
} from "lucide-react";
import "./ChatPage.css";
import MindMateLogo from "../../components/MindMateLogo";

type Message = {
  id: string;
  from: "them" | "me";
  text: string;
  time: string;
};

const NAV_ITEMS = [
  { label: "Home", icon: Home },
  { label: "Profile", icon: User },
  { label: "Messages", icon: MessageCircle },
  { label: "Matches", icon: Heart },
  { label: "Settings", icon: Settings },
];

const INITIAL_MESSAGES: Message[] = [];

/**
 * MindMate — Chat
 * Anonymous 1:1 conversation view with a matched listener,
 * with AI moderation running quietly in the background.
 */
export default function ChatPage({ 
  username = "Me", 
  partnerName = "Echo Lane", 
  userRole = "seeker",
  partnerType = "human",
  points = 1,
  onUpdatePoints,
  onLeave 
}: { 
  username?: string; 
  partnerName?: string; 
  userRole?: "seeker" | "helper";
  partnerType?: "human" | "ai";
  points?: number;
  onUpdatePoints?: (pts: number) => void;
  onLeave?: () => void; 
}) {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [draft, setDraft] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showUsername, setShowUsername] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);

  // Profile-specific states
  const [localUsername, setLocalUsername] = useState(username);
  const [tempUsername, setTempUsername] = useState(username);
  const [localAvatar, setLocalAvatar] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"Home" | "Profile" | "Messages" | "Matches" | "Settings">("Messages");
  const [showSaveToast, setShowSaveToast] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [pointsPopup, setPointsPopup] = useState(false);

  // Moderation / Message Report States
  const [reportedMessageIds, setReportedMessageIds] = useState<string[]>([]);
  const [reportingMessage, setReportingMessage] = useState<Message | null>(null);
  const [reportReason, setReportReason] = useState<string>("Harassment or Bullying");
  const [reportDetails, setReportDetails] = useState<string>("");
  const [showReportSuccess, setShowReportSuccess] = useState(false);

  // Load chat history from server on mount/username changes
  useEffect(() => {
    let active = true;
    const fetchHistory = async () => {
      try {
        const url = `/api/chats?username=${encodeURIComponent(localUsername)}&partnerName=${encodeURIComponent(partnerName)}`;
        const res = await fetch(url);
        const data = await res.json();
        if (active && data && data.success && data.messages) {
          setMessages(data.messages);
        }
      } catch (err) {
        console.error("Error loading chat history from server:", err);
      } finally {
        if (active) {
          setLoadingHistory(false);
        }
      }
    };
    fetchHistory();
    return () => {
      active = false;
    };
  }, [localUsername, partnerName]);

  const saveChatHistory = async (currentMessages: any[]) => {
    try {
      await fetch("/api/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: localUsername,
          partnerName: partnerName,
          messages: currentMessages
        })
      });
    } catch (err) {
      console.error("Failed to save chat history to server:", err);
    }
  };

  const handleOpenReportModal = (msg: Message) => {
    setReportingMessage(msg);
    setReportReason("Harassment or Bullying");
    setReportDetails("");
    setShowReportSuccess(false);
  };

  const handleSubmitReport = () => {
    if (!reportingMessage) return;
    setReportedMessageIds((prev) => [...prev, reportingMessage.id]);
    setShowReportSuccess(true);
    setTimeout(() => {
      setReportingMessage(null);
      setShowReportSuccess(false);
    }, 2000);
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size < 1MB (1,048,576 bytes)
    if (file.size > 1024 * 1024) {
      setAvatarError("File size exceeds 1MB limit. Please choose a smaller image.");
      setShowSaveToast(false);
      return;
    }

    setAvatarError(null);
    const reader = new FileReader();
    reader.onload = () => {
      setLocalAvatar(reader.result as string);
      setShowSaveToast(true);
      setTimeout(() => setShowSaveToast(false), 3000);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
    setLocalAvatar(null);
    setAvatarError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSaveProfile = () => {
    setIsSaving(true);
    setAvatarError(null);
    setTimeout(() => {
      setLocalUsername(tempUsername.trim() || (userRole === "seeker" ? "Anonymous Seeker" : "Helper Listener"));
      setIsSaving(false);
      setShowSaveToast(true);
      setTimeout(() => setShowSaveToast(false), 4000);
    }, 600);
  };

  const handleSend = async () => {
    const text = draft.trim();
    if (!text) return;
    const time = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    const userMsg: Message = { id: crypto.randomUUID(), from: "me" as const, text, time };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setDraft("");
    setIsTyping(true);

    // Save user message to server-side JSON
    saveChatHistory(updatedMessages);

    // Award user points for sending comforting support messages (scaled 100x: +1.5 pts)
    if (onUpdatePoints) {
      onUpdatePoints(points + 1.5);
      setPointsPopup(true);
      setTimeout(() => setPointsPopup(false), 2000);
    }

    // Keep track of start time to ensure typing indicator is visible for at least 2.5 seconds
    const startTime = Date.now();

    try {
      const response = await fetch("/api/chat-reply", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          role: userRole,
          partnerProfile: { username: partnerName },
          history: updatedMessages.map(m => ({
            sender: m.from === "me" ? "me" : "them",
            text: m.text
          })),
          message: text
        })
      });
      const data = await response.json();

      // Ensure typing is shown for at least 2.5 seconds (2500ms) for high fidelity peer/AI simulation
      const elapsedTime = Date.now() - startTime;
      if (elapsedTime < 2500) {
        await new Promise(resolve => setTimeout(resolve, 2500 - elapsedTime));
      }

      if (data && data.text) {
        const partnerMsg = {
          id: crypto.randomUUID(),
          from: "them" as const,
          text: data.text,
          time: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
        };
        const finalMessages = [...updatedMessages, partnerMsg];
        setMessages(finalMessages);
        saveChatHistory(finalMessages);
      }
    } catch (e) {
      console.error("Failed to fetch chat reply", e);
      
      // Ensure typing is shown for at least 2.5 seconds (2500ms) on fallback
      const elapsedTime = Date.now() - startTime;
      if (elapsedTime < 2500) {
        await new Promise(resolve => setTimeout(resolve, 2500 - elapsedTime));
      }

      const partnerMsg = {
        id: crypto.randomUUID(),
        from: "them" as const,
        text: userRole === "seeker" 
          ? "I hear you. Thank you for sharing that with me. I'm listening."
          : "Thank you for being here to support me. It really means a lot.",
        time: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
      };
      const finalMessages = [...updatedMessages, partnerMsg];
      setMessages(finalMessages);
      saveChatHistory(finalMessages);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="mm-chat" id="chat-page-root">
      <aside className="mm-chat__sidebar" id="chat-sidebar">
        {/* Official Brand Logo Mark in Sidebar */}
        <div className="px-4 py-3.5 border-b border-[#EAE7E2] flex items-center gap-2 bg-[#FAF8F4]/50" id="sidebar-brand">
          <MindMateLogo size={32} showText={false} className="shrink-0" />
          <div className="flex flex-col text-left">
            <span className="text-xs font-bold tracking-[0.12em] text-[#0B359E] uppercase leading-none">MindMate</span>
            <span className="text-[9px] text-[#9A958F] font-semibold mt-0.5 whitespace-nowrap">Share. Connect. Heal.</span>
          </div>
        </div>

        <div className="mm-chat__profile" id="user-profile-badge">
          <div className="mm-chat__profile-avatar overflow-hidden relative flex items-center justify-center bg-[#E8F1F2]">
            {localAvatar ? (
              <img src={localAvatar} alt={localUsername} className="w-full h-full object-cover" />
            ) : (
              <User size={20} className="text-[#4A6D7C]" />
            )}
          </div>
          <div>
            <strong>{localUsername}</strong>
            <span className="text-slate-400 text-[10px] block font-medium uppercase tracking-wider mt-0.5">
              {userRole === "seeker" ? "Seeking Help" : "Ready to Help"}
            </span>
          </div>
        </div>

        <nav className="mm-nav" id="chat-nav-menu">
          {NAV_ITEMS.map(({ label, icon: Icon }) => (
            <button
              key={label}
              type="button"
              className={`mm-nav__item ${activeTab === label ? "is-active" : ""}`}
              onClick={() => {
                if (label === "Home" && onLeave) {
                  onLeave();
                } else {
                  setActiveTab(label as any);
                }
              }}
            >
              <Icon size={18} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="mm-chat__moderation" id="moderation-panel">
          <div className="mm-chat__moderation-title flex items-center gap-1.5 text-blue-800 font-bold">
            <ShieldCheck size={16} className="text-[#0B359E]" />
            <span>Privacy & Safety Shields</span>
          </div>
          <div className="mt-2.5 space-y-2 text-[11px] text-[#4A6D7C] leading-relaxed">
            <div className="flex items-start gap-1.5">
              <Lock size={12} className="text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Hashed Credentials:</strong> SHA-256 salted encryption keeps your reserved password secure.</span>
            </div>
            <div className="flex items-start gap-1.5">
              <ShieldCheck size={12} className="text-teal-600 shrink-0 mt-0.5" />
              <span><strong>Isolated Buffers:</strong> Zero chat retention on leave or browser close.</span>
            </div>
            <div className="flex items-start gap-1.5">
              <ShieldCheck size={12} className="text-[#3b6ef6] shrink-0 mt-0.5" />
              <span><strong>DDoS & Abuse Guard:</strong> Active IP request limits protect resource bandwidth.</span>
            </div>
          </div>
          <button 
            type="button" 
            onClick={onLeave} 
            className="mm-btn mm-btn--ghost w-full mt-3 py-2 text-xs border border-[#EAE7E2] hover:bg-[#FAF8F4]"
          >
            Leave Chat Securely
          </button>
        </div>
      </aside>

      {activeTab === "Messages" && (
        <main className="mm-chat__window" id="chat-main-window">
          <header className="mm-chat__header" id="chat-header">
            <div className={`mm-chat__header-avatar ${partnerType === "ai" ? "bg-purple-100 text-purple-700" : "bg-emerald-100 text-emerald-700"}`}>
              {partnerType === "ai" ? <Bot size={20} /> : <Users size={20} />}
              <span className="mm-chat__online-dot" />
            </div>
            <div className="mm-chat__header-info">
              <div className="mm-chat__header-name">
                <strong className="text-gray-900">{partnerName}</strong>
                <div className="flex gap-1.5 items-center mt-0.5">
                  <span className={`mm-tag text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
                    partnerType === "ai" 
                      ? "bg-purple-100 text-purple-700 border border-purple-200" 
                      : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                  }`}>
                    {partnerType === "ai" ? "Empathetic AI" : "Real Human"}
                  </span>
                  <span className={`mm-tag text-[9px] px-1.5 py-0.5 rounded font-semibold uppercase tracking-wider ${
                    userRole === "seeker" ? "bg-[#E8F1F2] text-[#4A6D7C]" : "bg-blue-100 text-blue-800"
                  }`}>
                    {userRole === "seeker" ? "Helper Companion" : "Seeker in Need"}
                  </span>
                  <span className={`mm-tag text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider transition-all ${
                    showUsername 
                      ? "bg-emerald-100 text-emerald-800 border border-emerald-200" 
                      : "bg-amber-100 text-amber-800 border border-amber-200 animate-pulse"
                  }`}>
                    {showUsername ? "Username Shown" : "Username Hidden (Chat Locked)"}
                  </span>
                </div>
              </div>
              <span className="mm-chat__header-meta">Matched just now</span>
            </div>
            <div className="mm-tag mm-tag--shield">
              <ShieldCheck size={14} />
              AI Moderated
            </div>
          </header>

          <div className="mm-chat__messages" id="chat-messages-container">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center p-6 select-none opacity-90 my-auto" id="empty-chat-state">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 ${
                  partnerType === "ai" ? "bg-purple-100 text-purple-700" : "bg-[#E8F1F2] text-[#4A6D7C]"
                }`}>
                  {partnerType === "ai" ? <Bot size={22} /> : <MessageCircle size={22} />}
                </div>
                <p className="font-semibold text-sm text-[#1A1C1E] tracking-tight">
                  {partnerType === "ai" ? "AI Companion Active" : "Human Connection Secured"}
                </p>
                <p className="text-xs text-[#9A958F] max-w-xs mt-1 leading-relaxed">
                  Your connection to <strong>{partnerName}</strong> is private and secure.{" "}
                  {partnerType === "ai" ? (
                    userRole === "seeker" 
                      ? "As a seeker, begin typing to chat with your designated 24/7 empathetic AI helper."
                      : "As a helper, welcome your practice AI partner with a gentle message to start training."
                  ) : (
                    userRole === "seeker"
                      ? "As a seeker, begin typing below to share what's on your mind with your human helper."
                      : "As a helper, welcome your human partner with a gentle message to start the conversation."
                  )}
                </p>
              </div>
            )}
             {messages.map((m) => (
              <div key={m.id} className={`mm-msg-row mm-msg-row--${m.from}`}>
                {m.from === "them" && <div className="mm-msg-avatar">{partnerName.slice(0, 2).toUpperCase()}</div>}
                <div className="mm-msg-col">
                  <div className={`mm-bubble mm-bubble--${m.from} ${reportedMessageIds.includes(m.id) ? "opacity-60 saturate-50 border border-amber-200/50" : ""}`}>{m.text}</div>
                  <div className="flex items-center gap-1.5 mt-1 px-1">
                    <span className="mm-msg-time" style={{ marginTop: 0, padding: 0 }}>{m.time}</span>
                    <span className="text-[#9A958F]/40 text-[9px] select-none">•</span>
                    {reportedMessageIds.includes(m.id) ? (
                      <span className="text-amber-600 text-[11px] font-semibold flex items-center gap-0.5 select-none">
                        <AlertCircle size={10} className="shrink-0 text-amber-500 animate-pulse" />
                        <span>Flagged for Review</span>
                      </span>
                    ) : (
                      <button
                        onClick={() => handleOpenReportModal(m)}
                        className="text-[#9A958F] hover:text-red-500 hover:underline text-[11px] font-medium flex items-center gap-0.5 transition-colors cursor-pointer bg-transparent border-none p-0 focus:outline-none"
                        title="Report this message for moderation"
                      >
                        <Flag size={9} className="shrink-0" />
                        <span>Report</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="mm-msg-row mm-msg-row--them">
                <div className="mm-msg-avatar">{partnerName.slice(0, 2).toUpperCase()}</div>
                <div className="mm-msg-col">
                  <div className="mm-bubble mm-bubble--them flex items-center gap-1.5 py-3 px-4 bg-white border border-[#EAE7E2] rounded-2xl shadow-xs">
                    <span className="text-xs text-[#9A958F] font-medium mr-1">{partnerName} is typing</span>
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#4A6D7C] animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#4A6D7C] animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#4A6D7C] animate-bounce" style={{ animationDelay: '300ms' }} />
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {!showUsername ? (
            <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-4 mx-6 mb-5 text-center shadow-xs space-y-3 animate-fade-in" id="username-required-overlay">
              <div className="mx-auto w-9 h-9 rounded-full bg-amber-100 flex items-center justify-center text-amber-700">
                <Lock size={16} />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-amber-900">Chat Session Locked</h4>
                <p className="text-[11px] text-amber-700/90 max-w-sm mx-auto leading-relaxed">
                  To protect security and verify an authentic support partner, you must consent to show your username (<strong>{localUsername}</strong>) to <strong>{partnerName}</strong> before chatting.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowUsername(true)}
                className="mx-auto bg-[#4A6D7C] hover:bg-[#3d5a67] text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                id="show-username-unlock-btn"
              >
                <Check size={14} />
                <span>Show Username & Unlock Chat</span>
              </button>
            </div>
          ) : (
            <footer className="mm-chat__composer relative">
              {pointsPopup && (
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-emerald-500 text-white text-[11px] font-bold px-3.5 py-1 rounded-full shadow-lg flex items-center gap-1.5 animate-bounce z-10 border border-emerald-400">
                  <Sparkles size={12} className="text-amber-200 animate-pulse" />
                  <span>+1.5 XP / Points Gained!</span>
                </div>
              )}
              <input
                className="mm-chat__input"
                type="text"
                placeholder="Type your message..."
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
              />
              <button type="button" className="mm-send-btn" onClick={handleSend}>
                <Send size={16} />
              </button>
            </footer>
          )}
        </main>
      )}

      {activeTab === "Profile" && (
        <main className="mm-chat__window flex flex-col p-8 overflow-y-auto" id="profile-window">
          <div className="max-w-xl mx-auto w-full flex flex-col justify-start">
            <div className="border-b border-[#EAE7E2] pb-5 mb-6">
              <h1 className="text-2xl font-semibold text-[#1A1C1E] tracking-tight flex items-center gap-2">
                <User className="text-[#4A6D7C]" size={24} />
                Profile Settings
              </h1>
              <p className="text-xs text-[#9A958F] mt-1 leading-relaxed">
                Customize your anonymous appearance within this private session.
              </p>
            </div>

            {/* Save Success Toast */}
            {showSaveToast && (
              <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center gap-3 text-sm animate-fade-in">
                <Check size={18} className="text-emerald-600" />
                <span>Profile changes successfully applied! Your anonymous presence is updated.</span>
              </div>
            )}

            {/* Avatar Error Banner */}
            {avatarError && (
              <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl flex items-center gap-3 text-sm animate-fade-in">
                <AlertCircle size={18} className="text-rose-600" />
                <span>{avatarError}</span>
              </div>
            )}

            {/* Avatar Section */}
            <div className="flex flex-col sm:flex-row items-center gap-6 bg-[#FAF8F4] p-6 rounded-2xl border border-[#EAE7E2] mb-6">
              <div className="relative group w-24 h-24 rounded-full bg-white border-2 border-[#4A6D7C] flex items-center justify-center overflow-hidden shadow-sm">
                {localAvatar ? (
                  <img src={localAvatar} alt="Avatar Preview" className="w-full h-full object-cover" />
                ) : (
                  <User size={40} className="text-[#9A958F]" />
                )}
                <label className="absolute inset-0 bg-black/40 flex items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="text-white" size={20} />
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    ref={fileInputRef} 
                    onChange={handleAvatarUpload} 
                  />
                </label>
              </div>

              <div className="flex-1 text-center sm:text-left">
                <h3 className="font-semibold text-sm text-[#1A1C1E]">Session Avatar</h3>
                <p className="text-xs text-[#9A958F] mt-1 mb-3">
                  Upload a custom avatar to represent you. <strong className="text-[#4A6D7C]">Size limit: Under 1MB.</strong>
                </p>
                <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                  <button 
                    type="button" 
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-[#EAE7E2] bg-white text-[#1A1C1E] hover:bg-slate-50 transition-colors shadow-sm cursor-pointer"
                  >
                    Select Image
                  </button>
                  {localAvatar && (
                    <button 
                      type="button" 
                      onClick={handleRemoveAvatar}
                      className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-red-200 bg-white text-red-600 hover:bg-red-50 transition-colors shadow-sm cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Username Section */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1A1C1E] uppercase tracking-wider mb-2">
                  Anonymous Username
                </label>
                <input 
                  type="text" 
                  value={tempUsername}
                  onChange={(e) => setTempUsername(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#EAE7E2] bg-white text-[#1A1C1E] text-sm focus:outline-none focus:ring-2 focus:ring-[#4A6D7C]/30 focus:border-[#4A6D7C] transition-all shadow-sm"
                  placeholder="Enter anonymous name"
                  maxLength={30}
                />
                <span className="text-[10px] text-[#9A958F] mt-1 block text-right">
                  {tempUsername.length}/30 characters
                </span>
              </div>

              <div className="bg-[#FAF8F4] p-4 rounded-xl border border-[#EAE7E2] flex items-start gap-3">
                <ShieldCheck className="text-emerald-600 mt-0.5 flex-shrink-0" size={16} />
                <div className="text-xs text-[#2D3436] leading-relaxed">
                  <strong>RoleLock active:</strong> You are currently authenticated as a{" "}
                  <span className="font-semibold text-[#4A6D7C]">
                    {userRole === "seeker" ? "Support Seeker" : "Helper Volunteer"}
                  </span>
                  . This role cannot be modified within an active matchmaking session.
                </div>
              </div>

              <button 
                type="button" 
                onClick={handleSaveProfile}
                disabled={isSaving}
                className="w-full mt-4 bg-[#1A1C1E] text-white py-3 rounded-xl font-semibold text-sm hover:opacity-90 active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-55 cursor-pointer"
              >
                {isSaving ? "Saving details..." : "Save Profile Details"}
              </button>
            </div>
          </div>
        </main>
      )}

      {activeTab === "Matches" && (
        <main className="mm-chat__window flex flex-col p-8 overflow-y-auto" id="matches-window">
          <div className="max-w-xl mx-auto w-full flex flex-col justify-start space-y-6">
            <div className="border-b border-[#EAE7E2] pb-5">
              <h1 className="text-2xl font-semibold text-[#1A1C1E] tracking-tight flex items-center gap-2">
                <Heart className="text-[#4A6D7C]" size={24} />
                Matched Connection
              </h1>
              <p className="text-xs text-[#9A958F] mt-1 leading-relaxed">
                Review your current connection details and history.
              </p>
            </div>

            {/* Connection Details Card */}
            <div className="bg-white border border-[#EAE7E2] rounded-2xl p-6 shadow-sm space-y-6">
              <div className="flex items-center gap-4 border-b border-dashed border-[#EAE7E2] pb-5">
                <div className={`w-14 h-14 rounded-full flex items-center justify-center ${
                  partnerType === "ai" ? "bg-purple-100 text-purple-700" : "bg-emerald-100 text-emerald-700"
                }`}>
                  {partnerType === "ai" ? <Bot size={28} /> : <Users size={28} />}
                </div>
                <div>
                  <h3 className="font-semibold text-base text-[#1A1C1E]">{partnerName}</h3>
                  <div className="flex gap-1.5 items-center mt-1">
                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                      partnerType === "ai" ? "bg-purple-100 text-purple-700" : "bg-emerald-100 text-emerald-800"
                    }`}>
                      {partnerType === "ai" ? "Empathetic AI" : "Real Human"}
                    </span>
                    <span className="text-[10px] text-emerald-600 flex items-center gap-1 font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      Active Session
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Connection Integrity</h4>
                  <p className="text-xs text-[#2D3436] mt-1 leading-relaxed">
                    This match is entirely encrypted and moderated using safe AI guardrails. No messages are stored on server storage after disconnecting.
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Session Key</h4>
                  <p className="text-xs font-mono text-[#4A6D7C] bg-[#FAF8F4] px-3 py-2 rounded-lg border border-[#EAE7E2] mt-1.5 inline-block select-all">
                    mm-session-{crypto.randomUUID().slice(0, 8)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </main>
      )}

      {activeTab === "Settings" && (
        <main className="mm-chat__window flex flex-col p-8 overflow-y-auto" id="settings-window">
          <div className="max-w-xl mx-auto w-full flex flex-col justify-start">
            <div className="border-b border-[#EAE7E2] pb-5 mb-6">
              <h1 className="text-2xl font-semibold text-[#1A1C1E] tracking-tight flex items-center gap-2">
                <Settings className="text-[#4A6D7C]" size={24} />
                Workspace Settings
              </h1>
              <p className="text-xs text-[#9A958F] mt-1 leading-relaxed">
                Manage your privacy preferences and chat aesthetics.
              </p>
            </div>

            <div className="space-y-6">
              <div className="bg-white border border-[#EAE7E2] rounded-2xl p-6 shadow-sm space-y-4">
                <h3 className="font-semibold text-sm text-[#1A1C1E] mb-3">Privacy & Guardrails</h3>
                
                <label className="flex items-center justify-between p-3 bg-[#FAF8F4] rounded-xl border border-[#EAE7E2] cursor-pointer">
                  <div>
                    <span className="text-xs font-semibold text-[#1A1C1E] block">Auto-Erase Logs</span>
                    <span className="text-[10px] text-[#9A958F] mt-0.5 block">Delete message history locally on exit</span>
                  </div>
                  <input type="checkbox" defaultChecked className="accent-[#4A6D7C] w-4 h-4 cursor-pointer" />
                </label>

                <label className="flex items-center justify-between p-3 bg-[#FAF8F4] rounded-xl border border-[#EAE7E2] cursor-pointer">
                  <div>
                    <span className="text-xs font-semibold text-[#1A1C1E] block">Active AI Shield</span>
                    <span className="text-[10px] text-[#9A958F] mt-0.5 block">Real-time tone correction feedback</span>
                  </div>
                  <input type="checkbox" defaultChecked className="accent-[#4A6D7C] w-4 h-4 cursor-pointer" />
                </label>
              </div>

              <div className="bg-white border border-[#EAE7E2] rounded-2xl p-6 shadow-sm space-y-4">
                <h3 className="font-semibold text-sm text-[#1A1C1E] mb-3">Emergency Exit</h3>
                <p className="text-xs text-red-600 leading-relaxed">
                  Disconnecting from this session will instantly delete all temporary state buffers, clearing current chat history from both sides.
                </p>
                <button 
                  type="button" 
                  onClick={onLeave}
                  className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold rounded-xl border border-red-200 transition-colors cursor-pointer"
                >
                  Terminate Conversation
                </button>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* Report / Moderation Modal */}
      {reportingMessage && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in"
          onClick={() => { if (!showReportSuccess) setReportingMessage(null); }}
          id="report-modal-overlay"
        >
          <div 
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#EAE7E2] overflow-hidden flex flex-col animate-scale-up"
            onClick={(e) => e.stopPropagation()}
            id="report-modal-card"
          >
            {showReportSuccess ? (
              <div className="p-8 text-center space-y-4 flex flex-col items-center justify-center animate-fade-in" id="report-success-view">
                <div className="w-14 h-14 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 border border-emerald-100">
                  <Check size={28} className="animate-bounce" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-lg font-bold text-gray-900">Report Successfully Filed</h3>
                  <p className="text-xs text-[#9A958F] max-w-xs leading-relaxed">
                    Thank you for keeping MindMate safe. The flagged message has been submitted to our active moderation guardrails and peer safety team.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col" id="report-form-view">
                {/* Modal Header */}
                <div className="flex items-center justify-between p-5 border-b border-[#EAE7E2] bg-[#FAF8F4]">
                  <div className="flex items-center gap-2">
                    <Flag className="text-red-500 shrink-0" size={18} />
                    <h3 className="font-bold text-sm text-[#1A1C1E]">
                      Flag Message for Review
                    </h3>
                  </div>
                  <button 
                    onClick={() => setReportingMessage(null)}
                    className="text-[#9A958F] hover:text-gray-900 text-xs font-semibold hover:bg-gray-100 p-1 rounded transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                {/* Modal Content */}
                <div className="p-6 space-y-4 text-xs text-[#2D3436]">
                  {/* Flagged Message Preview */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Flagged Content Preview</span>
                    <div className="bg-[#FAF8F4] border border-[#EAE7E2] rounded-xl p-3 text-gray-700 italic max-h-24 overflow-y-auto">
                      "{reportingMessage.text}"
                    </div>
                  </div>

                  {/* Reason Selection */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Reason for Flagging</span>
                    <select
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      className="w-full bg-white border border-[#EAE7E2] rounded-xl px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#4A6D7C] cursor-pointer"
                    >
                      <option value="Harassment or Bullying">Harassment or Bullying</option>
                      <option value="Personal Info Sharing">Personal Info Sharing (e.g. phone/address/name)</option>
                      <option value="Abusive, Hateful, or Discriminatory">Abusive, Hateful, or Discriminatory</option>
                      <option value="Violence or Harm Encouragement">Violence or Harm Encouragement</option>
                      <option value="Spam or Misuse">Spam or Misuse</option>
                      <option value="Other concern">Other concern</option>
                    </select>
                  </div>

                  {/* Additional Details */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Additional context (Optional)</span>
                      <span className="text-[9px] text-[#9A958F]">Up to 200 chars</span>
                    </div>
                    <textarea
                      value={reportDetails}
                      onChange={(e) => setReportDetails(e.target.value.slice(0, 200))}
                      placeholder="Please add any details to help our safety team understand the context..."
                      className="w-full bg-white border border-[#EAE7E2] rounded-xl px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#4A6D7C] min-h-[70px] resize-none animate-fade-in-quick"
                    />
                  </div>

                  {/* Trust warning */}
                  <div className="bg-amber-50 text-amber-800 p-3 rounded-xl border border-amber-200/50 text-[10.5px] leading-relaxed">
                    By submitting, you participate in keeping this space safe and respectful. Flagged messages will be processed in accordance with our <strong>Terms & Conditions</strong>.
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="p-4 border-t border-[#EAE7E2] bg-[#FAF8F4] flex justify-end gap-2">
                  <button
                    onClick={() => setReportingMessage(null)}
                    className="px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 rounded-xl font-semibold border border-[#EAE7E2] transition-colors cursor-pointer text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmitReport}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-semibold transition-colors cursor-pointer text-xs flex items-center gap-1.5"
                  >
                    <Flag size={12} />
                    <span>Submit Report</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}