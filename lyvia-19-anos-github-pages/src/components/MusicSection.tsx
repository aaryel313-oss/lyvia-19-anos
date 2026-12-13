"use client";

import { useState } from "react";
import {
  Music,
  Plus,
  ExternalLink,
  CheckCircle2,
  Sparkles,
  Send,
  Disc3,
} from "lucide-react";

interface TrackItem {
  id: string;
  name: string;
  artists: string;
  suggestedBy?: string;
}

const OFFICIAL_PLAYLIST_URL =
  "https://open.spotify.com/playlist/1UAcPadiiIKiztEzTMKt0T?si=a65uqqr0TLGAhAgmRJZwUw";

const CURATED_TRACKS: TrackItem[] = [
  { id: "1", name: "Die With A Smile", artists: "Lady Gaga, Bruno Mars" },
  { id: "2", name: "Birds of a Feather", artists: "Billie Eilish" },
  { id: "3", name: "Espresso", artists: "Sabrina Carpenter" },
  { id: "4", name: "Blinding Lights", artists: "The Weeknd" },
  { id: "5", name: "Levitating", artists: "Dua Lipa" },
  { id: "6", name: "Cruel Summer", artists: "Taylor Swift" },
];

export default function MusicSection() {
  const [songTitle, setSongTitle] = useState("");
  const [artistName, setArtistName] = useState("");
  const [guestName, setGuestName] = useState("");
  const [suggestions, setSuggestions] = useState<TrackItem[]>([]);
  const [submitMsg, setSubmitMsg] = useState<string | null>(null);

  const handleAddSuggestion = (e: React.FormEvent) => {
    e.preventDefault();
    const title = songTitle.trim();
    const artist = artistName.trim();
    if (!title) return;

    const newItem: TrackItem = {
      id: String(Date.now()),
      name: title,
      artists: artist || "Artista não informado",
      suggestedBy: guestName.trim() || "Convidado(a)",
    };

    setSuggestions((prev) => [newItem, ...prev]);
    setSongTitle("");
    setArtistName("");
    setSubmitMsg(`Música "${newItem.name}" adicionada à lista de sugestões da festa!`);
  };

  const handleQuickSuggest = (track: TrackItem) => {
    const already = suggestions.some((s) => s.id === track.id);
    if (!already) {
      setSuggestions((prev) => [
        { ...track, suggestedBy: guestName.trim() || "Sugestão rápida" },
        ...prev,
      ]);
    }
    setSubmitMsg(`"${track.name}" adicionada às suas sugestões para a playlist da Lyvia!`);
  };

  return (
    <section id="musicas" className="mx-auto max-w-3xl px-4 py-12">
      <div className="glass-card silver-border rounded-3xl p-6 sm:p-9">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-celeste-500/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-celeste-300">
            <Music className="h-3.5 w-3.5" /> Playlist Oficial
          </span>
          <h2 className="mt-3 font-serif text-2xl sm:text-3xl font-bold text-white">
            Escolha uma música para nossa festa!
          </h2>
          <p className="mt-2 text-sm text-silver-300 max-w-xl mx-auto">
            Sugira suas músicas favoritas abaixo ou acesse diretamente a playlist oficial da Lyvia no Spotify.
          </p>

          <a
            href={OFFICIAL_PLAYLIST_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 transition"
          >
            <Disc3 className="h-4 w-4" />
            Abrir playlist oficial no Spotify
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* FORMULÁRIO DE SUGESTÃO MUSICAL */}
        <form onSubmit={handleAddSuggestion} className="mt-7 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={songTitle}
              onChange={(e) => {
                setSongTitle(e.target.value);
                setSubmitMsg(null);
              }}
              placeholder="Nome da música..."
              className="w-full rounded-xl border border-silver-300/25 bg-navy-950/85 px-4 py-3.5 text-sm text-white placeholder-silver-400/60 focus:border-celeste-400 focus:outline-none"
            />
            <input
              type="text"
              value={artistName}
              onChange={(e) => setArtistName(e.target.value)}
              placeholder="Cantor(a) ou banda..."
              className="w-full rounded-xl border border-silver-300/25 bg-navy-950/85 px-4 py-3.5 text-sm text-white placeholder-silver-400/60 focus:border-celeste-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Seu nome (opcional)"
              className="flex-1 rounded-xl border border-silver-300/25 bg-navy-950/85 px-4 py-3 text-sm text-white placeholder-silver-400/60 focus:border-celeste-400 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-celeste-600 to-blue-500 px-6 py-3 text-sm font-semibold text-white hover:brightness-110 transition"
            >
              <Send className="h-4 w-4" />
              Sugerir música
            </button>
          </div>
        </form>

        {submitMsg && (
          <div className="mt-4 rounded-xl border border-emerald-400/35 bg-emerald-500/15 p-3.5 text-sm text-emerald-100 flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />
            <span>{submitMsg}</span>
          </div>
        )}

        {suggestions.length > 0 && (
          <div className="mt-5 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-celeste-300">
              Músicas sugeridas nesta sessão ({suggestions.length})
            </p>
            {suggestions.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-celeste-400/30 bg-celeste-500/10 p-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 shrink-0">
                    <Music className="h-4 w-4 text-celeste-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{item.name}</p>
                    <p className="truncate text-xs text-silver-300">
                      {item.artists} · por {item.suggestedBy}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* SUGESTÕES EM DESTAQUE */}
        <div className="mt-10 pt-8 border-t border-white/10">
          <div className="flex items-center gap-2 text-celeste-300">
            <Sparkles className="h-4 w-4" />
            <h3 className="font-serif text-lg sm:text-xl font-bold text-white">
              Vibe da festa · Sugestões rápidas
            </h3>
          </div>
          <p className="mt-1 text-xs text-silver-300">
            Toque para adicionar faixas que combinam com a noite da Lyvia:
          </p>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CURATED_TRACKS.map((track) => (
              <div
                key={track.id}
                className="flex items-center justify-between gap-2.5 rounded-2xl border border-white/10 bg-navy-950/75 p-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-celeste-500/15 shrink-0">
                    <Disc3 className="h-5 w-5 text-celeste-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs sm:text-sm font-semibold text-white">
                      {track.name}
                    </p>
                    <p className="truncate text-xs text-silver-400">{track.artists}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleQuickSuggest(track)}
                  className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-celeste-500/20 border border-celeste-400/30 px-2.5 py-1.5 text-xs font-medium text-celeste-200 hover:bg-celeste-500/30"
                >
                  <Plus className="h-3.5 w-3.5" /> Sugerir
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
