// The sponsorship on sale at /sponsor, sold by the week from 2026-12-07 (the owner's call; it was
// $500 a month): one week for $250, or two weeks for $399, one-time payments through KitCut's
// Stripe account. A week is the first card of the "Sponsored by" block on every page, a live
// draw in the sponsor's name (Draw.sponsor, src/lib/sponsors.ts), two draw emails to the whole
// list, the card in every sign-up confirmation sent that week, and a mention on the draw's
// YouTube live stream. A paying sponsor is swapped in by hand.
//
// The traffic below is a snapshot of Vercel Web Analytics (production, bots excluded), taken
// 2026-11-01: the site has no Vercel token at runtime, so the page cannot read it live. Re-take
// it with Builders HQ `site_traffic` (source vercel, site claudecoupons.com) and paste it here.

export const SPONSOR_WEEK_USD = 250;
export const SPONSOR_TWO_WEEKS_USD = 399;

// Stripe Payment Links on KitCut's account (acct_1EIe6HA5T9Z7Ve5e), one-time prices, made
// 2026-12-07: plink_1UkCFVA5T9Z7Ve5eFCVMs3Ra ($250, 1 week) and plink_1UkCGtA5T9Z7Ve5eNWjhJiFP
// ($399, 2 weeks). Both ask for a business name, send an invoice PDF and return the buyer to
// /sponsor?thanks=1. Empty: the button writes an email instead. The old $500/month link
// (plink_1UXCAYA5T9Z7Ve5ewkYX45Ky) is no longer on the page.
export const SPONSOR_WEEK_CHECKOUT_URL = "https://buy.stripe.com/fZu4gy4Iz5TQ7NmbsR4wM0a";
export const SPONSOR_TWO_WEEKS_CHECKOUT_URL = "https://buy.stripe.com/bJe4gy2Ar2HEaZygNb4wM0b";

export const SPONSOR_EMAIL = "hello@claudecoupons.com";

export const TRAFFIC = {
  takenOn: "2026-11-01",
  last30: { visitors: 7486, pageviews: 15808, desktopShare: 0.8 },
  last61: { visitors: 12005, pageviews: 26149 },
  // the top countries over the last 30 days, by visitors
  countries: [
    { code: "US", name: "United States", visitors: 2256 },
    { code: "SG", name: "Singapore", visitors: 1705 },
    { code: "BR", name: "Brazil", visitors: 280 },
    { code: "IN", name: "India", visitors: 273 },
    { code: "ID", name: "Indonesia", visitors: 269 },
    { code: "DE", name: "Germany", visitors: 234 },
    { code: "VN", name: "Vietnam", visitors: 139 },
    { code: "PL", name: "Poland", visitors: 136 },
    { code: "GB", name: "United Kingdom", visitors: 127 },
    { code: "CA", name: "Canada", visitors: 115 },
  ],
  // visitors per day, 2026-09-02 to 2026-11-01
  daily: [
    120, 97, 161, 87, 80, 90, 73, 89, 74, 95, 85, 54, 79, 81, 100, 107, 83, 63, 80, 121, 210, 220, 263, 243,
    248, 243, 336, 345, 225, 277, 297, 239, 227, 194, 190, 219, 198, 162, 234, 301, 205, 212, 212, 276, 245,
    268, 305, 329, 356, 310, 292, 309, 181, 224, 215, 216, 286, 263, 275, 336, 381,
  ],
  dailyFrom: "2026-09-02",
};
