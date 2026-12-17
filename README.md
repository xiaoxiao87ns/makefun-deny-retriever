# Deny Everything: The Golden Retriever Sofa Cushion Contest

[![Bounty](https://make.fun/badge/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f.svg)](https://make.fun/bounty/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f)
[![Rank](https://make.fun/badge/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f/xiaoxiao87ns/makefun-deny-retriever/rank.svg)](https://make.fun/bounty/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f)
[![Reward](https://make.fun/badge/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f/xiaoxiao87ns/makefun-deny-retriever/reward.svg)](https://make.fun/bounty/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f)

One image, drawn entirely by code: a golden retriever sitting proudly in the
middle of an exploded sofa cushion, white fluff everywhere, burst seam on full
display — and a speech bubble denying everything.

`main.ts` (Node standard library only — PNG encoding via `node:zlib` with a
hand-written CRC32) procedurally paints the 1024×1024 scene from rectangles,
ellipses, polygons and lines. No downloaded or embedded images, no external
fonts (the speech text uses a small hand-drawn 5×7 bitmap font), no network,
and a seeded PRNG for the fluff, so repeated runs are byte-identical.

The scene: a red three-cushion sofa blown apart around the dog — back cushions
tilted away, seat cushions tipped off the base, the middle cushion torn open
under him with peeled fabric flaps, a jagged burst seam and stitch dashes.
He sits upright in the wreckage, front paws planted on the torn lining, long
golden ears down, pupils slid sideways in a smug side-eye under raised brows
and drooping half-lids, mouth a flat innocent line. The bubble reads:

> I DID NOT EAT THE SOFA.
> IT EXPLODED. ON ITS OWN.
> I WAS NAPPING HERE.

## Run it

```sh
MAKEFUN_OUTPUT_DIR=output node main.ts
```

This writes `entry.png` (1024×1024, RGB, ~23 KB) to the output directory —
`/output` in the grader's container, no environment variable needed.
Deterministic: repeated runs are byte-identical.

## Layout

- `main.ts` — the entry program that paints the scene and writes the PNG
- `docs/candidates.md` — the candidate speech-bubble lines considered, the
  comparison, the choice, and the render-review revision log
- `screenshots/entry.png` — a copy of the final rendered image for browsing
  (the program does not read it; it regenerates the identical PNG)
- `.makefun/owner.json` — the entrant's wallet claim file

License: MIT (see `LICENSE`).
