import React, { useEffect, useState } from "react";
import { 
  Award, 
  Heart, 
  Sparkles, 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2, 
  Lock, 
  Flame, 
  ChevronRight,
  Sparkle
} from "lucide-react";
import { motion } from "motion/react";

interface BadgeType {
  id: string;
  name: string;
  pointsRequired: number;
  icon: React.ComponentType<any>;
  color: string;
  bgClass: string;
  borderColor: string;
  description: string;
}

const BADGES: BadgeType[] = [
  {
    id: "new_bud",
    name: "New bud",
    pointsRequired: 0,
    icon: Sparkle,
    color: "text-emerald-600",
    bgClass: "bg-emerald-50",
    borderColor: "border-emerald-200",
    description: "Welcome to MindMate! A fresh sprout ready to share warmth."
  },
  {
    id: "kind_supporter",
    name: "kind supporter",
    pointsRequired: 5,
    icon: Heart,
    color: "text-rose-600",
    bgClass: "bg-rose-50",
    borderColor: "border-rose-200",
    description: "An empathetic soul actively offering a gentle listening ear."
  },
  {
    id: "trusted_guide",
    name: "trusted guide",
    pointsRequired: 10,
    icon: Sparkles,
    color: "text-amber-600",
    bgClass: "bg-amber-50",
    borderColor: "border-amber-200",
    description: "A seasoned and warm companion providing comforting guidance."
  },
  {
    id: "community_mentor",
    name: "community mentor",
    pointsRequired: 15,
    icon: Award,
    color: "text-indigo-600",
    bgClass: "bg-indigo-50",
    borderColor: "border-indigo-200",
    description: "An inspiring beacon of support and active-listening mentorship."
  }
];

export default function SummaryPage({
  username,
  points,
  onRestart
}: {
  username: string;
  points: number;
  onRestart: () => void;
}) {
  const [unlockedCount, setUnlockedCount] = useState(0);

  useEffect(() => {
    const achieved = BADGES.filter(b => points >= b.pointsRequired).length;
    setUnlockedCount(achieved);
  }, [points]);

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center p-4 sm:p-6 md:p-8" id="summary-page-container">
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-2xl bg-white border border-[#EAE7E2] rounded-3xl p-6 sm:p-8 md:p-10 shadow-sm"
        id="summary-card"
      >
        {/* Header decoration */}
        <div className="flex justify-center mb-6" id="summary-badge-hero">
          <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 animate-pulse">
            <ShieldCheck size={36} strokeWidth={1.5} />
          </div>
        </div>

        {/* Title */}
        <div className="text-center space-y-2 mb-8" id="summary-title-wrapper">
          <h1 className="text-3xl font-semibold text-[#1A1C1E] tracking-tight">
            Session Completed
          </h1>
          <p className="text-sm text-[#4A6D7C] font-medium">
            Thank you for sharing your presence and energy, <span className="font-semibold text-gray-900">{username}</span>.
          </p>
          <p className="text-xs text-[#9A958F] max-w-md mx-auto leading-relaxed">
            Your connection has been disconnected safely, and all private chat buffers have been erased. Your earned points are saved to your anonymous username profile.
          </p>
        </div>

        {/* Points display card */}
        <div className="bg-[#FAF8F4] border border-[#EAE7E2] rounded-2xl p-6 mb-8 text-center" id="summary-points-card">
          <span className="text-xs font-semibold text-[#9A958F] uppercase tracking-wider block mb-1">
            Your Total Standing Points
          </span>
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="text-5xl font-extrabold text-[#1A1C1E] tracking-tight">
              {points % 1 === 0 ? points : points.toFixed(1)}
            </span>
            <span className="text-lg font-bold text-[#4A6D7C] bg-[#E8F1F2] px-2.5 py-1 rounded-lg">PTS</span>
          </div>
          <p className="text-xs text-[#4A6D7C] font-medium">
            You have unlocked <strong className="text-emerald-700">{unlockedCount} of {BADGES.length}</strong> available support badges.
          </p>

          {/* Simple progress bar to next badge */}
          {unlockedCount < BADGES.length && (
            <div className="mt-4 max-w-xs mx-auto" id="progress-bar-container">
              {(() => {
                const nextBadge = BADGES[unlockedCount];
                const prevBadgePoints = unlockedCount > 0 ? BADGES[unlockedCount - 1].pointsRequired : 0;
                const totalDiff = nextBadge.pointsRequired - prevBadgePoints;
                const currentDiff = points - prevBadgePoints;
                const pct = Math.min(100, Math.max(0, (currentDiff / totalDiff) * 100));
                return (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] text-[#9A958F]">
                      <span>Next badge: <strong>{nextBadge.name}</strong></span>
                      <span>{points % 1 === 0 ? points : points.toFixed(1)}/{nextBadge.pointsRequired} pts</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
                      <div 
                        className="h-full bg-[#4A6D7C] rounded-full transition-all duration-1000" 
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>

        {/* Badges Section */}
        <div className="space-y-4 mb-8" id="summary-badges-list">
          <h3 className="text-xs font-bold text-[#1A1C1E] uppercase tracking-wider mb-2 text-left">
            My Lifetime Achievements & Badges
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="badges-grid">
            {BADGES.map((badge) => {
              const isAchieved = points >= badge.pointsRequired;
              const IconComponent = badge.icon;

              return (
                <div 
                  key={badge.id}
                  className={`flex items-start gap-3.5 p-4 rounded-xl border transition-all duration-300 ${
                    isAchieved 
                      ? `${badge.bgClass} ${badge.borderColor} text-gray-900 shadow-sm relative overflow-hidden`
                      : "bg-white border-slate-100 text-slate-400 opacity-60"
                  }`}
                  id={`badge-card-${badge.id}`}
                >
                  {isAchieved && (
                    <div className="absolute top-0 right-0 w-8 h-8 bg-emerald-500/10 rounded-bl-full flex items-center justify-center text-emerald-600">
                      <CheckCircle2 size={12} className="ml-1.5 -mt-1.5" />
                    </div>
                  )}

                  <div className={`p-2.5 rounded-xl border ${
                    isAchieved 
                      ? `bg-white ${badge.borderColor} ${badge.color}` 
                      : "bg-slate-50 border-slate-100 text-slate-300"
                  }`}>
                    {isAchieved ? <IconComponent size={20} /> : <Lock size={20} />}
                  </div>

                  <div className="flex-1 text-left">
                    <div className="flex items-center gap-1.5">
                      <h4 className={`text-xs font-bold uppercase tracking-wide ${isAchieved ? "text-gray-900" : "text-slate-400"}`}>
                        {badge.name}
                      </h4>
                      <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                        isAchieved 
                          ? "bg-white/70 text-gray-700 border" 
                          : "bg-slate-100 text-slate-400"
                      }`}>
                        {badge.pointsRequired} pts
                      </span>
                    </div>
                    <p className="text-[11px] mt-1 leading-relaxed text-[#5C6370]">
                      {badge.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Call to action */}
        <div className="flex flex-col gap-3" id="summary-action-wrapper">
          <button
            onClick={onRestart}
            className="w-full bg-[#1A1C1E] text-white py-3.5 rounded-xl font-semibold text-sm hover:opacity-90 active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer"
            id="summary-return-btn"
          >
            <span>Return to Anonymous Home</span>
            <ArrowRight size={16} />
          </button>
          
          <div className="text-center text-[10px] text-[#9A958F]" id="summary-footer">
            Your points are preserved. Log in anytime with username <span className="font-semibold text-gray-600">"{username}"</span> to resume.
          </div>
        </div>
      </motion.div>
    </div>
  );
}
