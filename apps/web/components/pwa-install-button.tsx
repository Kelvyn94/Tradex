"use client";

import * as React from "react";
import { Download, Share } from "lucide-react";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export function InstallAppButton() {
  const [installPrompt, setInstallPrompt] = React.useState<InstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = React.useState(false);
  const [isAppleMobile, setIsAppleMobile] = React.useState(false);
  const [showInstructions, setShowInstructions] = React.useState(false);

  React.useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIsInstalled(standalone);

    const ua = window.navigator.userAgent;
    setIsAppleMobile(/iPad|iPhone|iPod/.test(ua) ||
      (ua.includes("Macintosh") && "ontouchend" in document));
    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const handleInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  async function handleInstall() {
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === "accepted") setIsInstalled(true);
      setInstallPrompt(null);
      return;
    }
    setShowInstructions((visible) => !visible);
  }

  if (isInstalled || (!installPrompt && !isAppleMobile)) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleInstall}
        aria-expanded={showInstructions}
        className="flex h-9 items-center gap-2 rounded-lg border border-teal-400/25 bg-teal-400/[0.08] px-3 text-xs font-semibold text-teal-200 transition hover:bg-teal-400/[0.14]"
      >
        {isAppleMobile ? <Share className="h-4 w-4" /> : <Download className="h-4 w-4" />}
        <span className="hidden sm:inline">Install app</span>
        <span className="sm:hidden">Install</span>
      </button>

      {showInstructions && (
        <div className="absolute right-0 top-12 z-[70] w-72 rounded-xl border border-white/10 bg-[#101b2a] p-4 shadow-2xl">
          <p className="text-sm font-semibold text-white">Install TRADEX on iPhone/iPad</p>
          <ol className="mt-2 list-decimal space-y-2 pl-4 text-xs leading-relaxed text-slate-300">
            <li>Open this site in Safari.</li>
            <li>Tap the Share button in Safari.</li>
            <li>Choose <strong className="text-white">Add to Home Screen</strong>.</li>
            <li>Tap Add. Open TRADEX from the new Home Screen icon.</li>
          </ol>
          <button
            type="button"
            onClick={() => setShowInstructions(false)}
            className="mt-3 text-xs font-medium text-teal-300 hover:text-teal-200"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}
