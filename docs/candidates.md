# Speech-bubble candidates and revision log

Brief constraints: black text on white, at most 140 characters, at most 5
lines, at most 40 characters per line, legible at thumbnail size. Short lines
matter more than cleverness: every character is drawn with a hand-made 5×7
bitmap font, so a line of 24 characters at 4× scale is far more readable than
a line of 38.

## Candidates

### A — the triple denial (chosen)

```
I DID NOT EAT THE SOFA.
IT EXPLODED. ON ITS OWN.
I WAS NAPPING HERE.
```

68 characters including newlines (66 visible), lines of 23 / 24 / 19
characters. Three beats escalate: flat denial, absurd physics claim, airtight
alibi. Each line is short enough to render big, and the rhythm reads in one
glance at thumbnail size.

### B — case closed

```
THE SOFA EXPLODED.
I JUST SAT HERE.
CASE CLOSED.
```

53 characters. Punchiest and shortest, but it never actually denies anything —
the joke needs the dog to say "I did not" out loud. "Case closed" also leans
detective-procedural, which fights the innocent-face gag.

### C — who, me?

```
WHO, ME?
I WAS NAPPING.
THE SOFA DID THAT ITSELF.
```

54 characters. The opening question is funny, but it makes him look caught
instead of smug. The brief wants proud innocence: he should sound like a
lawyer, not a suspect. The last line (25 chars) also breaks the descending
line-length rhythm that makes A scan instantly.

### D — the long alibi

```
I DID NOT TOUCH THE SOFA.
IT WAS LIKE THAT WHEN I GOT HERE.
I WAS ASLEEP.
```

73 characters, longest line 33 characters. "When I got here" quietly admits he
wasn't sitting there all along, which contradicts the proud pose in the middle
of the wreckage — and at 33 characters the middle line would have to shrink,
hurting legibility.

## Choice

A wins on every axis that matters here: it is the only candidate that performs
the denial explicitly, keeps all lines at or under 24 characters for big
legible type, and escalates denial → physics → alibi in three beats. B is the
runner-up if a fourth line were ever needed.

## Revision log (render, look, fix)

- **v1** — First full render. Bubble corner outlines were drawn as separate
  ellipse rings and landed on top of the text corners, eating letters. The dog
  read as a teddy bear: ears too small, pale cheek circles looked like blush.
  The burst seam was buried under the base fluff cloud.
- **v2** — Balloon rebuilt as a black rounded rect behind a white one (clean
  outline ring, nothing over the text); ears lengthened to jaw level with
  subtle inner-ear shading; half-lids and raised brows added for the smug
  side-eye; seam redrawn after the fluff so the tear stays visible. New
  problems: diagonal black slashes accidentally drawn across both eyes, and
  the speech tail was a narrow spike into the forehead.
- **v3** — Eye slashes removed, lids thinned and raised; speech tail made wide
  and diagonal to the side of the head; paws redrawn on top of the lining
  mound. New problems: front + hind paws formed a row of detached gold coins
  along the bottom, and a raised tail read as a baseball bat.
- **v4** — Raised tail and hind paws removed; front paws moved up to where the
  legs meet the mound so leg → paw connects visually; speech tail shortened to
  end just above the brow; head tuft removed (the balloon covered it anyway).
  Final check at 200 px thumbnail: dog, red exploded sofa, white fluff and the
  balloon all read instantly; text is crisp at full size.
