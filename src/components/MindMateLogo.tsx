import React from "react";

interface MindMateLogoProps {
  className?: string;
  size?: number; // width/height of the emblem itself
  showText?: boolean;
}

export default function MindMateLogo({ className = "", size = 120, showText = true }: MindMateLogoProps) {
  return (
    <div className={`flex flex-col items-center justify-center text-center ${className}`} id="mindmate-brand-logo">
      {/* SVG Emblem */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="transition-transform duration-300 hover:scale-105"
        id="mindmate-logo-svg"
      >
        <defs>
          {/* Main Leaf Gradient */}
          <linearGradient id="leaf-gradient" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0B40C3" />
            <stop offset="100%" stopColor="#00A2FF" />
          </linearGradient>
        </defs>

        {/* Circular Dot Arc Over Leaves */}
        {/* Centers around x=50, y=55 with radius ~32. Range from 200 degrees to -20 degrees */}
        <g id="dot-arc">
          {/* Top/Center Large Dot */}
          <circle cx="50" cy="19" r="3.2" fill="#0B40C3" />

          {/* Right dots (getting smaller) */}
          <circle cx="61.5" cy="20.5" r="2.6" fill="#0B40C3" />
          <circle cx="72" cy="25" r="2.1" fill="#0A50E0" />
          <circle cx="80" cy="32" r="1.7" fill="#0072FF" />
          <circle cx="85" cy="40.5" r="1.3" fill="#008CFF" />
          <circle cx="87.5" cy="50" r="1.0" fill="#00A2FF" />

          {/* Left dots (getting smaller) */}
          <circle cx="38.5" cy="20.5" r="2.6" fill="#0B40C3" />
          <circle cx="28" cy="25" r="2.1" fill="#0A50E0" />
          <circle cx="20" cy="32" r="1.7" fill="#0072FF" />
          <circle cx="15" cy="40.5" r="1.3" fill="#008CFF" />
          <circle cx="12.5" cy="50" r="1.0" fill="#00A2FF" />
        </g>

        {/* Two Leaves Logo Mark */}
        <g id="leaves-mark">
          {/* Left Smaller Leaf */}
          <path
            d="M50 63 C 50 63, 40 50, 31 52 C 22 54, 25 65, 34 71 C 42 76, 49 71, 50 63 Z"
            fill="url(#leaf-gradient)"
          />
          {/* Negative cut (leaf vein) for Left Leaf */}
          <path
            d="M48 64 C 44 61, 38 59, 32 58 C 36 61, 41 63, 45 65 Z"
            fill="#ffffff"
          />

          {/* Right Larger, More Prominent Leaf */}
          <path
            d="M50 63 C 50 63, 48 41, 63 36 C 77 31, 74 53, 62 65 C 53 74, 50 67, 50 63 Z"
            fill="url(#leaf-gradient)"
          />
          {/* Negative cut (leaf vein) for Right Leaf */}
          <path
            d="M52 62 C 57 55, 62 48, 68 45 C 63 51, 59 58, 55 64 Z"
            fill="#ffffff"
          />
        </g>
      </svg>

      {showText && (
        <div className="mt-4 flex flex-col items-center" id="brand-text-container">
          {/* MindMate Text with dual coloring */}
          <h1 className="text-3xl font-bold tracking-tight select-none font-display leading-none flex items-center justify-center">
            <span className="text-[#0B359E]">Mind</span>
            <span className="text-[#009DFF]">Mate</span>
          </h1>

          {/* Line separated Tagline: Share. Connect. Heal. */}
          <div className="flex items-center gap-3 mt-2 w-full max-w-[280px]">
            <div className="flex-1 h-[1px] bg-gradient-to-r from-transparent to-[#0B359E]/30 relative">
              <span className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-[#0B359E]" />
            </div>
            <span className="text-[11px] font-bold tracking-[0.08em] text-[#4A5D7C] uppercase whitespace-nowrap">
              Share. Connect. Heal.
            </span>
            <div className="flex-1 h-[1px] bg-gradient-to-l from-transparent to-[#0B359E]/30 relative">
              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-[#0B359E]" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
