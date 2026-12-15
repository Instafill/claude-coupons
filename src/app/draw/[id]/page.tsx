import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";

import LiveDrawClient from "@/components/draw/LiveDrawClient";
import { getUser } from "@/lib/auth";
import { placeForRequest, roomFor, seedFor, sponsorOf } from "@/lib/draw";
import RoomSponsorLine, { type RoomSponsorEntry } from "@/components/draw/RoomSponsorLine";
import { POSTERSHQ, postershqUrl } from "@/lib/postershq";
import { HOUSE_SPONSORS, sponsorFor } from "@/lib/sponsors";

// A live draw's room. Invited people land here from the email (the link signs them in on the
// way) and can join; anyone else - late, or sent the link - watches it read-only.
export const metadata: Metadata = {
  title: "Live draw - Claude Coupons",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

export default async function DrawPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getUser();
  const [view, sponsorSlug] = await Promise.all([roomFor(id, user), sponsorOf(id)]);
  if (!view) notFound();
  const sponsor = sponsorFor(sponsorSlug);
  const entries: RoomSponsorEntry[] = [
    {
      key: sponsor.slug,
      href: sponsor.url("draw-room"),
      logo: sponsor.logo,
      lead: "Live draw sponsored by",
      leadShort: "Sponsored by",
      name: sponsor.name,
      headline: sponsor.headline,
      cta: sponsor.cta,
    },
  ];
  // When the draw is held by one of our own products, the line takes turns with PostersHQ, also
  // ours. A draw a paying sponsor bought keeps the line to itself: that is what they paid for.
  if (HOUSE_SPONSORS.has(sponsor.slug))
    entries.push({
      key: "postershq",
      href: postershqUrl("draw-room"),
      logo: POSTERSHQ.logo,
      lead: "Also by us:",
      leadShort: "Also by us:",
      name: POSTERSHQ.name,
      headline: POSTERSHQ.headline,
      cta: POSTERSHQ.cta,
    });

  // Whatever we already know goes into the join form, so joining can be one press. First
  // name only: the room shows nothing more.
  const firstName = user?.name?.trim().split(/\s+/)[0]?.slice(0, 20);
  const place = await placeForRequest(user?.email ?? "", await headers());
  return (
    // Wider than the site's reading column: the room and its chat use the screen, centred, never
    // wider than it (the 3rem leaves room for a scrollbar, so nothing scrolls sideways).
    <div id="draw-room" className="relative left-1/2 w-[min(1440px,calc(100vw-3rem))] -translate-x-1/2 pt-1">
      {/* The layout's house ads (KitCut's banner, the Builders HQ strip, the sticky bar) would push
          the room below the fold and sit on top of it; on this page only, they step aside. */}
      <style>{`body:has(#draw-room) [data-house-ad] { display: none; }`}</style>
      {/* In their place, one thin line: the draw's sponsor (Builders HQ, our own product, when none),
          taking turns with PostersHQ when the sponsor is one of ours. */}
      <RoomSponsorLine entries={entries} />
      <LiveDrawClient
        initial={view}
        known={{ name: firstName, picture: user?.picture, seed: seedFor(id, user?.id ?? "watching") }}
        place={place}
      />
    </div>
  );
}
