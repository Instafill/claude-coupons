import Image from "next/image";
import Link from "@/components/Link";

import { BUILDERSHQ, buildershqUrl } from "@/lib/buildershq";
import { KITCUT, kitcutUrl } from "@/lib/kitcut";
import { POSTERSHQ, postershqUrl } from "@/lib/postershq";
import { SPONSOR_WEEK_USD } from "@/lib/sponsor";

// The "Sponsored by" block at the top of every page (the layout places it between the header and
// the page): Builders HQ (the SEO MCP) first, then KitCut (the owner's call, 2026-12-07), then
// PostersHQ (2026-12-11). Three columns on a wide screen; from sm to lg the first two share a row
// and PostersHQ takes the row under them. A paying sponsor takes the first card for its week, by hand. The header's right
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
  {
    href: postershqUrl("banner"),
    logo: POSTERSHQ.logo,
    name: `${POSTERSHQ.name} · Custom posters`,
    headline: POSTERSHQ.headline,
    headlineShort: POSTERSHQ.headline,
    sub: POSTERSHQ.pitch,
    cta: POSTERSHQ.cta,
  },
];

// each card's dividers: stacked on a phone, two then one from sm, three in a row from lg
const EDGE = [
  "",
  "border-t border-line sm:border-t-0 sm:border-l",
  "border-t border-line sm:col-span-2 lg:col-span-1 lg:border-t-0 lg:border-l",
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
        <div className="grid sm:grid-cols-2 lg:grid-cols-3">
          {CARDS.map((c, i) => (
            <a
              key={c.href}
              href={c.href}
              rel="noopener"
              className={`group flex items-center gap-3.5 p-4 text-ink no-underline transition-colors hover:bg-paper sm:items-stretch sm:p-5 ${EDGE[i] || ""}`}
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
