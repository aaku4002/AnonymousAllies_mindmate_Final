import React, { useState } from "react";
import { User, Lock, HeartHandshake, Sparkles, Bot, Users, AlertCircle, Loader2, Eye, EyeOff } from "lucide-react";
import "./LoginPage.css";
import MindMateLogo from "../../components/MindMateLogo";

/**
 * MindMate — Anonymous Login
 * Simple, calm sign-in screen with role selection (Seeker vs Helper)
 * and partner type (AI Companion vs Real Human Volunteer) to let users find exact compassionate matches.
 */
export default function LoginPage({ 
  onLogin,
  defaultRole = "seeker"
}: { 
  onLogin?: (username: string, role: "seeker" | "helper", partnerType: "human" | "ai") => void;
  defaultRole?: "seeker" | "helper";
}) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<"seeker" | "helper">(defaultRole);
  const [partnerType, setPartnerType] = useState<"human" | "ai">("human");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const finalUsername = username.trim() || (role === "seeker" ? "Anonymous Seeker" : "Helper Listener");

    try {
      const res = await fetch("/api/anonymous-entry", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: finalUsername,
          password: password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to verify or register anonymous user credentials.");
        setLoading(false);
        return;
      }

      if (onLogin) {
        onLogin(finalUsername, role, partnerType);
      }
    } catch (err) {
      console.error("Failed to connect to verification API:", err);
      // Fallback gracefully on backend connectivity issue
      if (onLogin) {
        onLogin(finalUsername, role, partnerType);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mm-login" id="login-container">
      <form className="mm-login__card" onSubmit={handleSubmit} id="login-form">
        <div className="mb-6 flex justify-center w-full" id="login-logo-wrapper">
          <MindMateLogo size={110} showText={true} />
        </div>

        <h1 className="mm-login__title" id="login-title" style={{ marginTop: '4px' }}>Anonymous Entry</h1>
        <p className="mm-login__subtitle" id="login-subtitle">Your identity stays private</p>

        <label className="mm-field" id="username-field-wrapper">
          <span className="mm-field__label">Username</span>
          <input
            id="username-input"
            className="mm-field__input"
            type="text"
            placeholder={role === "seeker" ? "e.g. LonelyOcean, CalmRiver" : "e.g. HealingRain, SoftWind"}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </label>

        <div className="w-full text-left mb-6" id="role-selector-container">
          <span className="mm-field__label block mb-2">My Focus Today</span>
          <div className="grid grid-cols-2 gap-3" id="role-selector-grid">
            <button
              id="role-btn-seeker"
              type="button"
              onClick={() => setRole("seeker")}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all ${
                role === "seeker"
                  ? "border-[#4A6D7C] bg-[#E8F1F2]/60 text-[#1A1C1E] shadow-sm font-semibold"
                  : "border-[#EAE7E2] bg-white text-[#9A958F] hover:border-gray-300"
              }`}
            >
              <Sparkles size={18} className={role === "seeker" ? "text-[#4A6D7C] mb-1.5" : "text-[#9A958F] mb-1.5"} />
              <span className="text-xs font-medium">I need support</span>
            </button>
            <button
              id="role-btn-helper"
              type="button"
              onClick={() => setRole("helper")}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all ${
                role === "helper"
                  ? "border-[#4A6D7C] bg-[#E8F1F2]/60 text-[#1A1C1E] shadow-sm font-semibold"
                  : "border-[#EAE7E2] bg-white text-[#9A958F] hover:border-gray-300"
              }`}
            >
              <HeartHandshake size={18} className={role === "helper" ? "text-[#4A6D7C] mb-1.5" : "text-[#9A958F] mb-1.5"} />
              <span className="text-xs font-medium">I want to help</span>
            </button>
          </div>
          <p className="text-[11px] text-[#9A958F] mt-2 text-center italic">
            {role === "seeker" 
              ? "You will be matched with a volunteer ready to listen with empathy." 
              : "You will be matched with someone seeking a warm, supportive ear."
            }
          </p>
        </div>

        <div className="w-full text-left mb-6" id="partner-type-selector-container">
          <span className="mm-field__label block mb-2">Preferred Connection Type</span>
          <div className="grid grid-cols-2 gap-3" id="partner-type-grid">
            <button
              id="partner-type-human"
              type="button"
              onClick={() => setPartnerType("human")}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all ${
                partnerType === "human"
                  ? "border-emerald-600 bg-emerald-50/60 text-emerald-950 shadow-sm font-semibold"
                  : "border-[#EAE7E2] bg-white text-[#9A958F] hover:border-gray-300"
              }`}
            >
              <Users size={18} className={partnerType === "human" ? "text-emerald-700 mb-1.5" : "text-[#9A958F] mb-1.5"} />
              <span className="text-xs font-medium">Real Human Peer</span>
            </button>
            <button
              id="partner-type-ai"
              type="button"
              onClick={() => setPartnerType("ai")}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all ${
                partnerType === "ai"
                  ? "border-purple-600 bg-purple-50/60 text-purple-950 shadow-sm font-semibold"
                  : "border-[#EAE7E2] bg-white text-[#9A958F] hover:border-gray-300"
              }`}
            >
              <Bot size={18} className={partnerType === "ai" ? "text-purple-700 mb-1.5" : "text-[#9A958F] mb-1.5"} />
              <span className="text-xs font-medium">Empathetic AI</span>
            </button>
          </div>
          <p className="text-[11px] text-[#9A958F] mt-2 text-center italic">
            {role === "seeker" 
              ? (partnerType === "human" 
                  ? "Connect with a real peer volunteer ready to listen, fully secure & anonymous." 
                  : "Connect with a custom 24/7 comforting AI, with zero waiting times.")
              : (partnerType === "human"
                  ? "Help and support a real anonymous person seeking assistance."
                  : "Practice active-listening skills with a training simulation.")
            }
          </p>
        </div>

        <div className="mm-field text-left w-full mb-5" id="password-field-wrapper">
          <span className="mm-field__label block mb-2">Private Password (optional)</span>
          <div className="relative flex items-center">
            <input
              id="password-input"
              className="mm-field__input w-full pr-10 pl-4 py-3 bg-white border border-[#EAE7E2] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4A6D7C]/30 focus:border-[#4A6D7C] transition-all shadow-sm"
              type={showPassword ? "text" : "password"}
              placeholder="Enter custom key to save session"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer flex items-center justify-center p-1 rounded-md"
              title={showPassword ? "Hide password" : "Show password"}
              disabled={loading}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 text-rose-900 text-xs rounded-xl flex items-start gap-2.5 text-left leading-relaxed animate-fade-in" id="login-error-container">
            <AlertCircle size={16} className="text-rose-600 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <button 
          className="mm-login__submit flex items-center justify-center gap-2 disabled:opacity-75 cursor-pointer" 
          type="submit" 
          id="login-submit-button"
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 size={16} className="animate-spin text-white" />
              <span>Verifying credentials...</span>
            </>
          ) : (
            "Find a Match"
          )}
        </button>

        <div className="mm-login__footer" id="login-footer">
          <Lock size={14} />
          <span>Private by design &middot; Secure anonymous access</span>
        </div>
      </form>
    </div>
  );
}