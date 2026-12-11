// PostersHQ (postershq.com) is another product built by whoever runs this site, after Builders HQ
// and KitCut (added 2026-12-11, the owner's call): personalised posters, a giant collection chart
// of one theme with the title the buyer chooses on top. It is third in every house placement: the
// "Sponsored by" block, the sticky bar's turns, the footer, and the card in the watch confirmation
// email. It is our own product, so every placement says so rather than dressing it up as an ad.
//
// Every claim is one postershq.com makes itself (its home page, 2026-12-11): 628 cars from 63
// brands, one kind of car or every model of one brand, the buyer's title on top, $19.99 for a
// print-ready PDF and PNG, a free preview before paying. No print or shipping promises: prints are
// not on sale everywhere yet.
//
// One place for the words and the links, so the placements cannot drift apart. The utm_*
// parameters say which placement brought a visitor.

export const POSTERSHQ = {
  name: "PostersHQ",
  headline: "Personalized posters with their name on top.",
  pitch: "Giant collection posters: 628 cars from 63 brands, or every model of one brand. A gift for a car fan.",
  // the short form, where the full line does not fit (the sticky bar)
  short: "628 cars from 63 brands, with their name on top. $19.99.",
  cta: "See the posters",
  label: "PostersHQ, also by the maker of ClaudeCoupons",
  logo: "/postershq-logo.png",
};

export type PostersHqPlacement = "banner" | "stickybar" | "footer" | "email" | "friends" | "draw-room";

export function postershqUrl(placement: PostersHqPlacement): string {
  const utm = new URLSearchParams({
    utm_source: "claudecoupons",
    utm_medium: placement,
    utm_campaign: "postershq",
  });
  return `https://postershq.com/?${utm}`;
}
