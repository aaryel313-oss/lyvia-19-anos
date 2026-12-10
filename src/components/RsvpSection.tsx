"use client";

import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import {
  CheckCircle2,
  Copy,
  Check,
  KeyRound,
  UserX,
  ArrowLeft,
  AlertCircle,
  Lock,
  Search,
} from "lucide-react";

interface GuestInfo {
  name: string;
  code: string;
  status: "confirmed" | "cancelled";
  confirmedAt: string;
  cancelledAt?: string | null;
  cancelReason?: string | null;
}

export default function RsvpSection({ initialCode }: { initialCode?: string }) {
  const [isOpen, setIsOpen] = useState<boolean | null>(null);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState(false);
  const [confirmedGuest, setConfirmedGuest] = useState<GuestInfo | null>(null);
  const [copiedType, setCopiedType] = useState<"code" | "link" | null>(null);

  // Gerenciamento via código individual
  const [lookupCode, setLookupCode] = useState(initialCode || "");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [managedGuest, setManagedGuest] = useState<GuestInfo | null>(null);

  // Fluxo de cancelamento
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [cancelSuccessMsg, setCancelSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/status")
      .then((r) => r.json())
      .then((d) => setIsOpen(Boolean(d.isOpen)))
      .catch(() => setIsOpen(true));
  }, []);

  useEffect(() => {
    if (initialCode) {
      setLookupCode(initialCode.toUpperCase());
      handleLookup(initialCode.toUpperCase());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCode]);

  const fireBlueSilverConfetti = () => {
    confetti({
      particleCount: 95,
      spread: 75,
      origin: { y: 0.65 },
      colors: ["#0a192f", "#0ea5e9", "#38bdf8", "#ffffff", "#cbd5e1"],
    });
  };

  const handleConfirm = async (allowSameName = false) => {
    setError(null);
    setDuplicateWarning(false);
    setLoading(true);

    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, allowSameName }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.duplicateNameWarning) {
          setDuplicateWarning(true);
        }
        setError(data.error || "Não foi possível confirmar sua presença.");
        return;
      }

      setConfirmedGuest(data.guest);
      setManagedGuest(data.guest);
      setLookupCode(data.guest.code);
      setName("");
      fireBlueSilverConfetti();
    } catch {
      setError("Falha de conexão. Verifique sua internet e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleLookup = async (codeToSearch?: string) => {
    const target = (codeToSearch ?? lookupCode).trim().toUpperCase();
    if (!target) {
      setLookupError("Digite seu código individual.");
      return;
    }

    setLookupLoading(true);
    setLookupError(null);
    setCancelSuccessMsg(null);
    setShowCancelModal(false);

    try {
      const res = await fetch(`/api/rsvp/${encodeURIComponent(target)}`);
      const data = await res.json();
      if (!res.ok) {
        setManagedGuest(null);
        setLookupError(data.error || "Código não encontrado.");
        return;
      }
      setManagedGuest(data.guest);
    } catch {
      setLookupError("Erro ao consultar código.");
    } finally {
      setLookupLoading(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!managedGuest) return;
    setCancelling(true);
    setLookupError(null);

    try {
      const res = await fetch("/api/rsvp/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: managedGuest.code,
          reason: cancelReason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLookupError(data.error || "Não foi possível cancelar.");
        return;
      }

      setManagedGuest(data.guest);
      if (confirmedGuest?.code === data.guest.code) {
        setConfirmedGuest(data.guest);
      }
      setShowCancelModal(false);
      setCancelReason("");
      setCancelSuccessMsg(data.message);
    } catch {
      setLookupError("Falha de conexão ao cancelar.");
    } finally {
      setCancelling(false);
    }
  };

  const copyToClipboard = async (text: string, type: "code" | "link") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2500);
    } catch {
      // fallback silencioso
    }
  };

  const getPrivateLink = (code: string) => {
    if (typeof window === "undefined") return `/?codigo=${code}`;
    return `${window.location.origin}/?codigo=${code}#gerenciar-presenca`;
  };

  return (
    <section id="confirmar-presenca" className="mx-auto max-w-2xl px-4 py-12">
      {/* CARD 1: CONFIRMAÇÃO DE PRESENÇA */}
      <div className="glass-card silver-border rounded-3xl p-6 sm:p-9">
        <div className="text-center">
          <span className="inline-block rounded-full bg-celeste-500/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-celeste-300">
            Lista de Convidados
          </span>
          <h2 className="mt-3 font-serif text-2xl sm:text-3xl font-bold text-white">
            Você vem comemorar comigo?
          </h2>
          <p className="mt-2 text-sm text-silver-300">
            Confirme sua presença abaixo para receber seu código individual de acesso.
          </p>
        </div>

        {isOpen === false ? (
          <div className="mt-6 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-5 text-center">
            <Lock className="mx-auto h-7 w-7 text-amber-300 mb-2" />
            <h3 className="font-semibold text-white">Confirmações encerradas</h3>
            <p className="mt-1 text-sm text-silver-200">
              O prazo para novas confirmações de presença já foi encerrado. Caso já tenha confirmado e precise consultar ou cancelar, utilize seu código individual logo abaixo.
            </p>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleConfirm(false);
            }}
            className="mt-6 space-y-4"
          >
            <div>
              <label
                htmlFor="guest-name"
                className="block text-xs font-medium uppercase tracking-wider text-silver-200 mb-2"
              >
                Seu nome completo
              </label>
              <input
                id="guest-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setDuplicateWarning(false);
                  setError(null);
                }}
                placeholder="Ex.: Maria Clara Souza"
                disabled={loading || isOpen === null}
                className="w-full rounded-xl border border-silver-300/25 bg-navy-950/80 px-4 py-3.5 text-white placeholder-silver-400/60 focus:border-celeste-400 focus:outline-none focus:ring-2 focus:ring-celeste-400/30"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-3.5 text-sm text-rose-200 flex flex-col gap-2">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-300" />
                  <span>{error}</span>
                </div>
                {duplicateWarning && (
                  <button
                    type="button"
                    onClick={() => handleConfirm(true)}
                    disabled={loading}
                    className="self-start rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25 transition"
                  >
                    Sou outra pessoa, confirmar mesmo assim
                  </button>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || isOpen === null}
              className="w-full rounded-xl bg-gradient-to-r from-celeste-600 via-celeste-500 to-blue-500 py-3.5 px-6 font-semibold text-white shadow-lg shadow-celeste-500/25 hover:brightness-110 active:scale-[0.99] transition disabled:opacity-50"
            >
              {loading ? "Confirmando..." : "Confirmar presença 💙"}
            </button>
          </form>
        )}

        {/* RESULTADO DA CONFIRMAÇÃO + CÓDIGO INDIVIDUAL */}
        {confirmedGuest && (
          <div className="mt-7 rounded-2xl border border-celeste-400/40 bg-gradient-to-b from-celeste-500/15 to-navy-900/90 p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-6 w-6 text-celeste-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">
                  Presença confirmada! 💙 A Lyvia está muito feliz em ter você nesse momento especial!
                </p>
                <p className="mt-1 text-xs text-silver-200">
                  Convidado(a): <strong className="text-white">{confirmedGuest.name}</strong>
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-silver-300/25 bg-navy-950/90 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-celeste-300 flex items-center gap-1.5">
                <KeyRound className="h-3.5 w-3.5" /> Seu Código Individual Privado
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <code className="text-lg sm:text-xl font-bold tracking-widest text-white">
                  {confirmedGuest.code}
                </code>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => copyToClipboard(confirmedGuest.code, "code")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-silver-300/25 bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
                  >
                    {copiedType === "code" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-300" /> Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copiar código
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(getPrivateLink(confirmedGuest.code), "link")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-celeste-600/80 px-3 py-1.5 text-xs font-medium text-white hover:bg-celeste-500"
                  >
                    {copiedType === "link" ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Link copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copiar link
                      </>
                    )}
                  </button>
                </div>
              </div>
              <p className="mt-2.5 text-xs text-silver-300 leading-relaxed">
                ⚠️ <strong>Guarde este código ou link!</strong> Apenas com ele você poderá consultar ou cancelar sua confirmação em qualquer celular ou computador.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* CARD 2: CONSULTAR / GERENCIAR CONFIRMAÇÃO */}
      <div id="gerenciar-presenca" className="glass-card silver-border mt-6 rounded-3xl p-6 sm:p-8">
        <h3 className="font-serif text-xl font-bold text-white flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-celeste-400" />
          Já confirmou? Consulte ou gerencie sua presença
        </h3>
        <p className="mt-1 text-xs sm:text-sm text-silver-300">
          Informe seu código individual privado (ex.: LYV-XXXXXXXX) para visualizar seu status ou informar caso não possa mais comparecer.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleLookup();
          }}
          className="mt-4 flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            value={lookupCode}
            onChange={(e) => setLookupCode(e.target.value.toUpperCase())}
            placeholder="Digite seu código (ex.: LYV-8K92M4P7)"
            className="flex-1 rounded-xl border border-silver-300/25 bg-navy-950/80 px-4 py-3 text-sm uppercase tracking-wider text-white placeholder-silver-400/50 focus:border-celeste-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={lookupLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-celeste-400/40 bg-celeste-500/20 px-5 py-3 text-sm font-semibold text-celeste-200 hover:bg-celeste-500/30 transition disabled:opacity-50"
          >
            <Search className="h-4 w-4" />
            {lookupLoading ? "Buscando..." : "Consultar"}
          </button>
        </form>

        {lookupError && (
          <p className="mt-3 text-xs sm:text-sm text-rose-300 flex items-center gap-1.5">
            <AlertCircle className="h-4 w-4 shrink-0" /> {lookupError}
          </p>
        )}

        {cancelSuccessMsg && (
          <div className="mt-4 rounded-xl border border-celeste-400/30 bg-celeste-500/15 p-4 text-sm text-celeste-100">
            {cancelSuccessMsg}
          </div>
        )}

        {managedGuest && (
          <div className="mt-5 rounded-2xl border border-silver-300/20 bg-navy-950/75 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs text-silver-400">Titular da confirmação</p>
                <p className="text-base font-bold text-white">{managedGuest.name}</p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  managedGuest.status === "confirmed"
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                    : "bg-rose-500/20 text-rose-300 border border-rose-400/30"
                }`}
              >
                {managedGuest.status === "confirmed" ? "Presença Confirmada" : "Cancelada"}
              </span>
            </div>

            {managedGuest.status === "confirmed" && !showCancelModal && (
              <div className="mt-4 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowCancelModal(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 py-2.5 text-xs sm:text-sm font-medium text-rose-200 hover:bg-rose-500/20 transition"
                >
                  <UserX className="h-4 w-4" />
                  Não poderei mais comparecer
                </button>
              </div>
            )}

            {managedGuest.status === "confirmed" && showCancelModal && (
              <div className="mt-4 pt-4 border-t border-white/10 space-y-3">
                <p className="text-sm font-medium text-white">
                  Tem certeza que deseja cancelar sua presença?
                </p>
                <div>
                  <label className="block text-xs text-silver-300 mb-1.5">
                    Conte o motivo (opcional)
                  </label>
                  <textarea
                    rows={2}
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    placeholder="Se quiser, deixe um recadinho ou motivo para a Lyvia..."
                    className="w-full rounded-xl border border-silver-300/25 bg-navy-900 px-3 py-2 text-sm text-white placeholder-silver-400/50 focus:border-celeste-400 focus:outline-none"
                  />
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleConfirmCancel}
                    disabled={cancelling}
                    className="rounded-xl bg-rose-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-rose-500 transition disabled:opacity-50"
                  >
                    {cancelling ? "Registrando..." : "Confirmar cancelamento"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowCancelModal(false);
                      setCancelReason("");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-silver-300/25 bg-white/10 px-4 py-2.5 text-xs sm:text-sm font-medium text-white hover:bg-white/20 transition"
                  >
                    <ArrowLeft className="h-4 w-4" /> Voltar
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
