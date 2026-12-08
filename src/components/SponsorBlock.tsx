import Image from "next/image";

import { BUILDERSHQ, buildershqUrl } from "@/lib/buildershq";
import { KITCUT, kitcutUrl } from "@/lib/kitcut";

// The "Sponsored by" block at the top of every page (the layout places it between the header and
// the page). Builders HQ, the SEO MCP, comes first and takes most of the room; KitCut comes second
// in one compact line (the owner's call, 2026-12-07: a clear sponsored-by block, Builders HQ
// first, less space for KitCut). Both are our own products, and the block's header says so, so
// nobody reads them as companies paying to be here. On a phone the two stack, each kept to two
// lines, so the board starts high on the screen.
export default function SponsorBlock() {
  return (
    <aside aria-label="Sponsored by" data-house-ad className="mx-auto mb-7 max-w-5xl px-5">
      <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
        <p className="flex items-baseline justify-between gap-3 border-b border-line px-4 py-2 text-[11.5px] font-semibold tracking-wider text-muted uppercase">
          Sponsored by
          <span className="text-[12px] font-normal tracking-normal normal-case">
            our own products<span className="hidden sm:inline">, made by the team behind ClaudeCoupons</span>
          </span>
        </p>
        <div className="grid divide-y divide-line sm:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] sm:divide-x sm:divide-y-0">
          <a
            href={buildershqUrl("banner")}
            rel="noopener"
            className="group flex items-center gap-3.5 p-4 text-ink no-underline transition-colors hover:bg-paper sm:p-5"
          >
            <Image src={BUILDERSHQ.logo} alt="" width={44} height={44} className="flex-none rounded-lg" />
            <span className="min-w-0 flex-1 leading-snug">
              <span className="block text-[12.5px] font-semibold text-accent-dark">
                {BUILDERSHQ.name}
              </span>
              <strong className="block text-[16px] sm:hidden">{BUILDERSHQ.headlineShort}</strong>
              <strong className="hidden text-[18px] sm:block">{BUILDERSHQ.headline}</strong>
              <span className="mt-0.5 block text-[13px] text-muted sm:text-[13.5px]">
                <span className="sm:hidden">Free in beta</span>
                <span className="hidden sm:inline">{BUILDERSHQ.sources}</span>
              </span>
            </span>
            <span className="flex-none rounded-lg bg-accent px-3 py-2 text-[14px] font-semibold text-white transition-colors group-hover:bg-accent-dark sm:px-4">
              <span className="hidden md:inline">{BUILDERSHQ.cta} </span>
              <span className="md:hidden">Add </span>&rarr;
            </span>
          </a>
          <a
            href={kitcutUrl("banner")}
            rel="noopener"
            className="group flex items-center gap-3 px-4 py-3 text-ink no-underline transition-colors hover:bg-paper sm:p-5"
          >
            <Image src={KITCUT.logo} alt="" width={28} height={28} className="flex-none rounded-md" />
            <span className="min-w-0 flex-1 leading-snug">
              <span className="block text-[12.5px] font-semibold text-muted">{KITCUT.name} &middot; YouTube videos</span>
              <strong className="block text-[14.5px]">{KITCUT.headline}</strong>
              <span className="mt-0.5 hidden text-[13px] font-semibold text-accent-dark group-hover:underline sm:block">
                {KITCUT.cta} &rarr;
              </span>
            </span>
            <span className="flex-none text-[15px] font-semibold text-accent-dark sm:hidden">&rarr;</span>
          </a>
        </div>
      </div>
    </aside>
  );
}
