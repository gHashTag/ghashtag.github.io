# Dust theme factory

**Algorithm:** stardust cloud morphs into any drawing (SVG).
One engine for the **whole course program** — do not fork particlesGL per lesson.

**Law:** `apps/website/specs/theme/dust_theme_factory.t27`
**Engine:** `factory.js` (`themeFromWidget` = online theme from `T27_WIDGET`)
**Bundle:** `/widgets/dust/dust.bundle.js`
**Film:** `node scripts/dust-lesson-film.mjs --theme <id> --lang ru --aspect 16x9`

## Whole program

- Any lesson with `SAY_TRIPTYCH_TV` **or** SVG `SAY_TRIPTYCH_SVG` gets Triptych dust automatically.
- Theme is built at runtime: `T27DustFactory.themeFromWidget(T27_WIDGET)`.
- **New course topic = spec + SVG only.** Zero `themes/<id>.js` required.
- Optional gold polish: `themes/nn-relu.js` overrides rest poses when registered.
- Dust runs on **Triptych** only. Lesson stays the clean interactive chart.

## New lesson (zero theme JS)

1. Draw `tv.svg` (or keep `triptych.svg` as the morph target).
2. Widget `.t27`: `SAY_TRIPTYCH_TV` and/or `SAY_TRIPTYCH_SVG` (+ optional `K_DUST_THEME`).
3. Rebuild only if factory.js changed: `node scripts/bundle-dust-factory.mjs`
4. Sync public → dist.

## Smoke

```
http://127.0.0.1:8934/widgets/nn-relu/?embed=1&lang=ru&bust=pgl39
http://127.0.0.1:8934/widgets/nn-sigmoid/?embed=1&lang=ru&bust=pgl39
```
