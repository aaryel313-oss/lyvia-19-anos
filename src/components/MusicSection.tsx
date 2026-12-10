"use client";

import { useEffect, useRef, useState } from "react";
import {
  Music,
  Search,
  Play,
  Pause,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Send,
  Disc3,
} from "lucide-react";

interface TrackItem {
  id: string;
  name: string;
  artists: string;
  album: string;
  coverUrl: string | null;
  previewUrl: string | null;
  spotifyUrl: string;
}

const OFFICIAL_PLAYLIST_URL =
  "https://open.spotify.com/playlist/1UAcPadiiIKiztEzTMKt0T?si=a65uqqr0TLGAhAgmRJZwUw";

export default function MusicSection() {
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [results, setResults] = useState<TrackItem[]>([]);
  const [selectedTrack, setSelectedTrack] = useState<TrackItem | null>(null);

  const [guestName, setGuestName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Player de prévia real
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);

  // Recomendações baseadas na playlist oficial
  const [recs, setRecs] = useState<TrackItem[]>([]);
  const [recExplanation, setRecExplanation] = useState<string>("");
  const [loadingRecs, setLoadingRecs] = useState(true);

  useEffect(() => {
    fetch("/api/spotify/recommendations")
      .then((r) => r.json())
      .then((d) => {
        setRecs(d.tracks || []);
        setRecExplanation(d.explanation || "");
      })
      .catch(() => {
        setRecExplanation("Recomendações temporariamente indisponíveis.");
      })
      .finally(() => setLoadingRecs(false));

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const togglePreview = (track: TrackItem) => {
    if (!track.previewUrl) return;

    if (playingTrackId === track.id && audioRef.current) {
      audioRef.current.pause();
      setPlayingTrackId(null);
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
    }

    const audio = new Audio(track.previewUrl);
    audioRef.current = audio;
    setPlayingTrackId(track.id);
    audio.play().catch(() => setPlayingTrackId(null));
    audio.onended = () => setPlayingTrackId(null);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;

    setSearching(true);
    setSearchError(null);
    setSubmitMsg(null);

    try {
      const res = await fetch(`/api/spotify/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (!res.ok) {
        setSearchError(data.error || "Erro ao buscar no Spotify.");
        setResults([]);
        return;
      }
      setResults(data.tracks || []);
      if ((data.tracks || []).length === 0) {
        setSearchError("Nenhuma música encontrada com esse termo. Tente outro nome ou artista.");
      }
    } catch {
      setSearchError("Falha de conexão ao buscar músicas.");
    } finally {
      setSearching(false);
    }
  };

  const handleSendSuggestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTrack) return;

    setSubmitting(true);
    setSubmitMsg(null);

    try {
      const res = await fetch("/api/songs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestName,
          trackId: selectedTrack.id,
          trackName: selectedTrack.name,
          artistName: selectedTrack.artists,
          albumCover: selectedTrack.coverUrl,
          previewUrl: selectedTrack.previewUrl,
          spotifyUrl: selectedTrack.spotifyUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSubmitMsg({ type: "err", text: data.error || "Erro ao enviar sugestão." });
        return;
      }

      setSubmitMsg({ type: "ok", text: data.message });
      setSelectedTrack(null);
    } catch {
      setSubmitMsg({ type: "err", text: "Erro de conexão ao enviar sugestão." });
    } finally {
      setSubmitting(false);
    }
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
            Pesquise uma faixa no Spotify e envie sua sugestão. Todas as músicas passam pela aprovação da Lyvia antes de entrar na playlist oficial.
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

        {/* BUSCADOR SPOTIFY */}
        <form onSubmit={handleSearch} className="mt-7 flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Digite o nome da música ou artista..."
            className="flex-1 rounded-xl border border-silver-300/25 bg-navy-950/85 px-4 py-3.5 text-sm text-white placeholder-silver-400/60 focus:border-celeste-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={searching}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-celeste-600 px-6 py-3.5 text-sm font-semibold text-white hover:bg-celeste-500 transition disabled:opacity-50"
          >
            <Search className="h-4 w-4" />
            {searching ? "Buscando..." : "Buscar"}
          </button>
        </form>

        {searchError && (
          <div className="mt-4 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3.5 text-xs sm:text-sm text-amber-200 flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{searchError}</span>
          </div>
        )}

        {/* RESULTADOS DA BUSCA */}
        {results.length > 0 && (
          <div className="mt-5 space-y-2.5">
            <p className="text-xs font-medium uppercase tracking-wider text-silver-300">
              Selecione a versão exata:
            </p>
            <div className="max-h-96 overflow-y-auto space-y-2 pr-1">
              {results.map((track) => {
                const isSelected = selectedTrack?.id === track.id;
                const isPlaying = playingTrackId === track.id;

                return (
                  <div
                    key={track.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-3 transition ${
                      isSelected
                        ? "border-celeste-400 bg-celeste-500/20"
                        : "border-white/10 bg-navy-950/70 hover:border-white/25"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTrack(track);
                        setSubmitMsg(null);
                      }}
                      className="flex items-center gap-3 text-left flex-1 min-w-0"
                    >
                      {track.coverUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={track.coverUrl}
                          alt={track.name}
                          className="h-12 w-12 rounded-lg object-cover shrink-0"
                        />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-navy-800 shrink-0">
                          <Music className="h-5 w-5 text-celeste-400" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">
                          {track.name}
                        </p>
                        <p className="truncate text-xs text-silver-300">{track.artists}</p>
                        <p className="truncate text-[11px] text-silver-400">{track.album}</p>
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      {track.previewUrl ? (
                        <button
                          type="button"
                          onClick={() => togglePreview(track)}
                          title="Ouvir prévia real"
                          className="inline-flex items-center gap-1 rounded-lg border border-celeste-400/35 bg-celeste-500/15 px-2.5 py-1.5 text-xs text-celeste-200 hover:bg-celeste-500/30"
                        >
                          {isPlaying ? (
                            <>
                              <Pause className="h-3.5 w-3.5" /> Pausar
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5" /> Prévia
                            </>
                          )}
                        </button>
                      ) : (
                        <a
                          href={track.spotifyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Sem prévia de áudio; abrir no Spotify"
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] text-silver-300 hover:bg-white/15"
                        >
                          Sem prévia · Spotify <ExternalLink className="h-3 w-3" />
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTrack(track);
                          setSubmitMsg(null);
                        }}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          isSelected
                            ? "bg-celeste-500 text-white"
                            : "bg-white/10 text-white hover:bg-white/20"
                        }`}
                      >
                        {isSelected ? "Selecionada" : "Escolher"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* FORMULÁRIO DE ENVIO DA FAIXA SELECIONADA */}
        {selectedTrack && (
          <form
            onSubmit={handleSendSuggestion}
            className="mt-6 rounded-2xl border border-celeste-400/40 bg-celeste-500/10 p-4 sm:p-5 space-y-4"
          >
            <div className="flex items-center gap-3">
              {selectedTrack.coverUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={selectedTrack.coverUrl}
                  alt={selectedTrack.name}
                  className="h-14 w-14 rounded-xl object-cover"
                />
              )}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-celeste-300">
                  Música selecionada
                </p>
                <p className="font-bold text-white">{selectedTrack.name}</p>
                <p className="text-xs text-silver-200">{selectedTrack.artists}</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-silver-200 mb-1.5">
                Seu nome (quem está sugerindo)
              </label>
              <input
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Ex.: Lucas Pereira"
                className="w-full rounded-xl border border-silver-300/25 bg-navy-950/90 px-4 py-3 text-sm text-white placeholder-silver-400/50 focus:border-celeste-400 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-celeste-600 to-blue-500 py-3 px-5 text-sm font-semibold text-white hover:brightness-110 transition disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {submitting ? "Enviando..." : "Enviar sugestão para aprovação"}
            </button>
          </form>
        )}

        {submitMsg && (
          <div
            className={`mt-5 rounded-xl border p-4 text-sm flex items-start gap-2.5 ${
              submitMsg.type === "ok"
                ? "border-emerald-400/35 bg-emerald-500/15 text-emerald-100"
                : "border-rose-400/35 bg-rose-500/15 text-rose-200"
            }`}
          >
            {submitMsg.type === "ok" ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />
            ) : (
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-300" />
            )}
            <span>{submitMsg.text}</span>
          </div>
        )}

        {/* RECOMENDAÇÕES BASEADAS NA PLAYLIST OFICIAL (APENAS NA ÁREA MUSICAL) */}
        <div className="mt-10 pt-8 border-t border-white/10">
          <div className="flex items-center gap-2 text-celeste-300">
            <Sparkles className="h-4 w-4" />
            <h3 className="font-serif text-lg sm:text-xl font-bold text-white">
              Você também pode gostar dessas músicas
            </h3>
          </div>

          {loadingRecs ? (
            <p className="mt-2 text-xs text-silver-400">
              Analisando os artistas da playlist oficial da Lyvia...
            </p>
          ) : (
            <>
              {recExplanation && (
                <p className="mt-1.5 text-xs text-silver-300 leading-relaxed">
                  {recExplanation}
                </p>
              )}

              {recs.length > 0 && (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {recs.map((track) => (
                    <div
                      key={track.id}
                      className="flex items-center justify-between gap-2.5 rounded-2xl border border-white/10 bg-navy-950/75 p-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {track.coverUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={track.coverUrl}
                            alt={track.name}
                            className="h-11 w-11 rounded-lg object-cover shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-xs sm:text-sm font-semibold text-white">
                            {track.name}
                          </p>
                          <p className="truncate text-xs text-silver-400">{track.artists}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTrack(track);
                          setSubmitMsg(null);
                        }}
                        className="shrink-0 rounded-lg bg-celeste-500/20 border border-celeste-400/30 px-2.5 py-1.5 text-xs font-medium text-celeste-200 hover:bg-celeste-500/30"
                      >
                        Sugerir
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
