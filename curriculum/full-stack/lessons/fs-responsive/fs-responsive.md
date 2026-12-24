---
id: fs-responsive
title: "Responsive Design: One Site, Every Screen"
module: fs-responsive
order: 1
difficulty: beginner
minutes: 40
language: javascript
prerequisites: [fs-css]
objectives:
  - Explain the viewport meta tag and why it is required on mobile.
  - Write mobile-first CSS with min-width media queries and sensible breakpoints.
  - Use fluid units (%, rem, vw, clamp) and intrinsic layouts (Grid auto-fill, Flexbox wrap).
  - Make images and touch targets responsive, and test with device emulation.
challenges: [fs-responsive-ch-fluid-clamp, fs-responsive-ch-missing-viewport]
projects: [fs-portfolio-website, fs-blog-platform]
quiz:
  - type: choice
    question: What does "mobile-first" CSS mean?
    options:
      - "The site only works on phones"
      - "Base styles target small screens, and min-width media queries add layout for larger screens"
      - "Phones download the CSS first"
      - "Using max-width queries for every breakpoint"
    answer: 1
    explanation: Start with the simplest single-column layout, then enhance as space grows. It usually means less CSS to override.
  - type: choice
    question: A page looks tiny and zoomed out on phones even though it has media queries. What is most likely missing?
    options:
      - "A CSS reset"
      - '<meta name="viewport" content="width=device-width, initial-scale=1">'
      - "A JavaScript polyfill"
      - "The <main> element"
    answer: 1
    explanation: Without the viewport meta tag, mobile browsers render at a desktop width (around 980px) and shrink the result, so your mobile queries never match.
  - type: output
    question: "The root font size is 16px. What width in px does this compute for `width: 20rem` and `width: 50%` of a 360px-wide container?"
    code: |
      const rootFont = 16, container = 360;
      console.log(20 * rootFont, 0.5 * container);
    answer: "320 180"
    explanation: rem multiplies the root font size; % is relative to the containing block.
  - type: choice
    question: "What does `font-size: clamp(1.5rem, 4vw, 3rem)` do?"
    options:
      - "Always 4vw"
      - "Scales with the viewport width but never goes below 1.5rem or above 3rem"
      - "Picks a random size between the values"
      - "Only works in print"
    answer: 1
    explanation: clamp(min, preferred, max) gives fluid typography with safe limits - often replacing several media queries.
  - type: output
    question: A browser needs an image of at least (slot width x device pixel ratio) pixels. What does this print?
    code: |
      const files = [400, 800, 1600];
      const pick = (slot, dpr) => files.find(w => w >= slot * dpr) ?? files.at(-1);
      console.log(pick(360, 1), pick(360, 2), pick(900, 2));
    answer: "400 800 1600"
    explanation: The needs are 360, 720 and 1800 pixels. The first file at least that large is taken, and the largest file is used when none is big enough.
  - type: choice
    question: In mobile-first CSS, which rule should be written outside every media query?
    options:
      - "The three-column desktop grid"
      - "The single-column layout that works on the smallest screen"
      - "Hover effects for the mouse"
      - "A fixed width of 1200px"
    answer: 1
    explanation: Base styles apply everywhere, so they should suit the smallest screen. min-width queries then add to them as space grows.
exercise:
  prompt: >
    Complete `columnsFor(width)` - mobile-first rules: 1 column by default, 2 columns from 600px, 3 from 900px and
    4 from 1200px (inclusive, like min-width media queries). The program prints the result for several widths.
  language: javascript
  starter: |
    function columnsFor(width) {
      // TODO: mirror @media (min-width: 600px) / 900px / 1200px
      return 1;
    }

    for (const w of [320, 599, 600, 899, 900, 1199, 1200, 1920]) {
      console.log(w, columnsFor(w));
    }
  expectedOutput: |
    320 1
    599 1
    600 2
    899 2
    900 3
    1199 3
    1200 4
    1920 4
  hint: Check the largest breakpoint first - if (width >= 1200) return 4; then 900, then 600.
  solution: |
    function columnsFor(width) {
      if (width >= 1200) return 4;
      if (width >= 900) return 3;
      if (width >= 600) return 2;
      return 1;
    }

    for (const w of [320, 599, 600, 899, 900, 1199, 1200, 1920]) {
      console.log(w, columnsFor(w));
    }
---

## Why it matters

In Bangladesh, as in most of the world, the majority of web traffic comes from phones - often mid-range Android
devices on mobile data. A site that only looks good on your 24-inch monitor loses most of its users, and Google ranks
mobile-unfriendly pages lower. **Responsive design** means one codebase whose layout adapts to any screen: a single
column on a phone, two on a tablet, a full dashboard on a desktop. Employers assume you can do this; a portfolio that
breaks on a phone is the first thing a reviewer notices.

## The simple explanation

Three building blocks:

1. **The viewport meta tag** in every page's `<head>`:
   `<meta name="viewport" content="width=device-width, initial-scale=1">`. It tells mobile browsers to use the
   device's real width instead of pretending to be a desktop.
2. **Fluid layouts.** Prefer relative units and layouts that adapt by themselves:
   * `%` - relative to the parent; `rem` - relative to the root font size (respects user settings);
     `vw`/`vh` - percent of the viewport; `ch` - width of a character (great for readable line lengths).
   * `max-width: 100%` on images so they never overflow.
   * Grid `repeat(auto-fill, minmax(240px, 1fr))` and Flexbox `flex-wrap: wrap` create as many columns as fit.
   * `clamp(min, preferred, max)` for fluid font sizes and spacing.
3. **Media queries** for the changes fluid layouts cannot make by themselves. Write **mobile-first**: base styles for
   small screens, then `@media (min-width: ...)` blocks that add complexity as space grows.

```text
  0px ---------- 600px ---------- 900px ---------- 1200px ---------->
  | 1 column     | 2 columns      | 3 columns      | 4 columns
  | base styles  | @media (min-width: 600px) ...   | ...
```

Choose breakpoints where *your content* breaks, not for specific phone models. Start with a narrow window and widen
it until the layout looks wrong - that is a breakpoint.

Also remember **touch**: tap targets should be at least about 44x44 CSS pixels, hover effects do not exist on
touch screens, and forms should use the right input types so phones show the right keyboard.

## Real-world analogy

Responsive design is like water in containers. Pour it into a glass, a bowl or a bottle and it takes the shape of
the container without losing anything. A fixed-width website is ice: it keeps its shape and simply does not fit in
the smaller container. Fluid units make your layout behave like water; media queries are the few places where you
deliberately reshape it - like pouring it into a jug with a different spout.

## Code example

A mobile-first page layout: one column on phones, sidebar from 900px, fluid type throughout.

```css
*, *::before, *::after { box-sizing: border-box; }

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  font-size: clamp(1rem, 0.9rem + 0.4vw, 1.125rem);
  line-height: 1.6;
}

img { max-width: 100%; height: auto; display: block; }

.page { padding: 1rem; display: grid; gap: 1rem; }          /* base: single column */

.article { max-width: 70ch; }                               /* readable line length */

.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr));
  gap: 0.75rem;
}

.nav { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.nav a { padding: 0.75rem 1rem; }                           /* comfortable tap target */

@media (min-width: 900px) {
  .page { grid-template-columns: 1fr 280px; padding: 2rem; }   /* main + sidebar */
}

@media (hover: hover) {
  .nav a:hover { text-decoration: underline; }               /* only where hovering exists */
}

@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}
```

Responsive images let the browser download a smaller file on small screens:

```html
<img src="hero-800.jpg"
     srcset="hero-400.jpg 400w, hero-800.jpg 800w, hero-1600.jpg 1600w"
     sizes="(min-width: 900px) 60vw, 100vw"
     alt="Students working together in a computer lab">
```

## Step-by-step walkthrough

1. `clamp(1rem, 0.9rem + 0.4vw, 1.125rem)` grows text slightly with the viewport but keeps it between 16 and 18 px
   (at the default root size).
2. `img { max-width: 100% }` stops images from overflowing narrow screens - the single most common mobile bug.
3. `.page` starts as a one-column grid. Nothing special is needed for phones; that is mobile-first.
4. `max-width: 70ch` keeps paragraphs readable on wide screens (long lines are hard to read).
5. The gallery's `minmax(min(100%, 220px), 1fr)` creates as many columns as fit without any media query; `min(100%,
   220px)` prevents overflow on screens narrower than 220px.
6. `flex-wrap: wrap` lets navigation links flow onto a second line instead of overflowing.
7. The single media query at 900px adds the sidebar column and more padding.
8. `(hover: hover)` and `(prefers-reduced-motion: reduce)` are media features about the *device and user*, not the
   size - they respect touch screens and accessibility preferences.
9. `srcset` and `sizes` let the browser pick a 400px image on a phone instead of downloading the 1600px one.

## Another worked example

The first example changed the layout. This one looks at the **weight** of a page: with `srcset`, which image does a
browser really download? The program copies the basic calculation, so you can see why a small phone with a sharp
screen may still ask for a bigger file.

```javascript
const files = [400, 800, 1600];                 // widths listed in srcset

function slotWidth(viewport) {                   // sizes="(min-width: 900px) 60vw, 100vw"
  return viewport >= 900 ? viewport * 0.6 : viewport;
}

function pickImage(viewport, dpr) {
  const needed = Math.round(slotWidth(viewport) * dpr);
  const chosen = files.find(w => w >= needed) ?? files[files.length - 1];
  return { needed, chosen };
}

const devices = [
  { name: "small phone", viewport: 360, dpr: 1 },
  { name: "modern phone", viewport: 390, dpr: 3 },
  { name: "tablet", viewport: 768, dpr: 2 },
  { name: "laptop", viewport: 1280, dpr: 1 },
];

for (const d of devices) {
  const { needed, chosen } = pickImage(d.viewport, d.dpr);
  console.log(`${d.name}: needs ${needed}px, downloads ${chosen}w`);
}
```

What is new here:

* `sizes` tells the browser how wide the image will be **before** the CSS has been applied: 60% of the window from
  900px, the full width below that.
* **Device pixel ratio** (DPR) is the number of real pixels per CSS pixel. A 390px phone with DPR 3 needs
  `1170px`, so it downloads the `1600w` file.
* The output is `small phone: needs 360px, downloads 400w`, `modern phone: needs 1170px, downloads 1600w`,
  `tablet: needs 1536px, downloads 1600w` and `laptop: needs 768px, downloads 800w`.
* Real browsers may choose differently - for example on a slow network or when a larger file is already cached.
  Treat this as a model, and check the *Network* panel for the truth.

## Common mistakes

* **Forgetting the viewport meta tag.** Media queries then seem to "not work" on phones.
* **Fixed widths** like `width: 1200px` on containers. Use `max-width` plus fluid widths.
* **Desktop-first with dozens of `max-width` overrides.** It produces more CSS and more bugs; start small.
* **Device-specific breakpoints** (exactly 375px for one iPhone). Break where the content needs it.
* **Hiding important content on mobile.** Phone users need the same information; reorganise it instead.
* **Testing only by resizing the desktop browser.** Also test on a real phone - touch, slow network and on-screen
  keyboards behave differently.

## Try it yourself

Three short drills. Use Chrome DevTools device mode to check.

1. **Break the overflow.** Put a 1200px image on a 360px screen, then add `max-width: 100%; height: auto`.
   *Expected:* the horizontal scrollbar disappears.
2. **Fluid heading.** With `font-size: clamp(1.5rem, 5vw, 3rem)` and a 16px root, what size do you get at 320px,
   600px and 1200px? *Expected:* `24px`, `30px` and `48px`.
3. **Cards without queries.** Build six cards with `repeat(auto-fill, minmax(min(100%, 250px), 1fr))` and no gap.
   *Expected:* `1` column at 360px and `3` columns at 800px (ignoring page padding).

Always drag the window slowly from narrow to wide; problems often hide between the popular device sizes.

## Mini assignment

Make your portfolio page responsive. Add the viewport meta tag, make the projects a self-adjusting grid, add one
`min-width` breakpoint where your header switches from stacked to horizontal, and use `clamp` for the main heading.
Test in Chrome DevTools device mode at 320px, 768px and 1280px, and on your own phone. Fix any horizontal scrolling
(hint: DevTools can highlight elements wider than the viewport).

## Summary

* Always include the viewport meta tag.
* Build mobile-first: simple base styles, `min-width` media queries to enhance.
* Prefer fluid units, `clamp`, Grid `auto-fill`/`minmax` and Flexbox wrapping - fewer breakpoints needed.
* Make images flexible (`max-width: 100%`, `srcset`) and touch targets large.
* Choose breakpoints where your content breaks, and test on real devices.
