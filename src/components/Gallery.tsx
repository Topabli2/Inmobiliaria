"use client";

import { useRef, useState } from "react";

/** Carrusel deslizable con el dedo y miniaturas. */
export default function Gallery({ images, title }: { images: string[]; title: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  if (images.length === 0) return <div className="aspect-[4/3] rounded-2xl bg-stone-200" />;

  const goTo = (index: number) =>
    track.current?.scrollTo({ left: index * track.current.clientWidth, behavior: "smooth" });

  return (
    <div>
      <div className="relative">
        <div
          ref={track}
          onScroll={(e) => setCurrent(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          className="flex snap-x snap-mandatory overflow-x-auto rounded-2xl bg-stone-900 [scrollbar-width:none]"
        >
          {images.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={src}
              src={src}
              alt={`${title}, foto ${i + 1}`}
              loading={i === 0 ? "eager" : "lazy"}
              className="aspect-[4/3] w-full shrink-0 snap-center object-contain"
            />
          ))}
        </div>
        <span className="absolute right-3 bottom-3 rounded-full bg-black/70 px-3 py-1 text-xs text-white">
          {current + 1} / {images.length}
        </span>
      </div>

      {images.length > 1 && (
        <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Ver foto ${i + 1}`}
              className={`shrink-0 overflow-hidden rounded-lg border-2 ${i === current ? "border-stone-900" : "border-transparent"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" loading="lazy" className="h-16 w-20 object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
