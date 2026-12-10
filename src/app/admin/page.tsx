"use client";

import { useEffect, useState } from "react";
import {
  ShieldCheck,
  Users,
  UserCheck,
  UserX,
  Music,
  CheckCircle2,
  XCircle,
  Download,
  Trash2,
  LogOut,
  Lock,
  Unlock,
  Key,
  ExternalLink,
  RefreshCw,
  Disc3,
  History,
  ArrowLeft,
} from "lucide-react";

interface DashboardData {
  adminEmail: string;
  settings: {
    isOpen: boolean;
    rawIsOpen: boolean;
    manualOverride: boolean;
    reason: string;
    autoCloseAt: string;
    updatedAt: string;
    updatedBy: string;
    spotifyConfigured: boolean;
    spotifyOwnerConnected: boolean;
  };
  summary: {
    totalGuests: number;
    activeGuests: number;
    cancelledGuests: number;
    pendingSongs: number;
    approvedSongs: number;
    rejectedSongs: number;
  };
  guests: any[];
  songs: any[];
  logs: any[];
}

function formatBR(iso: string | null | undefined) {
  if (!iso) return "-";
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function AdminPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  // Login form
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Abas do painel
  const [activeTab, setActiveTab] = useState<
    "overview" | "guests" | "songs" | "cancellations" | "audit" | "security"
  >("overview");

  // Filtros de convidados
  const [guestSearch, setGuestSearch] = useState("");
  const [guestStatusFilter, setGuestStatusFilter] = useState<"all" | "confirmed" | "cancelled">("all");

  // Filtro de músicas
  const [songTab, setSongTab] = useState<"pending" | "approved" | "rejected">("pending");

  // Alteração de senha
  const [newPassword, setNewPassword] = useState("");
  const [pwdMsg, setPwdMsg] = useState<string | null>(null);

  // Feedback global de ações
  const [toast, setToast] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 5000);
  };

  const loadDashboard = async () => {
    try {
      const res = await fetch("/api/admin/dashboard", { cache: "no-store" });
      if (res.status === 401) {
        setData(null);
        return;
      }
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } finally {
      setLoadingAuth(false);
    }
  };

  useEffect(() => {
    loadDashboard();
    const params = new URLSearchParams(window.location.search);
    if (params.get("spotify_connected") === "1") {
      notify("Conta Spotify da Lyvia conectada com sucesso! 🎶");
    } else if (params.get("spotify_error")) {
      notify("Não foi possível concluir a autorização do Spotify. Verifique o Redirect URI.");
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setLoginError(json.error || "Falha no login.");
        return;
      }
      await loadDashboard();
    } catch {
      setLoginError("Erro de conexão.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setData(null);
  };

  const handleToggleRegistration = async (action: "close" | "reopen") => {
    setBusyId("settings");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const json = await res.json();
      if (res.ok) {
        notify(json.message);
        await loadDashboard();
      } else {
        notify(json.error || "Erro ao alterar status.");
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteGuest = async (id: string, name: string) => {
    if (!window.confirm(`Tem certeza que deseja remover "${name}" permanentemente?`)) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/guests/${id}`, { method: "DELETE" });
      if (res.ok) {
        notify("Registro removido.");
        await loadDashboard();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleSongDecision = async (
    id: string,
    decision: "approve" | "reject" | "mark_manual_added" | "remove"
  ) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/songs/${id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision }),
      });
      const json = await res.json();
      notify(json.message || json.error || "Atualizado.");
      await loadDashboard();
    } finally {
      setBusyId(null);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);
    const res = await fetch("/api/admin/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newPassword }),
    });
    const json = await res.json();
    setPwdMsg(json.message || json.error);
    if (res.ok) setNewPassword("");
  };

  const exportGuestsCSV = () => {
    if (!data) return;
    const headers = [
      "Nome Completo",
      "Status",
      "Codigo Individual",
      "Data Confirmacao",
      "Data Cancelamento",
      "Motivo Cancelamento",
    ];
    const rows = data.guests.map((g) => [
      `"${(g.full_name || "").replace(/"/g, '""')}"`,
      g.status === "confirmed" ? "Confirmado" : "Cancelado",
      g.private_code,
      `"${formatBR(g.confirmed_at)}"`,
      `"${formatBR(g.cancelled_at)}"`,
      `"${(g.cancel_reason || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      "\uFEFF" + [headers.join(";"), ...rows.map((r) => r.join(";"))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `convidados-lyvia-19-anos.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loadingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-navy-950 text-silver-300">
        Verificando acesso...
      </div>
    );
  }

  // TELA DE LOGIN PRIVADO
  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-navy-950 to-navy-900 px-4">
        <div className="glass-card silver-border w-full max-w-md rounded-3xl p-7 sm:p-9">
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-celeste-500/20 text-celeste-300">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h1 className="mt-4 font-serif text-2xl font-bold text-white">
              Área Restrita · Lyvia 19 Anos
            </h1>
            <p className="mt-1 text-xs text-silver-300">
              Acesso exclusivo para a aniversariante e administração.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs text-silver-300 mb-1">E-mail</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-silver-300/25 bg-navy-950 px-4 py-3 text-sm text-white focus:border-celeste-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-silver-300 mb-1">Senha</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-silver-300/25 bg-navy-950 px-4 py-3 text-sm text-white focus:border-celeste-400 focus:outline-none"
              />
            </div>

            {loginError && (
              <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-400/30 rounded-xl p-3">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-xl bg-celeste-600 py-3 text-sm font-semibold text-white hover:bg-celeste-500 transition disabled:opacity-50"
            >
              {loggingIn ? "Entrando..." : "Entrar no painel"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-silver-400 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Voltar para o convite
            </a>
          </div>
        </div>
      </div>
    );
  }

  // FILTROS EM TEMPO REAL
  const filteredGuests = data.guests.filter((g) => {
    const matchesStatus =
      guestStatusFilter === "all" || g.status === guestStatusFilter;
    const matchesSearch =
      !guestSearch.trim() ||
      g.full_name.toLowerCase().includes(guestSearch.toLowerCase()) ||
      g.private_code.toLowerCase().includes(guestSearch.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const cancelledList = data.guests.filter((g) => g.status === "cancelled");

  const filteredSongs = data.songs.filter((s) => {
    if (songTab === "pending") return s.status === "pending";
    if (songTab === "approved")
      return ["approved", "added", "manual_pending"].includes(s.status);
    return ["rejected", "removed"].includes(s.status);
  });

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 pb-16">
      {/* TOPBAR */}
      <header className="border-b border-white/10 bg-navy-900/90 backdrop-blur px-4 py-4">
        <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-xl font-bold text-white">
              Painel Administrativo · Lyvia 19 Anos
            </h1>
            <p className="text-xs text-silver-400">Conectado como {data.adminEmail}</p>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="/"
              className="rounded-xl border border-white/15 px-3 py-2 text-xs text-silver-200 hover:bg-white/10"
            >
              Ver convite
            </a>
            <button
              type="button"
              onClick={loadDashboard}
              title="Atualizar dados"
              className="rounded-xl border border-white/15 p-2 text-silver-200 hover:bg-white/10"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/20 border border-rose-400/30 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/30"
            >
              <LogOut className="h-3.5 w-3.5" /> Sair
            </button>
          </div>
        </div>
      </header>

      {toast && (
        <div className="mx-auto max-w-6xl px-4 pt-4">
          <div className="rounded-2xl border border-celeste-400/40 bg-celeste-500/20 px-4 py-3 text-sm text-white">
            {toast}
          </div>
        </div>
      )}

      <div className="mx-auto max-w-6xl px-4 pt-6">
        {/* NAVEGAÇÃO POR ABAS */}
        <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
          {[
            { id: "overview", label: "Resumo & Prazo" },
            { id: "guests", label: `Convidados (${data.summary.totalGuests})` },
            { id: "songs", label: `Músicas (${data.summary.pendingSongs} pendentes)` },
            { id: "cancellations", label: `Cancelamentos (${data.summary.cancelledGuests})` },
            { id: "audit", label: "Auditoria" },
            { id: "security", label: "Conta & Spotify" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition ${
                activeTab === tab.id
                  ? "bg-celeste-600 text-white"
                  : "bg-navy-900 text-silver-300 hover:bg-navy-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ABA 1: RESUMO & CONTROLE FLEXÍVEL DO PRAZO */}
        {activeTab === "overview" && (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="glass-card silver-border rounded-2xl p-4">
                <Users className="h-5 w-5 text-celeste-400" />
                <p className="mt-2 text-2xl font-bold">{data.summary.totalGuests}</p>
                <p className="text-xs text-silver-400">Total registros</p>
              </div>
              <div className="glass-card silver-border rounded-2xl p-4">
                <UserCheck className="h-5 w-5 text-emerald-400" />
                <p className="mt-2 text-2xl font-bold text-emerald-300">
                  {data.summary.activeGuests}
                </p>
                <p className="text-xs text-silver-400">Presenças ativas</p>
              </div>
              <div className="glass-card silver-border rounded-2xl p-4">
                <UserX className="h-5 w-5 text-rose-400" />
                <p className="mt-2 text-2xl font-bold text-rose-300">
                  {data.summary.cancelledGuests}
                </p>
                <p className="text-xs text-silver-400">Cancelamentos</p>
              </div>
              <div className="glass-card silver-border rounded-2xl p-4">
                <Music className="h-5 w-5 text-amber-400" />
                <p className="mt-2 text-2xl font-bold text-amber-300">
                  {data.summary.pendingSongs}
                </p>
                <p className="text-xs text-silver-400">Músicas pendentes</p>
              </div>
              <div className="glass-card silver-border rounded-2xl p-4">
                <CheckCircle2 className="h-5 w-5 text-celeste-400" />
                <p className="mt-2 text-2xl font-bold">{data.summary.approvedSongs}</p>
                <p className="text-xs text-silver-400">Músicas aprovadas</p>
              </div>
              <div className="glass-card silver-border rounded-2xl p-4">
                <XCircle className="h-5 w-5 text-silver-400" />
                <p className="mt-2 text-2xl font-bold">{data.summary.rejectedSongs}</p>
                <p className="text-xs text-silver-400">Músicas recusadas</p>
              </div>
            </div>

            {/* CONTROLE DE CONFIRMAÇÕES */}
            <div className="glass-card silver-border rounded-3xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-xl font-bold text-white">
                    Controle de confirmações
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-silver-300">
                    Prazo automático inicial: <strong>{formatBR(data.settings.autoCloseAt)}</strong>{" "}
                    {data.settings.manualOverride && (
                      <span className="text-celeste-300">
                        (Controle manual ativo — prevalece sobre o prazo automático)
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-xs text-silver-400">
                    Confirmados ativos: <strong>{data.summary.activeGuests}</strong> · Última alteração:{" "}
                    {formatBR(data.settings.updatedAt)} por {data.settings.updatedBy}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                      data.settings.isOpen
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                        : "bg-rose-500/20 text-rose-300 border border-rose-400/30"
                    }`}
                  >
                    {data.settings.isOpen ? "ABERTAS" : "ENCERRADAS"}
                  </span>

                  <button
                    type="button"
                    disabled={busyId === "settings" || !data.settings.isOpen}
                    onClick={() => handleToggleRegistration("close")}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-40"
                  >
                    <Lock className="h-3.5 w-3.5" /> Encerrar confirmações
                  </button>

                  <button
                    type="button"
                    disabled={busyId === "settings" || data.settings.isOpen}
                    onClick={() => handleToggleRegistration("reopen")}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-40"
                  >
                    <Unlock className="h-3.5 w-3.5" /> Reabrir confirmações
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ABA 2: GERENCIAMENTO DE CONVIDADOS */}
        {activeTab === "guests" && (
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2 flex-1">
                <input
                  type="text"
                  value={guestSearch}
                  onChange={(e) => setGuestSearch(e.target.value)}
                  placeholder="Pesquisar por nome ou código..."
                  className="rounded-xl border border-white/15 bg-navy-900 px-4 py-2.5 text-sm text-white placeholder-silver-400 focus:border-celeste-400 focus:outline-none"
                />
                <select
                  value={guestStatusFilter}
                  onChange={(e) => setGuestStatusFilter(e.target.value as any)}
                  className="rounded-xl border border-white/15 bg-navy-900 px-3.5 py-2.5 text-sm text-white"
                >
                  <option value="all">Todos ({data.guests.length})</option>
                  <option value="confirmed">Confirmados ({data.summary.activeGuests})</option>
                  <option value="cancelled">Cancelados ({data.summary.cancelledGuests})</option>
                </select>
              </div>

              <button
                type="button"
                onClick={exportGuestsCSV}
                className="inline-flex items-center gap-2 rounded-xl bg-celeste-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-celeste-500"
              >
                <Download className="h-4 w-4" /> Exportar CSV / Excel
              </button>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-navy-900/70">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-white/10 bg-navy-900 text-silver-300">
                  <tr>
                    <th className="p-3.5">Convidado</th>
                    <th className="p-3.5">Código</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Confirmação</th>
                    <th className="p-3.5">Cancelamento / Motivo</th>
                    <th className="p-3.5 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredGuests.map((g) => (
                    <tr key={g.id} className="hover:bg-white/5">
                      <td className="p-3.5 font-semibold text-white">{g.full_name}</td>
                      <td className="p-3.5 font-mono text-xs text-celeste-300">
                        {g.private_code}
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            g.status === "confirmed"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-rose-500/20 text-rose-300"
                          }`}
                        >
                          {g.status === "confirmed" ? "Confirmado" : "Cancelado"}
                        </span>
                      </td>
                      <td className="p-3.5 text-silver-300">{formatBR(g.confirmed_at)}</td>
                      <td className="p-3.5 text-silver-300">
                        {g.status === "cancelled" ? (
                          <div>
                            <p>{formatBR(g.cancelled_at)}</p>
                            {g.cancel_reason && (
                              <p className="text-xs text-silver-400 italic">“{g.cancel_reason}”</p>
                            )}
                          </div>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          type="button"
                          disabled={busyId === g.id}
                          onClick={() => handleDeleteGuest(g.id, g.full_name)}
                          title="Remover registro"
                          className="rounded-lg p-2 text-rose-300 hover:bg-rose-500/20"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredGuests.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-silver-400">
                        Nenhum convidado encontrado.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ABA 3: GERENCIAMENTO DE MÚSICAS */}
        {activeTab === "songs" && (
          <div className="mt-6 space-y-4">
            <div className="flex gap-2">
              {[
                { id: "pending", label: `Pendentes (${data.summary.pendingSongs})` },
                { id: "approved", label: `Aprovadas (${data.summary.approvedSongs})` },
                { id: "rejected", label: `Recusadas / Removidas (${data.summary.rejectedSongs})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSongTab(t.id as any)}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold ${
                    songTab === t.id
                      ? "bg-celeste-500/30 text-celeste-200 border border-celeste-400/40"
                      : "bg-navy-900 text-silver-400"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {filteredSongs.map((s) => (
                <div
                  key={s.id}
                  className="glass-card silver-border rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {s.album_cover && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={s.album_cover}
                        alt={s.track_name}
                        className="h-14 w-14 rounded-xl object-cover shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate">{s.track_name}</p>
                      <p className="text-xs text-silver-300 truncate">{s.artist_name}</p>
                      <p className="mt-1 text-xs text-celeste-300">
                        Sugerida por <strong>{s.guest_name}</strong> em {formatBR(s.created_at)}
                      </p>

                      {/* Status detalhado */}
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-medium">
                          {s.status === "pending" && "⏳ Pendente"}
                          {s.status === "added" && "✅ Adicionada no Spotify"}
                          {s.status === "manual_pending" &&
                            "⚠️ Aprovada (aguardando inclusão manual)"}
                          {s.status === "rejected" && "❌ Recusada"}
                          {s.status === "removed" && "🗑️ Removida da playlist"}
                        </span>
                        <a
                          href={s.spotify_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-emerald-300 hover:underline"
                        >
                          Abrir faixa no Spotify <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>

                      {s.error_message && (
                        <p className="mt-1 text-[11px] text-amber-300">{s.error_message}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {s.status === "pending" && (
                      <>
                        <button
                          type="button"
                          disabled={busyId === s.id}
                          onClick={() => handleSongDecision(s.id, "approve")}
                          className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                        >
                          Aprovar
                        </button>
                        <button
                          type="button"
                          disabled={busyId === s.id}
                          onClick={() => handleSongDecision(s.id, "reject")}
                          className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
                        >
                          Recusar
                        </button>
                      </>
                    )}

                    {s.status === "manual_pending" && (
                      <button
                        type="button"
                        disabled={busyId === s.id}
                        onClick={() => handleSongDecision(s.id, "mark_manual_added")}
                        className="rounded-xl bg-celeste-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-celeste-500"
                      >
                        Já adicionei manualmente
                      </button>
                    )}

                    {["added", "manual_pending", "approved"].includes(s.status) && (
                      <button
                        type="button"
                        disabled={busyId === s.id}
                        onClick={() => handleSongDecision(s.id, "remove")}
                        className="rounded-xl border border-rose-400/35 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
                      >
                        Remover da playlist
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {filteredSongs.length === 0 && (
                <p className="text-center text-sm text-silver-400 py-8">
                  Nenhuma música nesta categoria.
                </p>
              )}
            </div>
          </div>
        )}

        {/* ABA 4: CANCELAMENTOS */}
        {activeTab === "cancellations" && (
          <div className="mt-6 space-y-3">
            <h2 className="font-serif text-xl font-bold text-white">
              Histórico de Cancelamentos
            </h2>
            {cancelledList.length === 0 ? (
              <p className="text-sm text-silver-400">Nenhum cancelamento registrado até agora.</p>
            ) : (
              cancelledList.map((g) => (
                <div
                  key={g.id}
                  className="glass-card silver-border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-white">{g.full_name}</p>
                    <p className="text-xs text-silver-400">
                      Confirmou em: {formatBR(g.confirmed_at)} · Cancelou em:{" "}
                      {formatBR(g.cancelled_at)}
                    </p>
                    <p className="mt-1.5 text-xs sm:text-sm text-silver-200">
                      Motivo:{" "}
                      {g.cancel_reason ? (
                        <span className="italic">“{g.cancel_reason}”</span>
                      ) : (
                        <span className="text-silver-400">Não informado</span>
                      )}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-silver-400">{g.private_code}</span>
                </div>
              ))
            )}
          </div>
        )}

        {/* ABA 5: AUDITORIA */}
        {activeTab === "audit" && (
          <div className="mt-6 space-y-2.5">
            <h2 className="font-serif text-xl font-bold text-white flex items-center gap-2 mb-4">
              <History className="h-5 w-5 text-celeste-400" /> Auditoria Administrativa
            </h2>
            {data.logs.map((log) => (
              <div
                key={log.id}
                className="rounded-xl border border-white/10 bg-navy-900/80 p-3.5 text-xs flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <span className="font-semibold text-celeste-300">{log.admin_email}</span>{" "}
                  <span className="text-white">— {log.action}</span>
                </div>
                <span className="text-silver-400">{formatBR(log.created_at)}</span>
              </div>
            ))}
          </div>
        )}

        {/* ABA 6: CONTA & CONEXÃO OAUTH DO SPOTIFY */}
        {activeTab === "security" && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Conexão OAuth da Playlist */}
            <div className="glass-card silver-border rounded-3xl p-6 space-y-4">
              <h2 className="font-serif text-xl font-bold text-white flex items-center gap-2">
                <Disc3 className="h-5 w-5 text-emerald-400" /> Integração Spotify (OAuth 2.0)
              </h2>
              <p className="text-xs sm:text-sm text-silver-300 leading-relaxed">
                Para que as músicas aprovadas entrem automaticamente na playlist oficial da Lyvia, a proprietária da playlist deve autorizar o aplicativo uma única vez.
              </p>

              <div className="rounded-xl bg-navy-950 p-4 text-xs space-y-1.5">
                <p>
                  Chaves API no servidor:{" "}
                  <strong
                    className={
                      data.settings.spotifyConfigured ? "text-emerald-300" : "text-amber-300"
                    }
                  >
                    {data.settings.spotifyConfigured ? "Configuradas" : "Pendentes (.env)"}
                  </strong>
                </p>
                <p>
                  Conta da proprietária (OAuth):{" "}
                  <strong
                    className={
                      data.settings.spotifyOwnerConnected
                        ? "text-emerald-300"
                        : "text-amber-300"
                    }
                  >
                    {data.settings.spotifyOwnerConnected
                      ? "Autorizada e conectada"
                      : "Ainda não conectada"}
                  </strong>
                </p>
              </div>

              <a
                href="/api/spotify/auth"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-500 transition"
              >
                Conectar / Reautorizar Spotify da Lyvia
              </a>
            </div>

            {/* Alterar Senha */}
            <div className="glass-card silver-border rounded-3xl p-6 space-y-4">
              <h2 className="font-serif text-xl font-bold text-white flex items-center gap-2">
                <Key className="h-5 w-5 text-celeste-400" /> Alterar minha senha
              </h2>
              <p className="text-xs text-silver-300">
                Atualize a senha da sua conta ({data.adminEmail}).
              </p>

              <form onSubmit={handleChangePassword} className="space-y-3">
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Nova senha (mínimo 6 caracteres)"
                  className="w-full rounded-xl border border-white/15 bg-navy-950 px-4 py-3 text-sm text-white"
                />
                {pwdMsg && <p className="text-xs text-celeste-300">{pwdMsg}</p>}
                <button
                  type="submit"
                  className="rounded-xl bg-celeste-600 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-celeste-500"
                >
                  Salvar nova senha
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
