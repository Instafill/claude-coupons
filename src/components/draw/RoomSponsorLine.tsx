"use client";

import { useEffect, useState } from "react";

// The room's one thin sponsor line. With more than one entry it takes turns, a few seconds each,
// with a short fade; it holds still while the pointer is on it, so a click lands where aimed.
export interface RoomSponsorEntry {
  key: string;
  href: string;
  logo: string;
  /** "Live draw sponsored by" for the draw's sponsor, "Also by us:" for our own extra product. */
  lead: string;
  leadShort: string;
  name: string;
  headline: string;
  cta: string;
}

const TURN_MS = 10_000;
const FADE_MS = 300;

export default function RoomSponsorLine({ entries }: { entries: RoomSponsorEntry[] }) {
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(true);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (entries.length < 2 || held) return;
    let fade: ReturnType<typeof setTimeout> | undefined;
    const turn = setInterval(() => {
      setShown(false);
      fade = setTimeout(() => {
        setI((n) => (n + 1) % entries.length);
        setShown(true);
      }, FADE_MS);
    }, TURN_MS);
    return () => {
      clearInterval(turn);
      if (fade) clearTimeout(fade);
    };
  }, [entries.length, held]);

  const e = entries[i] ?? entries[0];
  if (!e) return null;
  return (
    <a
      href={e.href}
      target="_blank"
      rel="noopener"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      className="mb-3 flex items-center justify-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 text-[13px] text-muted hover:border-accent hover:text-ink"
    >
      <span
        className="flex min-w-0 items-center justify-center gap-2 transition-opacity motion-reduce:transition-none"
        style={{ opacity: shown ? 1 : 0, transitionDuration: `${FADE_MS}ms` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={e.logo} alt="" width={16} height={16} className="h-4 w-4 shrink-0 rounded-sm" />
        <span className="truncate">
          <span className="hidden sm:inline">{e.lead}</span>
          <span className="sm:hidden">{e.leadShort}</span> <strong className="font-semibold text-ink">{e.name}</strong>
          <span className="hidden sm:inline"> &middot; {e.headline}</span>
        </span>
        <span className="shrink-0 font-semibold text-accent-dark">
          <span className="hidden sm:inline">{e.cta} </span>&rarr;
        </span>
      </span>
    </a>
  );
}
