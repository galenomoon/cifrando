"use client";

import { useState, useEffect } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export type PWAInstallStatus = "idle" | "available" | "ios" | "installed";

export function usePWAInstall() {
  const [status, setStatus] = useState<PWAInstallStatus>("idle");
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || /CriOS/.test(navigator.userAgent);
    const isInStandaloneMode =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const wasDismissed =
      localStorage.getItem("pwa-banner-dismissed") === "true";

    if (isInStandaloneMode || wasDismissed) return;

    if (isIOS) {
      setStatus("ios");
      return;
    }

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
      setStatus("available");
    };

    const handleAppInstalled = () => {
      setStatus("installed");
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  async function install() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setStatus("installed");
    } else {
      setStatus("idle");
    }
    setDeferredPrompt(null);
  }

  function dismiss() {
    localStorage.setItem("pwa-banner-dismissed", "true");
    setStatus("installed");
  }

  return { status, install, dismiss };
}
