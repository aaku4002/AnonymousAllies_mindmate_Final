import React from "react";

interface LogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
}

export default function Logo({ className = "", size = 48, showText = true }: LogoProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`} id="mindmate-logo-wrapper">
      <img
        src="/src/assets/images/mindmate_logo_1784340329890.jpg"
        alt="MindMate Logo"
        width={size}
        height={size}
        className="rounded-xl object-contain shadow-xs border border-slate-100"
        referrerPolicy="no-referrer"
        id="mindmate-logo-img"
      />
      {showText && (
        <div className="flex flex-col text-left" id="mindmate-logo-text">
          <span className="font-sans font-bold tracking-wider text-sm text-slate-800 uppercase">
            MindMate
          </span>
          <span className="text-[10px] text-slate-400 font-medium">
            Share. Connect. Heal.
          </span>
        </div>
      )}
    </div>
  );
}
