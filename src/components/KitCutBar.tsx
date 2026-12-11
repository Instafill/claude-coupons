"use client";

import { useEffect, useState } from "react";

import { BUILDERSHQ, buildershqUrl } from "@/lib/buildershq";
import { KITCUT, kitcutUrl } from "@/lib/kitcut";
import { POSTERSHQ, postershqUrl } from "@/lib/postershq";

// A slim bar that slides up from the bottom once the reader has scrolled past the banner at the
// top, so our own products are still in view further down a long board. It carries one product a
// page view and takes turns between Builders HQ (src/lib/buildershq.ts), first, KitCut and PostersHQ, so
// neither is shown twice in a row. Closing it hides that product for a few days in this browser
// (localStorage) and the other one takes its turns; where storage is blocked it simply comes back
// next visit.
const HIDE_DAYS = 3;
const SHOW_AFTER_PX = 700;
const TURN_KEY = "houseBarTurn";

interface BarAd {
  key: string;
  logo: string;
  label: string;
  by: string;
  headline: string;
  /** For a phone, where the bar must stay two lines. */
  headlineShort?: string;
  more: string;
  href: string;
  cta: string;
}

const ADS: BarAd[] = [
  {
    key: "buildershqBarHiddenUntil",
    logo: BUILDERSHQ.logo,
    label: BUILDERSHQ.label,
    by: "Builders HQ, by us:",
    headline: BUILDERSHQ.headline,
    headlineShort: BUILDERSHQ.headlineShort,
    more: BUILDERSHQ.short,
    href: buildershqUrl("stickybar"),
    cta: "Add it",
  },
  {
    key: "kitcutBarHiddenUntil",
    logo: KITCUT.logo,
    label: KITCUT.label,
    by: "KitCut, by us:",
    headline: KITCUT.headline,
    more: KITCUT.usesShort,
    href: kitcutUrl("stickybar"),
    cta: "Try KitCut",
  },
  {
    key: "postershqBarHiddenUntil",
    logo: POSTERSHQ.logo,
    label: POSTERSHQ.label,
    by: "PostersHQ, by us:",
    headline: POSTERSHQ.headline,
    more: POSTERSHQ.short,
    href: postershqUrl("stickybar"),
    cta: "See posters",
  },
];

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // private window, blocked storage
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // nothing to remember it in; it lasts for this page view
  }
}

export default function KitCutBar() {
  const [ad, setAd] = useState<BarAd | null>(null); // none until the browser says which
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const shown = ADS.filter((a) => Number(read(a.key) || 0) <= Date.now());
    const turn = Number(read(TURN_KEY) || 0);
    const pick = shown.length ? shown[turn % shown.length] : null;
    write(TURN_KEY, String(turn + 1));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after mount
    setAd(pick);
    const onScroll = () => setScrolled(window.scrollY > SHOW_AFTER_PX);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!ad) return null;

  const close = () => {
    setAd(null);
    write(ad.key, String(Date.now() + HIDE_DAYS * 24 * 60 * 60 * 1000));
  };

  return (
    <div
      role="complementary"
      aria-label={ad.label}
      data-house-ad
      className={`fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(env(safe-area-inset-bottom,0px)+12px)] transition-transform duration-300 ${
        scrolled ? "translate-y-0" : "pointer-events-none translate-y-[140%]"
      }`}
    >
      <div className="mx-auto flex max-w-3xl items-center gap-3 rounded-2xl border-2 border-accent bg-ink py-2.5 pr-2.5 pl-3 text-white shadow-lg">
        {/* eslint-disable-next-line @next/next/no-img-element -- a 32px logo; next/image adds nothing here */}
        <img src={ad.logo} alt="" width={32} height={32} className="flex-none rounded-lg" />
        <p className="min-w-0 flex-1 text-[14px] leading-snug">
          <span className="hidden text-white/70 sm:inline">{ad.by} </span>
          {ad.headlineShort ? (
            <>
              <strong className="sm:hidden">{ad.headlineShort}</strong>
              <strong className="hidden sm:inline">{ad.headline}</strong>
            </>
          ) : (
            <strong>{ad.headline}</strong>
          )}{" "}
          <span className="hidden text-white/70 sm:inline">{ad.more}</span>
        </p>
        <a
          href={ad.href}
          rel="noopener"
          className="flex-none rounded-lg bg-accent px-3.5 py-2 text-[14px] font-semibold text-white no-underline hover:bg-accent-dark"
        >
          {ad.cta}
        </a>
        <button
          type="button"
          onClick={close}
          aria-label="Hide for a few days"
          className="flex-none cursor-pointer rounded-md px-2 py-1 text-[20px] leading-none text-white/60 hover:text-white"
        >
          &times;
        </button>
      </div>
    </div>
  );
}
