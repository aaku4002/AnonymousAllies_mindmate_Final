import React, { useState } from "react";
import { ShieldCheck, HeartHandshake, Sparkles, X, ChevronLeft, ChevronRight, BookOpen } from "lucide-react";
import "./LandingPage.css";
import MindMateLogo from "../../components/MindMateLogo";

// Define the paths for the generated step-by-step visual illustrations
const chooseRoleImg = "/src/assets/images/tutorial_step_choose_role_1784342532413.jpg";
const anonymousMatchImg = "/src/assets/images/tutorial_step_anonymous_match_1784342571934.jpg";
const empatheticChatImg = "/src/assets/images/tutorial_step_empathetic_chat_1784342584095.jpg";

interface LandingPageProps {
  onStart?: (role: "seeker" | "helper") => void;
}

export default function LandingPage({ onStart }: LandingPageProps) {
  const [showTutorial, setShowTutorial] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const tutorialSteps = [
    {
      title: "Choose Your Focus",
      tag: "Step 1 of 3",
      desc: "Decide your path. Join as a 'Helper' to offer active listening, or enter as a 'Seeker' to share what is on your mind and find empathetic support.",
      image: chooseRoleImg,
      alt: "Selecting user focus: Seeker or Helper"
    },
    {
      title: "Secure Anonymous Match",
      tag: "Step 2 of 3",
      desc: "We pair you instantly and securely. Your true identity is entirely shielded from your partner, and you can secure your sessions with an optional password.",
      image: anonymousMatchImg,
      alt: "Connecting anonymously with state-of-the-art privacy"
    },
    {
      title: "Compassionate, Safe Space",
      tag: "Step 3 of 3",
      desc: "Talk in real-time with peer listeners or our customized 24/7 AI companion. Every conversation is guided by gentle, real-time safety moderation.",
      image: empatheticChatImg,
      alt: "Supportive dialogue with smart wellness indicators"
    }
  ];

  const handleNextStep = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      setShowTutorial(false);
      setCurrentStep(0);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  return (
    <div className="mm-landing">
      <div className="mm-landing__card">
        <div className="mm-landing__top">
          <div className="mm-brand">
            <MindMateLogo size={42} showText={false} className="shrink-0" />
            <div className="mm-brand__text">
              <span className="mm-brand__name">MINDMATE</span>
              <span className="mm-brand__tag">A calm space for compassionate connection</span>
            </div>
          </div>

          <div className="mm-pill">
            <Sparkles size={16} strokeWidth={2} />
            <span>Gentle support, whenever you need it</span>
          </div>
        </div>

        <h1 className="mm-landing__headline">
          Find a safe place to
          <br />
          be heard.
        </h1>

        <p className="mm-landing__body">
          MindMate connects you with compassionate listeners in a private,
          judgment-free space. Share what is on your mind, stay anonymous,
          and begin with a single calm step.
        </p>

        <div className="mm-landing__actions">
          <button 
            className="mm-btn mm-btn--primary" 
            type="button" 
            onClick={() => onStart?.("helper")}
          >
            Start Listening or Help Other
          </button>
          <button 
            className="mm-btn mm-btn--ghost" 
            type="button"
            onClick={() => {
              setCurrentStep(0);
              setShowTutorial(true);
            }}
          >
            Learn how it works
          </button>
        </div>

        <div className="mm-features">
          <div className="mm-feature-card">
            <ShieldCheck className="mm-feature-card__icon mm-feature-card__icon--blue" size={20} />
            <h3>Private</h3>
            <p>Your identity stays protected.</p>
          </div>
          <div className="mm-feature-card">
            <HeartHandshake className="mm-feature-card__icon mm-feature-card__icon--teal" size={20} />
            <h3>Compassionate</h3>
            <p>Matched with caring listeners.</p>
          </div>
          <div className="mm-feature-card">
            <Sparkles className="mm-feature-card__icon mm-feature-card__icon--violet" size={20} />
            <h3>Calm</h3>
            <p>A soothing experience from the start.</p>
          </div>
        </div>

        <div className="mm-checkin">
          <div className="mm-checkin__header">
            <div className="mm-checkin__icon">
              <HeartHandshake size={18} />
            </div>
            <div className="mm-checkin__text">
              <h4>Your calm check-in</h4>
              <span>Ready when you are</span>
            </div>
            <span className="mm-badge mm-badge--secure">Secure</span>
          </div>

          <div className="mm-checkin__mood">
            <div className="mm-checkin__mood-row">
              <span>Today&apos;s mood</span>
              <strong>Gentle</strong>
            </div>
            <div className="mm-checkin__mood-bar">
              <div className="mm-checkin__mood-fill" />
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Tutorial Modal Overlay */}
      {showTutorial && (
        <div className="mm-tutorial-overlay" onClick={() => setShowTutorial(false)}>
          <div className="mm-tutorial-modal" onClick={(e) => e.stopPropagation()}>
            <div className="mm-tutorial-modal__header">
              <div className="mm-tutorial-modal__title">
                <BookOpen size={20} className="text-[#3b6ef6]" />
                <span>How MindMate Works</span>
              </div>
              <button 
                className="mm-tutorial-modal__close"
                type="button"
                onClick={() => setShowTutorial(false)}
                aria-label="Close tutorial"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mm-tutorial-modal__content">
              <div className="mm-tutorial-image-container">
                <img 
                  src={tutorialSteps[currentStep].image} 
                  alt={tutorialSteps[currentStep].alt}
                  className="mm-tutorial-image"
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="mm-tutorial-step-tag">
                {tutorialSteps[currentStep].tag}
              </span>
              <h2 className="mm-tutorial-step-title">
                {tutorialSteps[currentStep].title}
              </h2>
              <p className="mm-tutorial-step-desc">
                {tutorialSteps[currentStep].desc}
              </p>
            </div>

            <div className="mm-tutorial-modal__footer">
              <div className="mm-tutorial-dots">
                {tutorialSteps.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`mm-tutorial-dot ${idx === currentStep ? "mm-tutorial-dot--active" : ""}`}
                    onClick={() => setCurrentStep(idx)}
                    aria-label={`Go to step ${idx + 1}`}
                  />
                ))}
              </div>

              <div className="mm-tutorial-nav">
                <button
                  type="button"
                  className="mm-tutorial-nav-btn"
                  onClick={handlePrevStep}
                  disabled={currentStep === 0}
                >
                  <ChevronLeft size={16} />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  className="mm-tutorial-nav-btn mm-tutorial-nav-btn--primary"
                  onClick={handleNextStep}
                >
                  <span>{currentStep === tutorialSteps.length - 1 ? "Got it" : "Next"}</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}