import NextLink from "next/link";
import type { ComponentProps } from "react";

// Every link on the site goes through here: Next's Link, without the automatic prefetch.
//
// Why: Cloudflare limits the public pages to 20 requests per 10 seconds per IP (scrapers), and
// on the free plan that rule can only see the path, so it counts Next's background prefetches
// like real visits. With prefetch on, one blog page plus a scroll to the footer sent 29 of them
// (every menu and footer link, each twice) and visitors were shown "You are being rate
// limited" (reported in the 2026-12-15 draw chat). A link still works the same; it just loads
// when it is clicked. Pass prefetch explicitly to opt one link back in.
export default function Link({ prefetch = false, ...props }: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={prefetch} {...props} />;
}
