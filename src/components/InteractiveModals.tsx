import React, { useEffect, useRef, useState } from 'react';
import { X, Play, Pause, Volume2, ShoppingBag, Check, ArrowUpRight } from 'lucide-react';
import { ASSETS, COPY, LA_POSTAL_TRACKS, Lang, STORE_ITEMS, TrackItem } from '../data/timelineData';
import { getProceduralArt } from '../utils/proceduralArt';

/* ============================================================================
   1. LA POSTAL AUDIO PREVIEW MODAL (Real Web Audio API Groove + Visualizer)
   ============================================================================ */
interface ListenModalProps {
  open: boolean;
  onClose: () => void;
  lang: Lang;
}

export const ListenModal: React.FC<ListenModalProps> = ({ open, onClose, lang }) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stepRef = useRef(0);

  const currentTrack: TrackItem = LA_POSTAL_TRACKS[activeIdx];

  const stopAudio = () => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsPlaying(false);
  };

  const triggerStep = (ctx: AudioContext, track: TrackItem, step: number) => {
    const now = ctx.currentTime;
    // Classic dembow rhythmic pulse (kick on 0, 4, snare/rim on 3, 6)
    const beatInBar = step % 8;
    if (beatInBar === 0 || beatInBar === 4) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(115, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    }
    if (beatInBar === 3 || beatInBar === 6) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.08);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    }
    // Warm Latin chord stab on beat 0 & 4
    if (beatInBar === 0 || beatInBar === 4) {
      const ratios = [1, 1.25, 1.5];
      ratios.forEach((ratio) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(track.rootFreq * ratio, now);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.46);
      });
    }
  };

  const startTrack = (track: TrackItem) => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContext();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    stepRef.current = 0;
    const stepMs = (60 / track.bpm / 2) * 1000;
    triggerStep(audioCtxRef.current, track, 0);
    intervalRef.current = window.setInterval(() => {
      if (!audioCtxRef.current) return;
      stepRef.current += 1;
      triggerStep(audioCtxRef.current, track, stepRef.current);
    }, stepMs);
    setIsPlaying(true);
  };

  const togglePlay = () => {
    if (isPlaying) {
      stopAudio();
    } else {
      startTrack(currentTrack);
    }
  };

  const selectTrack = (idx: number) => {
    setActiveIdx(idx);
    if (isPlaying) {
      startTrack(LA_POSTAL_TRACKS[idx]);
    }
  };

  useEffect(() => {
    if (!open) {
      stopAudio();
    }
    return () => {
      stopAudio();
    };
  }, [open]);

  // Waveform visualizer canvas
  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    let phase = 0;

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const bars = 36;
      const barW = w / bars;
      phase += isPlaying ? 0.12 : 0.02;

      for (let i = 0; i < bars; i++) {
        const amp = isPlaying
          ? (0.28 + 0.65 * Math.abs(Math.sin(phase + i * 0.42))) * h
          : 6;
        ctx.fillStyle = i % 3 === 0 ? '#E8EC26' : '#FFFFFF';
        ctx.fillRect(i * barW + 2, (h - amp) / 2, Math.max(barW - 4, 2), amp);
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [open, isPlaying]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] bg-[#0C2F70]/92 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="La Postal Listening Room"
    >
      <div className="relative w-full max-w-3xl bg-[#23509E] border border-white/25 text-white shadow-2xl overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/15">
          <div className="flex items-center gap-3">
            <Volume2 className="w-4 h-4 text-[#E8EC26]" />
            <span className="text-xs font-bold tracking-[0.14em] uppercase text-[#E8EC26]">
              LA POSTAL · {lang === 'en' ? 'ALBUM PREVIEW' : 'ADELANTO DEL ÁLBUM'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-white/80 hover:text-white cursor-pointer"
            aria-label="Close player"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Album Art & Controls */}
          <div className="md:col-span-5 p-6 bg-[#1C4286] flex flex-col justify-between gap-5">
            <div className="aspect-square overflow-hidden border-2 border-[#E8EC26]">
              <img
                src={ASSETS.laPostalBeach}
                alt="La Postal Cover"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div>
              <div className="text-xs uppercase tracking-widest text-white/70">
                {currentTrack.mood[lang]}
              </div>
              <div className="font-display text-3xl text-[#E8EC26] mt-1">
                {currentTrack.number}. {currentTrack.title}
              </div>
            </div>

            <canvas ref={canvasRef} width={280} height={42} className="w-full h-10" />

            <button
              type="button"
              onClick={togglePlay}
              className="w-full py-3 bg-[#E8EC26] text-[#0C2F70] font-bold text-xs tracking-[0.16em] uppercase flex items-center justify-center gap-2 hover:bg-white transition-colors cursor-pointer"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>
                {isPlaying
                  ? lang === 'en'
                    ? 'PAUSE PREVIEW'
                    : 'PAUSAR ADELANTO'
                  : lang === 'en'
                  ? 'PLAY GROOVE PREVIEW'
                  : 'REPRODUCIR ADELANTO'}
              </span>
            </button>
          </div>

          {/* Tracklist */}
          <div className="md:col-span-7 p-6 max-h-[420px] overflow-y-auto divide-y divide-white/10">
            {LA_POSTAL_TRACKS.map((track, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={track.number}
                  type="button"
                  onClick={() => selectTrack(idx)}
                  className={`w-full py-3 px-2 flex items-center justify-between text-left transition-colors cursor-pointer ${
                    active ? 'bg-white/12 text-[#E8EC26]' : 'hover:bg-white/6 text-white'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className="text-xs tabular-nums opacity-70">{track.number}</span>
                    <div>
                      <div className="text-sm font-semibold">{track.title}</div>
                      <div className="text-xs text-white/65">{track.mood[lang]}</div>
                    </div>
                  </div>
                  <span className="text-xs tabular-nums opacity-80">{track.duration}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   2. EDITORIAL STORE DRAWER
   ============================================================================ */
interface StoreModalProps {
  open: boolean;
  onClose: () => void;
  lang: Lang;
}

export const StoreModal: React.FC<StoreModalProps> = ({ open, onClose, lang }) => {
  const [bagCount, setBagCount] = useState(0);
  const [addedId, setAddedId] = useState<string | null>(null);

  if (!open) return null;

  const handleAdd = (id: string) => {
    setBagCount((c) => c + 1);
    setAddedId(id);
    window.setTimeout(() => setAddedId(null), 1100);
  };

  return (
    <div
      className="fixed inset-0 z-[90] bg-[#0C2F70]/85 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Official Store"
    >
      <div className="w-full max-w-xl bg-[#ECE8DE] text-[#0C2F70] h-full flex flex-col justify-between overflow-y-auto shadow-2xl">
        <div className="p-6 sm:p-8">
          <div className="flex items-center justify-between pb-5 border-b border-[#0C2F70]/15">
            <div className="flex items-center gap-3">
              <ShoppingBag className="w-4 h-4 text-[#D93326]" />
              <span className="font-display text-3xl tracking-tight">
                {COPY.nav.store[lang]} · LA POSTAL CAPSULE
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs font-bold tabular-nums uppercase tracking-wider">
                {lang === 'en' ? 'BAG' : 'BOLSA'} ({bagCount})
              </span>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 hover:bg-[#0C2F70]/10 cursor-pointer"
                aria-label="Close store"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-6">
            {STORE_ITEMS.map((item) => {
              const imgUrl =
                item.artKey === 'la_postal'
                  ? ASSETS.laPostalBeach
                  : item.artKey === 'barrio'
                  ? ASSETS.barrioPortrait
                  : item.artKey === 'meta'
                  ? ASSETS.laMetaStage
                  : getProceduralArt('cangri_cover');

              const isAdded = addedId === item.id;
              return (
                <div key={item.id} className="flex flex-col border border-[#0C2F70]/20 bg-white/50">
                  <div className="aspect-square overflow-hidden border-b border-[#0C2F70]/15">
                    <img
                      src={imgUrl}
                      alt={item.title[lang]}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 flex flex-col justify-between flex-1 gap-3">
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-[#0C2F70]/65">
                        {item.category[lang]}
                      </div>
                      <h3 className="font-bold text-sm mt-0.5">{item.title[lang]}</h3>
                      <p className="text-xs text-[#0C2F70]/70 mt-1">{item.edition[lang]}</p>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="font-bold text-sm tabular-nums">{item.price}</span>
                      <button
                        type="button"
                        onClick={() => handleAdd(item.id)}
                        className="px-3 py-1.5 bg-[#0C2F70] text-white text-[11px] font-bold tracking-wider uppercase hover:bg-[#D93326] transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        {isAdded ? <Check className="w-3.5 h-3.5" /> : null}
                        <span>
                          {isAdded
                            ? lang === 'en'
                              ? 'ADDED'
                              : 'AÑADIDO'
                            : lang === 'en'
                            ? 'ADD TO BAG'
                            : 'AGREGAR'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   3. FULLSCREEN EDITORIAL MENU INDEX
   ============================================================================ */
interface MenuModalProps {
  open: boolean;
  onClose: () => void;
  lang: Lang;
  onNavigate: (targetId: string) => void;
}

export const MenuModal: React.FC<MenuModalProps> = ({ open, onClose, lang, onNavigate }) => {
  if (!open) return null;

  const links = [
    { id: 'hero-postal', label: 'LA POSTAL', sub: '2025' },
    { id: 'era-intro', label: 'DADDY YANKEE', sub: lang === 'en' ? 'THE HISTORY' : 'LA HISTORIA' },
    { id: 'chapter-foundations', label: COPY.intro.era1Label[lang], sub: COPY.intro.era1Years },
    { id: 'chapter-globalization', label: COPY.intro.era2Label[lang], sub: COPY.intro.era2Years },
    { id: 'chapter-crystallization', label: COPY.intro.era3Label[lang], sub: COPY.intro.era3Years[lang] },
    { id: 'finale-next-era', label: COPY.finale.title[lang], sub: 'LA POSTAL' },
  ];

  return (
    <div
      className="fixed inset-0 z-[95] bg-[#23509E] text-white flex flex-col justify-between p-6 sm:p-12 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Site Index"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold tracking-[0.14em] uppercase text-[#E8EC26]">
          DADDY YANKEE · ARCHIVE INDEX
        </span>
        <button
          type="button"
          onClick={onClose}
          className="text-xs font-bold tracking-[0.14em] uppercase flex items-center gap-2 hover:text-[#E8EC26] cursor-pointer"
        >
          <span>{COPY.nav.close[lang]}</span>
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="my-auto py-8 flex flex-col gap-3 sm:gap-4 max-w-4xl">
        {links.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onClose();
              onNavigate(item.id);
            }}
            className="group flex items-baseline justify-between border-b border-white/15 pb-3 text-left cursor-pointer"
          >
            <div className="flex items-baseline gap-4 sm:gap-8">
              <span className="text-xs tabular-nums text-[#E8EC26]">0{idx + 1}</span>
              <span className="font-display text-4xl sm:text-6xl md:text-7xl group-hover:text-[#E8EC26] transition-colors">
                {item.label}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs sm:text-sm tracking-widest uppercase text-white/75 group-hover:text-[#E8EC26]">
              <span>{item.sub}</span>
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </button>
        ))}
      </nav>

      <div className="text-xs text-white/65 tracking-wider uppercase">
        1990 — 2026 · SAN JUAN, PUERTO RICO
      </div>
    </div>
  );
};

/* ============================================================================
   4. NEWSLETTER SIGN UP MODAL
   ============================================================================ */
interface SignUpModalProps {
  open: boolean;
  onClose: () => void;
  lang: Lang;
}

export const SignUpModal: React.FC<SignUpModalProps> = ({ open, onClose, lang }) => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-[95] bg-[#0C2F70]/85 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Newsletter Sign Up"
    >
      <div className="w-full max-w-md bg-[#ECE8DE] text-[#0C2F70] p-6 sm:p-8 shadow-2xl border-2 border-[#0C2F70]">
        <div className="flex items-center justify-between pb-4 border-b border-[#0C2F70]/15">
          <span className="font-display text-3xl">{COPY.footer.signUp[lang]}</span>
          <button
            type="button"
            onClick={onClose}
            className="p-1 hover:bg-[#0C2F70]/10 cursor-pointer"
            aria-label="Close sign up"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-8 text-center">
            <div className="w-10 h-10 mx-auto bg-[#23509E] text-[#E8EC26] flex items-center justify-center mb-4">
              <Check className="w-5 h-5" />
            </div>
            <p className="font-semibold text-base">
              {lang === 'en'
                ? 'You are on the La Postal list.'
                : 'Ya estás en la lista de La Postal.'}
            </p>
            <p className="text-xs text-[#0C2F70]/70 mt-2">{email}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
            <p className="text-sm leading-relaxed text-[#0C2F70]/85">
              {COPY.footer.ctaText[lang]}
            </p>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={lang === 'en' ? 'you@domain.com' : 'tu@correo.com'}
              className="w-full px-4 py-3 bg-white border border-[#0C2F70]/30 text-sm focus:outline-none focus:border-[#23509E]"
            />
            <button
              type="submit"
              className="w-full py-3 bg-[#D93326] text-white font-bold text-xs tracking-[0.15em] uppercase hover:bg-[#0C2F70] transition-colors cursor-pointer"
            >
              {COPY.footer.signUp[lang]}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
