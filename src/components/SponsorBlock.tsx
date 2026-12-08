import Image from "next/image";
import Link from "next/link";

import { BUILDERSHQ, buildershqUrl } from "@/lib/buildershq";
import { KITCUT, kitcutUrl } from "@/lib/kitcut";
import { SPONSOR_WEEK_USD } from "@/lib/sponsor";

// The "Sponsored by" block at the top of every page (the layout places it between the header and
// the page): two equal cards, Builders HQ (the SEO MCP) first, then KitCut (the owner's call,
// 2026-12-07). A paying sponsor takes the first card for its week, by hand. The header's right
// side sells that week, so everyone who sees the block sees the spot is for sale.
interface Card {
  href: string;
  logo: string;
  name: string;
  headline: string;
  headlineShort: string;
  sub: string;
  cta: string;
}

const CARDS: Card[] = [
  {
    href: buildershqUrl("banner"),
    logo: BUILDERSHQ.logo,
    name: `${BUILDERSHQ.name} · SEO MCP`,
    headline: BUILDERSHQ.headline,
    headlineShort: BUILDERSHQ.headlineShort,
    sub: BUILDERSHQ.sources,
    cta: BUILDERSHQ.cta,
  },
  {
    href: kitcutUrl("banner"),
    logo: KITCUT.logo,
    name: `${KITCUT.name} · YouTube videos`,
    headline: KITCUT.headline,
    headlineShort: KITCUT.headline,
    sub: KITCUT.pitch,
    cta: KITCUT.cta,
  },
];

export default function SponsorBlock() {
  return (
    <aside aria-label="Sponsored by" data-house-ad className="mx-auto mb-7 max-w-6xl px-5">
      <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
        <p className="flex items-center justify-between gap-3 border-b border-line px-4 py-2 text-[11.5px] font-semibold tracking-wider text-muted uppercase">
          Sponsored by
          <Link
            href="/sponsor"
            className="text-[12.5px] font-semibold tracking-normal text-accent-dark normal-case no-underline hover:underline"
          >
            Your brand here: ${SPONSOR_WEEK_USD} a week &rarr;
          </Link>
        </p>
        <div className="grid divide-y divide-line sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          {CARDS.map((c) => (
            <a
              key={c.href}
              href={c.href}
              rel="noopener"
              className="group flex items-center gap-3.5 p-4 text-ink no-underline transition-colors hover:bg-paper sm:items-stretch sm:p-5"
            >
              <Image src={c.logo} alt="" width={44} height={44} className="h-9 w-9 flex-none rounded-lg sm:h-11 sm:w-11" />
              <span className="flex min-w-0 flex-1 flex-col leading-snug">
                <span className="text-[12.5px] font-semibold text-accent-dark">{c.name}</span>
                <strong className="text-[15.5px] sm:hidden">{c.headlineShort}</strong>
                <strong className="hidden text-[17px] sm:block">{c.headline}</strong>
                <span className="mt-1 mb-3 hidden text-[13.5px] text-muted sm:block">{c.sub}</span>
                <span className="mt-auto hidden w-fit rounded-lg bg-accent px-3.5 py-1.5 text-[14px] font-semibold text-white transition-colors group-hover:bg-accent-dark sm:block">
                  {c.cta} &rarr;
                </span>
              </span>
              <span className="flex-none text-[16px] font-semibold text-accent-dark sm:hidden">&rarr;</span>
            </a>
          ))}
        </div>
      </div>
    </aside>
  );
}
