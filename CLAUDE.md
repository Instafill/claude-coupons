# ClaudeCoupons: notes for Claude Code

**Since 2026-12-16 claudecoupons.com runs the Go port, not this repo** (owner: "swap node with go
and use go in production"). Pushing here deploys nothing (`vercel.json` turns git deploys off).
- The site's code is https://github.com/ogamaniuk/claude-coupons-go (kept on kc-local at
  `~/goexp/go`). Its `web/` is this repo's front end as a static export; `internal/` is the back end.
  Front-end and API changes go there, not here. Read its PORT.md first.
- Push to its `main` on GitHub deploys: GitHub Actions builds on kc-local (runner `kc-local-cc`,
  systemd `ghr@cc`, back by itself after a reboot) and uploads the prebuilt output to the Vercel
  project `claude-coupons` (same env vars), so Vercel bills no build minutes. Its CLAUDE.md has the
  details. `VERCEL_TOKEN` in this repo's `.env.local` is the copy of that repo's secret.
- Bookmark of the last Node production: https://claudecoupons-node-bookmark.vercel.app
  (deployment dpl_BcbcQqnfDHjWBxcHusfJa7XvGkm4, git tag `node-final-2026-12-16` = 9eb549f).
  To go back to Node: `vercel promote https://claudecoupons-node-bookmark.vercel.app --yes`.
- This repo stays for the operator scripts (`scripts/show`, `scripts/outreach`, `scripts/seed.mjs`).
  They talk to the same database and keep working.

Other sessions also push to `main`, so run `git pull` before you read or change code.

Database scripts run from the repo root, against **production**:
`node --env-file=.env.local --require ./dns-fix.cjs <script>`. Without `dns-fix.cjs`, MongoDB fails
on Node 24. Never print, log or commit anything from `.env.local`.

## Running a live draw ("start all as usual")

Whoever runs the draw (Oleksandr or Eugene) usually gives one short prompt, for example
"new code https://claude.ai/referral/XXXX send in 1h start all now as usual" or
"new code https://claude.ai/referral/XXXX send now and draw in 40 min". The tools are in
`scripts/show`; `scripts/show/README.md` has every command. "As usual" means these steps, in order,
without asking:

1. `git pull`. Set `SHOW_OPERATOR` to the email of the person you're working for. They become the
   host: they get their own watch link and never join as a player.
2. Get the pass into the database. A link submitted on the site is already there: check with
   `show.cjs held`. A link the operator gives you that isn't listed yet:
   `SEED_CODE=<code> SEED_EMAIL=<owner's email> node ... scripts/seed.mjs`.
   You can't check from here whether a link works: the operator opens it in a private window and
   tells you "active" or "invalid". One check can be wrong, so try twice before marking a link
   dead (`show.cjs dead <passId>`).
3. Sponsor: the week's paying sponsor (its slug in `src/lib/sponsors.ts`). If nobody paid this
   week, use `buildershq`. A new sponsor goes into `sponsors.ts` first: commit, push, and wait for
   the deploy.
4. Move the last draw's raw film (`show-seg*.webm` in `SHOW_DIR`) out of the way, then
   `SPONSOR=<slug> SHOW_OPERATOR=<email> node ... scripts/show/show.cjs go <minutes> <passId...>`.
   This opens the room, sends the invite with a calendar invitation to the whole list, and sets
   filming to start 10 minutes before the draw (`FILM_FROM=<minutes>` changes that). Only one
   recorder may run at a time.
5. About 10 minutes before the draw: `show.cjs remind <drawId>`.
6. If someone from the site shared the pass, send them a short personal email inviting them to
   come and watch. Send it through SendGrid from `hello@claudecoupons.com` ("Oleksandr from Claude
   Coupons"), never from a personal Gmail, and never log their address. In the room they get a
   crown and a greeting.
7. Report back with **full links**, never bare codes: the room
   (https://claudecoupons.com/draw/<drawId>), the pass link, how many were invited, the host's
   watch link, the draw time in UTC, and when filming starts.

After the draw ("how did it go", "upload to yt"):

8. `show.cjs status <drawId>`: who joined and from how many countries, how many were in the room,
   and whether every spot was claimed.
9. Convert the film to MP4 (libx264 `-preset faster -crf 18 -tune stillimage`, 2560x1440). The
   channel isn't verified, so videos must be 14:50 or shorter.
10. Write the YouTube title, description with chapters, tags and the sponsor's link. Use the last
    video's text as the model (`draw-YYYY-MM-DD-youtube.txt` in `SHOW_DIR`). Check the chapter
    times against frames from the video.
11. Upload to the Claude Coupons channel (UC9a6hPniI56r5hqPrSIbnjQ) through YouTube Studio, with
    Claude in Chrome in a browser signed in to that channel. The file-upload tool takes 10 MB at a
    time: send the video in pieces and join them in the page. Make it public and give the
    https://youtu.be/ link.

## Sponsor outreach ("email tier A", "send to these 5")

Eugene sells the weekly sponsor slot ($250 a week, $399 for two; https://claudecoupons.com/sponsor
closes the sale). The prospect lists are `claudecoupons-sponsor-shortlist-100` (tiers A/B/C, in
order) and `claudecoupons-founder-search-all-112`. They're kept on the operator's machine, not in
the repo.

- Send each email with `node --env-file=.env.local scripts/outreach/send.mjs --to <email>
  --subject <subject> --body <file>`. It sends from hello@claudecoupons.com through SendGrid, with
  replies going to the sender's inbox (default eugene@botmakers.net; `--reply-to` changes it). It
  sends plain text without tracking, and keeps a local log so nobody gets a second first email.
  Follow-ups need `--again`.
- Show each email with `--dry` and get a yes before sending. Send one personal email per company,
  to the founder by name, mentioning their product. Never send a bulk blast: the same domain
  carries the draw invites, and spam complaints would hurt those too.
- Use the templates and the answers to objections in the briefing:
  https://claude.ai/artifact/JUbnqj9Ah83qDNzaSveezo. Use the live numbers on /sponsor and never
  claim more than they show.
- Follow up once, after 4 or 5 days, and then stop.

## House rules

- No Russia: it is not on the room's map, and nobody tied to Russia goes on a sponsor or outreach
  list.
- Customer-facing text says exactly what people get: a Claude guest pass is a free trial of Claude
  Pro, given by a subscriber. We are not Anthropic.
