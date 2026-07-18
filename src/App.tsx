import React, { useState, useEffect } from "react";
import LandingPage from "./pages/landing/LandingPage";
import LoginPage from "./pages/Login/LoginPage";
import MatchingScan from "./pages/matching-scan/MatchingScan";
import ChatPage from "./pages/chat/ChatPage";
import SummaryPage from "./pages/summary/SummaryPage";
import LegalFooter from "./components/LegalFooter";

export default function App() {
  const [step, setStep] = useState<"landing" | "login" | "matching" | "chat" | "summary">("landing");
  const [username, setUsername] = useState<string>("Anonymous Seeker");
  const [partnerName, setPartnerName] = useState<string>("Echo Lane");
  const [role, setRole] = useState<"seeker" | "helper">("seeker");
  const [partnerType, setPartnerType] = useState<"human" | "ai">("human");
  const [points, setPoints] = useState<number>(1);

  // Load points from localStorage when username is verified or altered
  useEffect(() => {
    if (username) {
      const key = `mindmate_points_${username.trim().toLowerCase()}`;
      const saved = localStorage.getItem(key);
      if (saved) {
        setPoints(parseFloat(saved));
      } else {
        setPoints(1); // default starting points
        localStorage.setItem(key, "1");
      }
    }
  }, [username, step]);

  // Handle live point gains (e.g. sending helpful messages or starting sessions)
  const handleUpdatePoints = (newPoints: number) => {
    setPoints(newPoints);
    if (username) {
      const key = `mindmate_points_${username.trim().toLowerCase()}`;
      localStorage.setItem(key, newPoints.toString());
    }
  };

  // Fetch a creative partner name on mount from our backend API
  useEffect(() => {
    const fetchPartnerName = async () => {
      try {
        const res = await fetch("/api/suggest-names", {
          method: "POST",
          headers: { "Content-Type": "application/json" }
        });
        const data = await res.json();
        if (data && data.names && data.names.length > 0) {
          const randomIndex = Math.floor(Math.random() * data.names.length);
          setPartnerName(data.names[randomIndex]);
        }
      } catch (e) {
        console.error("Failed to suggest partner names, using default", e);
      }
    };
    fetchPartnerName();
  }, []);

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2D3436] flex flex-col justify-between">
      <div className="flex-1 flex flex-col justify-center">
        {step === "landing" && (
          <LandingPage onStart={(chosenRole) => {
            if (chosenRole) {
              setRole(chosenRole);
            }
            setStep("login");
          }} />
        )}

        {step === "login" && (
          <LoginPage 
            defaultRole={role}
            onLogin={(name, chosenRole, chosenPartnerType) => {
              setUsername(name);
              setRole(chosenRole);
              setPartnerType(chosenPartnerType);
              setStep("matching");
            }} 
          />
        )}

        {step === "matching" && (
          <MatchingScan 
            matchName={partnerName} 
            userRole={role}
            partnerType={partnerType}
            onChangePartnerType={(type) => setPartnerType(type)}
            onComplete={() => setStep("chat")} 
          />
        )}

        {step === "chat" && (
          <ChatPage 
            username={username} 
            partnerName={partnerName} 
            userRole={role}
            partnerType={partnerType}
            points={points}
            onUpdatePoints={handleUpdatePoints}
            onLeave={() => setStep("summary")} 
          />
        )}

        {step === "summary" && (
          <SummaryPage
            username={username}
            points={points}
            onRestart={() => setStep("landing")}
          />
        )}
      </div>
      <LegalFooter />
    </div>
  );
}
