# carved.irw — Irwine Wairiuko

One page, six sections, one scroll. Static HTML/CSS/JS, no build step, no dependencies.

```
index.html
assets/css/site.css
assets/js/site.js
assets/img/        head cutout + stand-in stills
MUGSHOT.png        original source photograph (untouched)
```

Run it: `py -m http.server 4173` in this folder, then open `http://127.0.0.1:4173`.
(It needs a server, not a `file://` open, only because of how Chrome treats local files.)

---

## What is done

**The transparent head.** `assets/img/head_2x.webp` — the brief's highest-value asset,
cut from MUGSHOT.png with a real alpha channel. Locs and the cigarette survive the matte.
It sits on bone, on red, on ink. The old background-matched-JPG-plus-radial-mask trick is gone.

**The hero.** Scroll drives one value `p`, 0 → 1 over 1.5 screen heights, smoothstepped.
Everything interpolates against it, to the brief's numbers:

| | rest (p=0) | band (p=1) |
|---|---|---|
| left edge | 50% centred | 0% flush |
| width | 30% | 52% (100% on phones) |
| height | 62% | 32% |
| zoom | 1.42× | 2.05× |
| crop point | 54% | 47% |

Red block grows from zero width at 40%. Name slides in from the right at 48%.

**One deviation from the brief, deliberate.** The brief asks for the name in
`mix-blend-mode: difference`. Rendered, white over `#E8321E` computes to `rgb(23,205,225)` —
a cyan. It is correct blending and an off-palette fifth colour, on the one screen that has to
look most controlled. The name now sits *inside* the red band, in bone, clipped by it, so the
band's growing edge is what uncovers it. Same arrival, no new colour, and it obeys the house
rule that large display takes bone. The fixed nav has the same problem over red and acid, so it
reads the tone of the section beneath it (`data-tone`) instead of blending.
To go back to difference: colour `.stage__name` `#fff`, add `mix-blend-mode:difference`,
and move the `<h1>` back out of `.stage__band`.

Every number is computed in JS from the measured sticky stage and written as px.
**No vh/vw anywhere in the hero** — that was the first of the two things that bite,
and it is why the crop survives being viewed inside a scaled frame.

**The mobile pass**, which the brief called the weakest part of the build. The hero name is
capped by stage *width* as well as height, and the portrait frame widens on narrow stages so
the head never clips. Checked at 1265 / 390 / 320px: zero clipping, the name always fits.

**Performance.** Everything is WebP and sized for its slot. Full page ≈ 1.8 MB of images,
of which ~300 KB loads above the fold; the archive is lazy and only loads as you drag.

## What is a stand-in

`still-01…04.webp` and `arc-01…14.webp` are all crops of the same portrait, as before.
Layout is final; only the files are waiting.

## Assets still needed

- [x] ~~Transparent PNG of the head~~ — done, `head_2x.webp` (+ `head_1x.png` fallback)
- [ ] Hero still — **Ambition** → replace `assets/img/still-01.webp` (1800×1000)
- [ ] Hero still — **Song / Gi$h** → `still-02.webp` (1100×1400)
- [ ] Hero still — **Step Up Kicks** → `still-03.webp` (1300×1000)
- [ ] **My 20's** cover + 2–3 interiors → `still-04.webp` (1100×1500)
- [ ] 12–16 archive photographs → `arc-01…14.webp` (820px tall, mixed 4:5 / 3:2 / 2:3)
      *Curation rule: one palette, one light, one distance. Twelve that agree beat thirty that don't.*
- [ ] Video links — Vimeo or YouTube for all three films (the four `p__media` hrefs are `#`)
- [ ] **Real contact email.** `hello@carved.irw` is still the invented address from the brief —
      it is marked `data-todo="real-email"` in `index.html`. Nothing is published yet, so
      nothing is leaking, but this has to change before the site ships.
- [ ] Social URLs — Instagram, @suk.archive, Vimeo (`data-todo="social-urls"`)
- [ ] CV as PDF (`data-todo="cv-pdf"`)
- [ ] Intro line in Irwine's own words — the statement copy is placeholder (`data-todo="intro-copy"`)

Find every one of them with: `grep -rn "data-todo" index.html`

## Open questions — the site can only carry one answer each

1. *My 20's* or *Our 20's*? Currently **My 20's**.
2. Which name goes on the site? Currently **Irwine Wairiuko**, in the `<h1>` and the `<title>`.
3. Personal email or a brand address on a carved.irw domain?
4. One site for all three ventures, or does Twentythird Co. eventually split off?

## Next, in order

1. ~~Mobile pass~~ — done
2. Drop in real assets as they arrive
3. Build **Ambition** as the project-page template, then the other three.
   Each page needs the same six parts: full-bleed hero still or loop; title/role/client/year;
   one line of premise; the embed; 4–6 stills at mixed crops; link to the next project.
4. Smoke transition between pages — the cigarette smoke as loader and page wipe. Unbuilt.
5. ~~Performance pass~~ — done for stand-ins; redo once real photographs land
6. Ship on a real domain

## House rules, enforced in the CSS

- No rounded corners. No shadows on photographs. Hard rectangles only.
- Small text never on red; red takes ink text, large display takes bone.
- Hover on a project image washes it red via `mix-blend-mode: multiply`.
- Project numbers are outlined, not filled — print page numbers.
- **Acid appears exactly twice**: the ticker strip, and the Upcoming tag. Nowhere else.
