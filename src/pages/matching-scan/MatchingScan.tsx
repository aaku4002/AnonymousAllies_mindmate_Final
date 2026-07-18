import React, { useEffect, useState } from "react";
import { Sparkles, User, Loader2, CheckCircle2, HeartHandshake, AlertCircle, RefreshCw } from "lucide-react";
import "./MatchingScan.css";

/**
 * MindMate — Scanning for Your Match
 * Compatibility-scan transition screen shown between finishing
 * a profile and landing in a new match's chat.
 */
export default function MatchingScan({ 
  matchName = "Username", 
  userRole = "seeker",
  partnerType = "human",
  onComplete,
  onChangePartnerType
}: { 
  matchName?: string; 
  userRole?: "seeker" | "helper";
  partnerType?: "human" | "ai";
  onComplete?: () => void; 
  onChangePartnerType?: (type: "human" | "ai") => void;
}) {
  const [found, setFound] = useState(false);
  const [noHumanFound, setNoHumanFound] = useState(false);
  const [isSearchingAgain, setIsSearchingAgain] = useState(0);

  useEffect(() => {
    // Reset scanning states when starting or restarting search
    setFound(false);
    setNoHumanFound(false);

    if (partnerType === "ai") {
      const timer = window.setTimeout(() => {
        setFound(true);
      }, 2500);
      return () => window.clearTimeout(timer);
    } else {
      // partnerType === "human"
      const timer = window.setTimeout(() => {
        setNoHumanFound(true);
      }, 3500);
      return () => window.clearTimeout(timer);
    }
  }, [partnerType, isSearchingAgain]);

  useEffect(() => {
    if (found && onComplete) {
      const navigationTimer = window.setTimeout(() => {
        onComplete();
      }, 1500);
      return () => window.clearTimeout(navigationTimer);
    }
  }, [found, onComplete]);

  const handleConvertToAI = () => {
    if (onChangePartnerType) {
      onChangePartnerType("ai");
    }
  };

  const handleRetrySearch = () => {
    setIsSearchingAgain((prev) => prev + 1);
  };

  return (
    <div className="mm-scan" id="match-scan-container">
      <div className="mm-scan__card" id="match-scan-card">
        <div className="mm-scan__eyebrow" id="match-scan-eyebrow">
          {partnerType === "ai" ? (
            <>
              <Sparkles size={14} className="text-[#8B5CF6]" />
              <span className="text-purple-700 font-medium">Instant AI Empathy Channel</span>
            </>
          ) : userRole === "seeker" ? (
            <>
              <HeartHandshake size={14} className="text-[#4A6D7C]" />
              <span>Compassionate Support Matchmaking</span>
            </>
          ) : (
            <>
              <Sparkles size={14} className="text-[#4A6D7C]" />
              <span>Helper Matchmaking Active</span>
            </>
          )}
        </div>

        <h1 className="mm-scan__title" id="match-scan-title">
          {partnerType === "ai"
            ? (userRole === "seeker" ? "Initializing Empathetic AI" : "Preparing AI Training Partner")
            : (noHumanFound 
                ? "Matchmaking Suspended"
                : (userRole === "seeker" ? "Connecting with a Listener" : "Connecting with Someone to Support"))
          }
        </h1>
        <p className="mm-scan__subtitle" id="match-scan-subtitle">
          {partnerType === "ai"
            ? (userRole === "seeker"
                ? "Spinning up a private, highly secure AI model customized to listen, understand, and comfort you 24/7."
                : "Setting up an AI-driven support seeker so you can practice active listening and comforting responses.")
            : (noHumanFound
                ? "Our peer matching pool is currently quiet. Please see the recommendations below to stay connected."
                : (userRole === "seeker" 
                    ? "Finding an empathetic, vetted companion who is ready to help, listen, and offer comfortable comfort."
                    : "Pairing you with a seeker who needs someone supportive, non-judgmental, and ready to help right now."))
          }
        </p>

        <div className="mm-scan__avatars" id="match-scan-avatars">
          <div className="mm-scan__avatar-block" id="user-avatar-block">
            <div className={`mm-scan__ring ${found ? "is-found" : ""} ${noHumanFound ? "is-failed" : ""}`} id="user-avatar-ring">
              <User size={40} strokeWidth={1.4} />
            </div>
            <span className="mm-scan__name" id="user-avatar-name">
              Me {userRole === "seeker" ? "(Seeker)" : "(Helper)"}
            </span>
          </div>
          
          <div className="mm-scan__avatar-block" id="partner-avatar-block">
            <div className={`mm-scan__ring ${found ? "is-found" : ""} ${noHumanFound ? "is-failed" : ""} ${partnerType === "ai" ? "border-purple-300 bg-purple-50" : ""}`} id="partner-avatar-ring">
              <User size={40} strokeWidth={1.4} className={partnerType === "ai" ? "text-purple-600" : ""} />
            </div>
            <span className="mm-scan__name" id="partner-avatar-name">
              {noHumanFound 
                ? "No Match Found" 
                : `${matchName} ${partnerType === "ai" ? "(AI)" : (userRole === "seeker" ? "(Helper)" : "(Seeker)")}`
              }
            </span>
          </div>
        </div>

        {!noHumanFound && (
          <div className="mm-scan__slider" id="match-scan-slider">
            <div className="mm-scan__track" />
            <div className="mm-scan__dot mm-scan__dot--start" />
            <div className="mm-scan__dot mm-scan__dot--handle animate-pulse" />
            <div className="mm-scan__dot mm-scan__dot--end" />
          </div>
        )}

        <div className={`mm-scan__status ${found ? "is-done" : ""} ${noHumanFound ? "is-error" : ""}`} id="match-scan-status">
          {found ? (
            <>
              <CheckCircle2 size={16} className={partnerType === "ai" ? "text-purple-600" : "text-emerald-600"} />
              <span>{partnerType === "ai" ? "AI Companion Online" : "Safe Peer Connection Established"}</span>
            </>
          ) : noHumanFound ? (
            <>
              <AlertCircle size={16} className="text-amber-600" />
              <span className="text-amber-800 font-semibold">No active peers online at this moment</span>
            </>
          ) : (
            <>
              <Loader2 size={16} className={`mm-spin ${partnerType === "ai" ? "text-purple-500" : "text-slate-500"}`} />
              <span>
                {partnerType === "ai"
                  ? "Calibrating conversational active listening weights..."
                  : (userRole === "seeker" 
                      ? "Matching with a person ready to help..." 
                      : "Connecting with someone who needs help...")
                }
              </span>
            </>
          )}
        </div>

        {noHumanFound && (
          <div className="mm-scan-fallback" id="scan-fallback-dialog">
            <div className="mm-scan-fallback__header">
              <Sparkles size={18} className="text-purple-600" />
              <h3 className="mm-scan-fallback__title">Don't wait alone. Connect with AI instantly</h3>
            </div>
            <p className="mm-scan-fallback__text">
              All our peer volunteers are currently offline or supporting other seekers. However, our highly specialized <strong>Empathetic AI Companion</strong> is ready right now to listen, offer comfort, and support you in a completely private safe room.
            </p>
            <div className="mm-scan-fallback__actions">
              <button 
                type="button" 
                className="mm-scan-fallback__btn mm-scan-fallback__btn--ai"
                onClick={handleConvertToAI}
              >
                <Sparkles size={14} />
                <span>Chat with AI Companion</span>
              </button>
              <button 
                type="button" 
                className="mm-scan-fallback__btn mm-scan-fallback__btn--wait"
                onClick={handleRetrySearch}
              >
                <RefreshCw size={14} />
                <span>Search Peers Again</span>
              </button>
            </div>
          </div>
        )}

        {!noHumanFound && (
          <p className="mm-scan__footnote" id="match-scan-footnote">
            <Sparkles size={12} className={partnerType === "ai" ? "text-purple-500" : "text-amber-500"} /> 
            {partnerType === "ai"
              ? "Your AI session is private, sandboxed, and highly empathetic."
              : (userRole === "seeker" 
                  ? "An anonymous, kind soul is joining your safe room." 
                  : "Thank you for volunteering your time and heart.")
            }
            <Sparkles size={12} className={partnerType === "ai" ? "text-purple-500" : "text-amber-500"} />
          </p>
        )}
      </div>
    </div>
  );
}