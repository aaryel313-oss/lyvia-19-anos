"use client";

import { useState } from "react";
import { Sparkles, MailOpen } from "lucide-react";

interface EnvelopeIntroProps {
  onOpenComplete: () => void;
}

export default function EnvelopeIntro({ onOpenComplete }: EnvelopeIntroProps) {
  const [opening, setOpening] = useState(false);

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    setTimeout(() => {
      onOpenComplete();
    }, 1150);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[#040a14] via-[#0a192f] to-[#0d274d] px-4 text-center overflow-hidden">
      {/* Estrelas e brilhos decorativos */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-12 left-10 h-2 w-2 rounded-full bg-celeste-400 animate-twinkle" />
        <div className="absolute top-28 right-14 h-1.5 w-1.5 rounded-full bg-white animate-twinkle" />
        <div className="absolute bottom-24 left-16 h-2 w-2 rounded-full bg-silver-300 animate-twinkle" />
        <div className="absolute bottom-36 right-12 h-2.5 w-2.5 rounded-full bg-celeste-400 animate-twinkle" />
        <div className="absolute top-1/3 left-1/4 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-celeste-500/10 blur-3xl" />
      </div>

      <p className="mb-6 text-xs uppercase tracking-[0.35em] text-celeste-400/90 flex items-center gap-2">
        <Sparkles className="h-4 w-4" /> Convite Especial <Sparkles className="h-4 w-4" />
      </p>

      {/* Envelope Interativo */}
      <button
        type="button"
        onClick={handleOpen}
        aria-label="Abrir convite dos 19 anos da Lyvia"
        className={`group relative w-full max-w-md cursor-pointer rounded-3xl p-1 transition-all duration-700 focus:outline-none ${
          opening ? "scale-105 opacity-0" : "hover:scale-[1.02] active:scale-[0.99]"
        }`}
      >
        <div className="relative overflow-hidden rounded-3xl border border-silver-300/35 bg-gradient-to-br from-[#0f294a] via-[#153966] to-[#0a192f] p-8 sm:p-10 shadow-[0_25px_70px_rgba(14,165,233,0.3)]">
          {/* Aba triangular superior do envelope */}
          <div
            className={`absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#1e4b82] to-[#123259] transition-transform duration-700 origin-top ${
              opening ? "-scale-y-100 opacity-30" : ""
            }`}
            style={{
              clipPath: "polygon(0 0, 100% 0, 50% 100%)",
            }}
          />

          {/* Cartão interno revelando a frase principal */}
          <div className="relative z-10 mt-10 rounded-2xl border border-white/20 bg-white/95 px-6 py-7 text-navy-900 shadow-xl">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-navy-900 to-celeste-600 text-white shadow-md ring-4 ring-celeste-400/30">
              <MailOpen className="h-5 w-5" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-celeste-600">
              Toque para abrir
            </p>
            <h1 className="mt-2 font-serif text-xl sm:text-2xl font-bold leading-snug text-navy-900">
              “Você está convidado para celebrar os 19 anos da Lyvia!”
            </h1>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-navy-900 px-5 py-2 text-xs font-semibold tracking-wider text-white group-hover:bg-celeste-600 transition-colors">
              Abrir convite 💙
            </div>
          </div>
        </div>
      </button>

      <p className="mt-6 text-xs text-silver-300/75">
        Toque no envelope acima para entrar
      </p>
    </div>
  );
}
