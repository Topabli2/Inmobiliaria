"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/** Video de portada: se reproduce solo, sin sonido, y el visitante puede pausarlo. */
export default function HeroVideo({ src, poster }: { src: string; poster?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    el.muted = true; // sin esto algunos navegadores bloquean la reproducción automática
    el.play().catch(() => {}); // si el equipo la bloquea, queda el botón de reproducir
    setPlaying(!el.paused);
  }, [src]);

  return (
    <>
      <video
        ref={video}
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        aria-hidden="true"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <button
        type="button"
        onClick={() => (video.current?.paused ? video.current.play() : video.current?.pause())}
        aria-label={playing ? "Pausar video" : "Reproducir video"}
        className="absolute top-24 right-4 z-10 cursor-pointer rounded-full bg-black/50 p-2.5 text-white backdrop-blur sm:right-8"
      >
        {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
      </button>
    </>
  );
}
