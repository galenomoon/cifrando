"use client";

import { usePWAInstall } from "@/hooks/use-pwa-install";
import { FiShare, FiDownload, FiX } from "react-icons/fi";

export function PWAInstallBanner() {
  const { status, install, dismiss } = usePWAInstall();

  const isVisible = status === "available" || status === "ios";

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-50 p-4 transition-transform duration-300 ${
        isVisible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="rounded-2xl border border-white/10 bg-[#1F1F1F] shadow-2xl">
        <div className="flex items-start gap-3 p-4">
          <div className="mt-0.5 shrink-0">
            <img
              src="/icons/icon-192x192.png"
              alt="cifrando"
              width={48}
              height={48}
              className="rounded-xl"
            />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold leading-tight text-white">
              cifrando
            </p>
            <p className="mt-0.5 text-xs text-white/50">
              Instale para acesso rápido como app
            </p>

            {status === "ios" && (
              <p className="mt-2 flex items-center gap-1 text-xs text-white/50">
                Toque em
                <FiShare className="inline h-3.5 w-3.5 shrink-0 text-white" />
                depois{" "}
                <span className="font-medium text-white">
                  &ldquo;Adicionar à Tela de Início&rdquo;
                </span>
              </p>
            )}
          </div>

          <button
            onClick={dismiss}
            className="shrink-0 rounded-full p-1 text-white/50 transition-colors hover:text-white"
            aria-label="Fechar"
          >
            <FiX className="h-4 w-4" />
          </button>
        </div>

        {status === "available" && (
          <div className="flex gap-2 border-t border-white/10 px-4 py-3">
            <button
              onClick={dismiss}
              className="flex-1 rounded-lg border border-white/10 py-2 text-sm text-white/70 transition-colors hover:text-white"
            >
              Agora não
            </button>
            <button
              onClick={install}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-white py-2 text-sm font-medium text-[#1F1F1F] transition-opacity hover:opacity-90"
            >
              <FiDownload className="h-3.5 w-3.5" />
              Instalar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
