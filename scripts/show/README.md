# Running a live draw

Everything here runs from the repo root against **production**, with the production
`.env.local` in place (ask Oleksandr for it over a secure channel; never commit it, never email it).
`dns-fix.cjs` is required on Node 24 or the MongoDB connection fails.

```
R="node --env-file=.env.local --require ./dns-fix.cjs scripts/show/show.cjs"
```

Set `SHOW_OPERATOR=<your email>` on every call: you become the host (you watch, never join,
and get your own room link). Films and logs go to `SHOW_DIR`, default `~/claudecoupons-show`.

## Before the draw

1. `$R held` lists the Claude links waiting, oldest first, with their pass ids.
2. Open each link in a private window. A working one shows the guest-pass page. A check can
   flip (one read "invalid", then "active" minutes later), so try twice before giving up.
3. `$R dead <passId> ...` retires links that really are dead.
4. `$R check` prints the database, the next link, how many are in line and that SendGrid is
   set. Nothing is sent.

## The draw

5. Move the last draw's raw film out of `SHOW_DIR` first: the recorder truncates
   `show-seg0.webm` when it starts.
6. `SPONSOR=<slug> SHOW_OPERATOR=<you> $R go <minutes> <passId> [passId...]`
   - `<minutes>`: how far out the draw is. 60 to 120 gives people time to see the invite.
   - `SPONSOR`: the paying sponsor's slug from `src/lib/sponsors.ts` (add them there first,
     commit and let it deploy). Leave it out and Builders HQ is named.
   - It opens the room, prints the room link and your watch link, and sends the invite (with
     a calendar invitation) to everyone on the list. Filming starts by itself 10 minutes before
     the draw (only the last 10 minutes are recorded; `FILM_FROM=<minutes>` changes that).
     Keep the computer awake until the room closes.
7. About 10 minutes before: `$R remind <drawId>` emails everyone invited who is not in the
   room yet. Each person gets it once.
8. Be in the room as host. You can post links in the chat; nobody else can.
9. `$R status <drawId>` shows who came and what happened; `$R chat <drawId>` prints the chat;
   `$R close <drawId>` closes the chat (it closes by itself 15 minutes after the room).

## After the draw

10. Convert the raw film to MP4 (on kc-local, not a laptop):
    `ffmpeg -ss <start> -i show-seg0.webm -c:v libx264 -preset faster -crf 18 -tune stillimage out.mp4`.
    The YouTube channel is not verified, so keep it under 15 minutes (cut to the last 14:50).
11. Upload to the Claude Coupons YouTube channel with an SEO title, chapters and the
    sponsor in the description, then link it from the next email or blog post.
