import React, { useState } from "react";
import { ShieldCheck, HeartHandshake, AlertTriangle, BookOpen, X, Sparkles, FileText, ExternalLink } from "lucide-react";

export default function LegalFooter() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"terms" | "privacy" | "crisis">("terms");

  const toggleModal = () => setIsOpen(!isOpen);

  return (
    <>
      {/* Global Footer available on all pages */}
      <footer className="w-full py-4 px-6 border-t border-[#EAE7E2] bg-[#FAF8F4] text-xs text-[#9A958F]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldCheck size={14} className="text-[#4A6D7C]" />
            <span>MindMate AI — Secure, Anonymous, Peer Emotional Support.</span>
          </div>
          
          <div className="flex items-center gap-2 text-[11px] bg-amber-50 text-amber-800 px-3 py-1.5 rounded-full border border-amber-200 max-w-lg text-center md:text-left">
            <AlertTriangle size={12} className="text-amber-600 shrink-0" />
            <span>
              <strong>Crisis Alert:</strong> Not an emergency service. Experiencing immediate risk? Call local emergency services or a hot-line.
            </span>
          </div>

          <div className="flex items-center gap-4 font-semibold text-[#4A6D7C]">
            <button
              onClick={() => {
                setActiveTab("terms");
                setIsOpen(true);
              }}
              className="hover:underline cursor-pointer"
            >
              Terms of Service
            </button>
            <span className="text-[#EAE7E2]">|</span>
            <button
              onClick={() => {
                setActiveTab("privacy");
                setIsOpen(true);
              }}
              className="hover:underline cursor-pointer"
            >
              Privacy Policy
            </button>
            <span className="text-[#EAE7E2]">|</span>
            <button
              onClick={() => {
                setActiveTab("crisis");
                setIsOpen(true);
              }}
              className="hover:underline cursor-pointer text-amber-700"
            >
              Crisis Help
            </button>
          </div>
        </div>
      </footer>

      {/* Interactive Modal */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in"
          onClick={toggleModal}
        >
          <div 
            className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-[#EAE7E2] overflow-hidden flex flex-col max-h-[85vh] animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-[#EAE7E2] bg-[#FAF8F4]">
              <div className="flex items-center gap-2">
                <BookOpen className="text-[#4A6D7C]" size={20} />
                <h3 className="font-display text-lg font-bold text-[#1A1C1E]">
                  Legal Framework & Safety Center
                </h3>
              </div>
              <button 
                onClick={toggleModal}
                className="p-1.5 rounded-full hover:bg-[#EAE7E2] text-[#9A958F] hover:text-[#1A1C1E] transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex border-b border-[#EAE7E2] bg-white">
              <button
                onClick={() => setActiveTab("terms")}
                className={`flex-1 py-3 px-4 text-sm font-semibold text-center border-b-2 transition-all cursor-pointer ${
                  activeTab === "terms"
                    ? "border-[#4A6D7C] text-[#4A6D7C] bg-[#FAF8F4]/50"
                    : "border-transparent text-[#9A958F] hover:text-[#1A1C1E] hover:bg-gray-50"
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <FileText size={16} />
                  <span>Terms & Conditions</span>
                </div>
              </button>
              <button
                onClick={() => setActiveTab("privacy")}
                className={`flex-1 py-3 px-4 text-sm font-semibold text-center border-b-2 transition-all cursor-pointer ${
                  activeTab === "privacy"
                    ? "border-[#4A6D7C] text-[#4A6D7C] bg-[#FAF8F4]/50"
                    : "border-transparent text-[#9A958F] hover:text-[#1A1C1E] hover:bg-gray-50"
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <ShieldCheck size={16} />
                  <span>Privacy Policy</span>
                </div>
              </button>
              <button
                onClick={() => setActiveTab("crisis")}
                className={`flex-1 py-3 px-4 text-sm font-semibold text-center border-b-2 transition-all cursor-pointer ${
                  activeTab === "crisis"
                    ? "border-amber-500 text-amber-700 bg-amber-50/30"
                    : "border-transparent text-[#9A958F] hover:text-[#1A1C1E] hover:bg-gray-50"
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <HeartHandshake size={16} />
                  <span>Crisis Disclaimer</span>
                </div>
              </button>
            </div>

            {/* Modal Content Area (Scrollable) */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-sm text-[#2D3436] leading-relaxed">
              {activeTab === "terms" && (
                <div className="space-y-4 animate-fade-in-quick">
                  <div className="border-l-4 border-[#4A6D7C] pl-4 py-1 bg-[#FAF8F4] mb-4">
                    <p className="font-semibold text-[#1A1C1E]">Terms & Conditions</p>
                    <p className="text-xs text-[#9A958F]">Last modified: July 2026</p>
                  </div>

                  <section className="space-y-2">
                    <h4 className="font-bold text-[#1A1C1E]">1. Acceptance of Terms</h4>
                    <p className="text-[#2D3436]">
                      By using MindMate AI, you agree to these Terms and Conditions. If you do not agree, please do not use the platform.
                    </p>
                  </section>

                  <section className="space-y-2">
                    <h4 className="font-bold text-[#1A1C1E]">2. Purpose of the Platform</h4>
                    <p className="text-[#2D3436]">
                      MindMate AI is an anonymous peer-support platform. It is designed to provide emotional support through AI-assisted matching and conversations with other users. It is not a substitute for professional medical, psychological, or psychiatric care.
                    </p>
                  </section>

                  <section className="space-y-2">
                    <h4 className="font-bold text-[#1A1C1E]">3. User Eligibility</h4>
                    <p className="text-[#2D3436]">
                      Users should be at least 13 years old (or the minimum age required by local law). Users under 18 should have parental or guardian permission where applicable.
                    </p>
                  </section>

                  <section className="space-y-2">
                    <h4 className="font-bold text-[#1A1C1E]">4. Anonymous Usage</h4>
                    <p className="text-[#2D3436] font-medium bg-red-50/50 p-3 rounded-lg border border-red-100/50">
                      Users should absolutely not share personal information such as: full names, phone numbers, home addresses, email addresses, passwords, or bank/payment details during conversations.
                    </p>
                  </section>

                  <section className="space-y-2">
                    <h4 className="font-bold text-[#1A1C1E]">5. Acceptable Use</h4>
                    <p className="text-[#2D3436]">
                      Users must not harass or bully others, use abusive, hateful, or discriminatory language, threaten or encourage violence, share illegal content, or spam the platform.
                    </p>
                  </section>

                  <section className="space-y-2">
                    <h4 className="font-bold text-[#1A1C1E]">6. AI Disclaimer</h4>
                    <p className="text-[#2D3436]">
                      AI helps analyze emotions and assist with matching. AI responses may not always be accurate. Important decisions should not be based solely on AI responses.
                    </p>
                  </section>

                  <section className="space-y-2">
                    <h4 className="font-bold text-amber-700">7. Crisis Situations</h4>
                    <p className="text-[#2D3436]">
                      MindMate AI is not an emergency service. If a user expresses an immediate risk of self-harm or harm to others, they should contact local emergency services or a trusted person immediately.
                    </p>
                  </section>

                  <section className="space-y-2">
                    <h4 className="font-bold text-[#1A1C1E]">8. Account Suspension</h4>
                    <p className="text-[#2D3436]">
                      We may suspend or remove users who violate these terms or misuse the platform.
                    </p>
                  </section>

                  <section className="space-y-2">
                    <h4 className="font-bold text-[#1A1C1E]">9. Changes to Terms</h4>
                    <p className="text-[#2D3436]">
                      We may update these Terms and Conditions from time to time.
                    </p>
                  </section>
                </div>
              )}

              {activeTab === "privacy" && (
                <div className="space-y-4 animate-fade-in-quick">
                  <div className="border-l-4 border-[#4A6D7C] pl-4 py-1 bg-[#FAF8F4] mb-4">
                    <p className="font-semibold text-[#1A1C1E]">Privacy Policy</p>
                    <p className="text-xs text-[#9A958F]">Last modified: July 2026</p>
                  </div>

                  <section className="space-y-2">
                    <h4 className="font-bold text-[#1A1C1E]">1. Information We Collect</h4>
                    <ul className="list-disc list-inside space-y-1 pl-2 text-[#2D3436]">
                      <li>Anonymous username or user ID</li>
                      <li>Messages shared on the platform</li>
                      <li>Device/browser information</li>
                      <li>Usage statistics</li>
                      <li>AI interaction logs (to improve the service)</li>
                    </ul>
                  </section>

                  <section className="space-y-2">
                    <h4 className="font-bold text-[#1A1C1E]">2. Information We Do Not Collect</h4>
                    <p className="text-[#2D3436]">
                      We do not intentionally collect: real names, physical addresses, banking information, government IDs, or other unnecessary personal details.
                    </p>
                  </section>

                  <section className="space-y-2">
                    <h4 className="font-bold text-[#1A1C1E]">3. How We Use Your Information</h4>
                    <p className="text-[#2D3436]">
                      We use your data to analyze emotions using AI, match users with suitable empathetic listeners, improve AI performance, maintain overall platform safety, and detect abuse or harmful behavior.
                    </p>
                  </section>

                  <section className="space-y-2">
                    <h4 className="font-bold text-[#1A1C1E]">4. Data Security</h4>
                    <p className="text-[#2D3436]">
                      We implement technical safety measures such as encryption during data transmission, secure cloud storage, and restrictive access controls for authorized personnel only.
                    </p>
                  </section>

                  <section className="space-y-2">
                    <h4 className="font-bold text-[#1A1C1E]">5. Data Sharing</h4>
                    <p className="text-[#2D3436]">
                      We do not sell personal data. We only share information if required by law or necessary to investigate serious safety concerns.
                    </p>
                  </section>

                  <section className="space-y-2">
                    <h4 className="font-bold text-[#1A1C1E]">6. AI Processing</h4>
                    <p className="text-[#2D3436]">
                      Messages may be processed by AI models (such as the Gemini API) to detect emotions, generate supportive peer suggestions, and optimize matching.
                    </p>
                  </section>

                  <section className="space-y-2">
                    <h4 className="font-bold text-[#1A1C1E]">7. User Rights</h4>
                    <p className="text-[#2D3436]">
                      Users may delete their anonymous account state, request deletion of stored data, and stop using the service at any time.
                    </p>
                  </section>

                  <section className="space-y-2">
                    <h4 className="font-bold text-[#1A1C1E]">8. Cookies</h4>
                    <p className="text-[#2D3436]">
                      We may use cookies or similar storage technologies to keep users logged into their session, improve site performance, and remember custom user preferences.
                    </p>
                  </section>

                  <section className="space-y-2">
                    <h4 className="font-bold text-[#1A1C1E]">9. Children's Privacy</h4>
                    <p className="text-[#2D3436]">
                      The platform is not intended for young children. If we discover that prohibited personal information from a child has been collected, we will take reasonable steps to remove it.
                    </p>
                  </section>
                </div>
              )}

              {activeTab === "crisis" && (
                <div className="space-y-5 animate-fade-in-quick">
                  <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 flex items-start gap-3">
                    <AlertTriangle className="text-amber-600 shrink-0 mt-0.5" size={20} />
                    <div>
                      <h4 className="font-bold text-amber-900 text-base">Important Emergency Disclaimer</h4>
                      <p className="text-amber-800 text-xs mt-1">Please read this carefully before continuing.</p>
                    </div>
                  </div>

                  <p className="text-[#2D3436] text-base leading-relaxed">
                    <strong>MindMate AI is an emotional support platform and is not a replacement for licensed mental health professionals, psychologists, psychiatrists, or emergency medical services.</strong>
                  </p>

                  <p className="text-[#2D3436]">
                    If you are experiencing a mental health emergency or are at immediate risk of harming yourself or others, please contact your local emergency services (e.g., 911 or 988) or a qualified mental health professional immediately.
                  </p>

                  <div className="pt-4 border-t border-[#EAE7E2] space-y-3">
                    <h5 className="font-bold text-[#1A1C1E]">Free, Immediate, and Confidential Crisis Hotlines:</h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="p-3 bg-[#FAF8F4] rounded-lg border border-[#EAE7E2]">
                        <p className="font-semibold text-[#1A1C1E]">National Suicide Prevention Lifeline</p>
                        <p className="text-[#4A6D7C] font-bold text-base mt-1">988 (Call or Text)</p>
                        <p className="text-xs text-[#9A958F] mt-0.5">Available 24/7 in English and Spanish</p>
                      </div>
                      <div className="p-3 bg-[#FAF8F4] rounded-lg border border-[#EAE7E2]">
                        <p className="font-semibold text-[#1A1C1E]">The Crisis Text Line</p>
                        <p className="text-[#4A6D7C] font-bold text-base mt-1">Text HOME to 741741</p>
                        <p className="text-xs text-[#9A958F] mt-0.5">Connect to a live Crisis Counselor 24/7</p>
                      </div>
                      <div className="p-3 bg-[#FAF8F4] rounded-lg border border-[#EAE7E2]">
                        <p className="font-semibold text-[#1A1C1E]">The Trevor Project (LGBTQ+ youth)</p>
                        <p className="text-[#4A6D7C] font-bold text-base mt-1">1-866-488-7386</p>
                        <p className="text-xs text-[#9A958F] mt-0.5">Available 24/7 (Call or Text)</p>
                      </div>
                      <div className="p-3 bg-[#FAF8F4] rounded-lg border border-[#EAE7E2]">
                        <p className="font-semibold text-[#1A1C1E]">International Resources</p>
                        <a 
                          href="https://findahelpline.com/" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-[#4A6D7C] font-bold text-sm inline-flex items-center gap-1 mt-1 hover:underline cursor-pointer"
                        >
                          <span>findahelpline.com</span>
                          <ExternalLink size={12} />
                        </a>
                        <p className="text-xs text-[#9A958F] mt-0.5">Find hotlines in your country instantly</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-[#EAE7E2] bg-[#FAF8F4] flex justify-between items-center text-xs text-[#9A958F]">
              <div className="flex items-center gap-1.5">
                <Sparkles size={14} className="text-amber-500" />
                <span>Made with care for healthy minds</span>
              </div>
              <button
                onClick={toggleModal}
                className="px-4 py-2 bg-[#4A6D7C] hover:bg-[#385360] text-white rounded-lg font-semibold transition-colors cursor-pointer"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
