"use client";

import { useEffect, useState } from "react";
import {
  Calendar,
  Clock,
  MapPin,
  Shirt,
  Sparkles,
  ExternalLink,
  Heart,
} from "lucide-react";
import EnvelopeIntro from "@/components/EnvelopeIntro";
import CountdownTimer from "@/components/CountdownTimer";
import RsvpSection from "@/components/RsvpSection";
import MusicSection from "@/components/MusicSection";

const MAPS_EMBED_URL =
  "https://maps.google.com/maps?q=-5.506336,-47.496899&z=17&output=embed";

const MAPS_EXTERNAL_URL =
  "https://www.google.com/maps/place/5%C2%B030'22.8%22S+47%C2%B029'48.8%22W/@-5.506336,-47.4994739,17z/data=!3m1!4b1!4m4!3m3!8m2!3d-5.506336!4d-47.496899?entry=ttu";

export default function HomePage() {
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [urlCode, setUrlCode] = useState<string | undefined>(undefined);
  const [secretStep, setSecretStep] = useState<0 | 1 | 2 | 3>(0);
  const [bombSeconds, setBombSeconds] = useState(60);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const codeParam = params.get("codigo");
    if (codeParam) {
      setUrlCode(codeParam);
      setEnvelopeOpened(true); // Abre direto se veio pelo link individual de gerenciamento
    }
  }, []);

  useEffect(() => {
    if (secretStep !== 2) {
      setBombSeconds(60);
      return;
    }
    const timer = setInterval(() => {
      setBombSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [secretStep]);

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#050d1a] via-[#0a192f] to-[#061121] text-slate-50 relative overflow-x-hidden">
      {!envelopeOpened && (
        <EnvelopeIntro onOpenComplete={() => setEnvelopeOpened(true)} />
      )}

      {/* Decoração sutil de estrelas e balões azul/prata */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-celeste-500/12 blur-3xl" />
        <div className="absolute top-40 left-8 h-2 w-2 rounded-full bg-celeste-400 animate-twinkle" />
        <div className="absolute top-64 right-10 h-1.5 w-1.5 rounded-full bg-white animate-twinkle" />
        <div className="absolute top-[45%] left-6 h-2 w-2 rounded-full bg-silver-300 animate-twinkle" />
        <div className="absolute top-[70%] right-8 h-2 w-2 rounded-full bg-celeste-400 animate-twinkle" />
      </div>

      <div className="relative z-10">
        {/* 1. CABEÇALHO / APRESENTAÇÃO DO CONVITE */}
        <header className="mx-auto max-w-3xl px-4 pt-14 pb-10 text-center">
          {/* Balões decorativos minimalistas */}
          <div className="mb-5 flex items-center justify-center gap-3">
            <span className="inline-block h-7 w-5 rounded-full bg-gradient-to-b from-celeste-400 to-celeste-600 opacity-80 animate-float shadow-md shadow-celeste-500/30" />
            <span className="inline-block h-9 w-7 rounded-full bg-gradient-to-b from-white to-silver-300 opacity-90 animate-float-slow shadow-md" />
            <span className="inline-block h-7 w-5 rounded-full bg-gradient-to-b from-[#1e4b82] to-navy-900 border border-silver-300/40 animate-float shadow-md" />
          </div>

          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-celeste-300 flex items-center justify-center gap-2">
            <Sparkles className="h-3.5 w-3.5" /> Celebração Especial <Sparkles className="h-3.5 w-3.5" />
          </p>

          <h1 className="mt-4 font-serif text-4xl sm:text-6xl font-bold tracking-tight silver-text">
            LYVIA – 19 ANOS
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-silver-200">
            Um novo ciclo começa e nada faria mais sentido do que comemorar esse dia ao lado de pessoas especiais. Prepare o sorriso e venha celebrar comigo! 💙
          </p>
        </header>

        {/* 2. CONTADOR REGRESSIVO */}
        <section className="mx-auto max-w-3xl px-4 py-6 text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-silver-300">
            Contagem regressiva · Horário de Brasília
          </p>
          <CountdownTimer />
        </section>

        {/* 3. INFORMAÇÕES DO EVENTO */}
        <section className="mx-auto max-w-3xl px-4 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="glass-card silver-border rounded-2xl p-5 text-center">
              <Sparkles className="mx-auto h-6 w-6 text-celeste-400" />
              <p className="mt-2 text-xs uppercase tracking-wider text-silver-400">
                Aniversariante
              </p>
              <p className="mt-1 font-serif text-lg font-bold text-white">
                Lyvia — 19 anos
              </p>
            </div>

            <div className="glass-card silver-border rounded-2xl p-5 text-center">
              <Calendar className="mx-auto h-6 w-6 text-celeste-400" />
              <p className="mt-2 text-xs uppercase tracking-wider text-silver-400">
                Data
              </p>
              <p className="mt-1 font-serif text-lg font-bold text-white">
                Sábado, 09/01/2027
              </p>
            </div>

            <div className="glass-card silver-border rounded-2xl p-5 text-center">
              <Clock className="mx-auto h-6 w-6 text-celeste-400" />
              <p className="mt-2 text-xs uppercase tracking-wider text-silver-400">
                Horário
              </p>
              <p className="mt-1 font-serif text-lg font-bold text-white">
                14h (Brasília)
              </p>
            </div>
          </div>
        </section>

        {/* 4. DRESS CODE AZUL OPCIONAL */}
        <section className="mx-auto max-w-3xl px-4 py-6">
          <div className="glass-card silver-border rounded-3xl p-6 sm:p-8 border-l-4 border-l-celeste-400">
            <div className="flex items-center gap-2.5 text-celeste-300">
              <Shirt className="h-5 w-5" />
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-white">
                Entre no clima da festa!
              </h2>
            </div>

            <p className="mt-3 text-sm sm:text-base leading-relaxed text-silver-100">
              💙 Nossa festa será AZUL! Para deixar esse momento ainda mais bonito, nossa sugestão é que você venha usando alguma peça azul: camisa, blusa, vestido ou qualquer outra. Mas é totalmente opcional! Venha de azul somente se já tiver alguma roupa nessa cor. O mais importante é ter você com a gente!
            </p>

            <p className="mt-3 text-xs sm:text-sm text-celeste-200/90 font-medium">
              Não precisa comprar roupa nova nem deixar de comparecer caso não tenha nenhuma peça azul. Sua presença é o que realmente importa!
            </p>
          </div>
        </section>

        {/* 5. LOCALIZAÇÃO E MAPA INTERATIVO */}
        <section id="localizacao" className="mx-auto max-w-3xl px-4 py-8">
          <div className="glass-card silver-border rounded-3xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-celeste-300 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" /> Localização
                </span>
                <h2 className="mt-1 font-serif text-2xl font-bold text-white">
                  Onde será a festa?
                </h2>
              </div>

              <a
                href={MAPS_EXTERNAL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-celeste-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-celeste-500 transition shadow-md"
              >
                Abrir no Google Maps
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>

            <div className="overflow-hidden rounded-2xl border border-silver-300/25 bg-navy-950">
              <iframe
                title="Mapa do local do aniversário de 19 anos da Lyvia"
                src={MAPS_EMBED_URL}
                className="h-72 sm:h-80 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>

        {/* 6 & 7. CONFIRMAÇÃO E GERENCIAMENTO / CANCELAMENTO */}
        <RsvpSection initialCode={urlCode} />

        {/* 8 & 9. ESCOLHA MUSICAL E RECOMENDAÇÕES */}
        <MusicSection />

        {/* 10. RODAPÉ TEMÁTICO + ACESSO DISCRETO EM "CONFIGURAÇÕES" */}
        <footer className="mt-12 border-t border-white/10 bg-navy-950/90 py-8 px-4 text-center">
          <p className="font-serif text-lg font-bold silver-text">
            Lyvia – 19 Anos
          </p>
          <p className="mt-1 text-xs text-silver-400 flex items-center justify-center gap-1">
            Feito com carinho para uma noite inesquecível <Heart className="h-3 w-3 text-celeste-400 fill-celeste-400" />
          </p>
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setSecretStep(1)}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] tracking-widest text-silver-400/45 hover:text-silver-200 hover:bg-white/10 transition"
            >
              •
            </button>
          </div>
        </footer>
      </div>
      {/* Easter egg interativo */}
      {secretStep > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4 text-center">
          <div className="glass-card silver-border w-full max-w-sm rounded-3xl p-6 sm:p-7 space-y-5">
            {secretStep === 1 && (
              <>
                <p className="font-serif text-xl font-bold text-white">
                  arthuzin apelão, so capa vapu
                </p>
                <button
                  type="button"
                  onClick={() => setSecretStep(2)}
                  className="w-full rounded-xl bg-celeste-600 py-3 px-4 text-sm font-semibold text-white hover:bg-celeste-500 transition"
                >
                  Voltar
                </button>
              </>
            )}

            {secretStep === 2 && (
              <>
                <div className="mx-auto inline-flex items-center justify-center rounded-2xl border border-rose-500/40 bg-rose-950/80 px-5 py-2.5">
                  <span className="font-mono text-3xl font-extrabold tracking-widest text-rose-400 animate-pulse">
                    00:{String(bombSeconds).padStart(2, "0")}
                  </span>
                </div>
                <p className="text-base font-bold text-rose-300 leading-relaxed">
                  seu celular vai em explodir em 1 minuto, a menos que vc mande 50 reais no pix 09515035376
                </p>
                <button
                  type="button"
                  onClick={() => setSecretStep(3)}
                  className="w-full rounded-xl bg-rose-600 py-3 px-4 text-sm font-semibold text-white hover:bg-rose-500 transition"
                >
                  Voltar
                </button>
              </>
            )}

            {secretStep === 3 && (
              <>
                <p className="font-serif text-xl font-bold text-emerald-300">
                  é brincadeira hahaha 😂💙
                </p>
                <p className="text-xs text-silver-300">
                  Voltando ao convite...
                </p>
                <button
                  type="button"
                  onClick={() => setSecretStep(0)}
                  className="w-full rounded-xl bg-emerald-600 py-3 px-4 text-sm font-semibold text-white hover:bg-emerald-500 transition"
                >
                  Voltar ao menu principal
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
