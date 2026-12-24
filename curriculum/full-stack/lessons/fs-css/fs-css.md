---
id: fs-css
title: "CSS: The Box Model, Specificity, Flexbox and Grid"
module: fs-css
order: 1
difficulty: beginner
minutes: 45
language: javascript
prerequisites: [fs-html]
objectives:
  - Explain the cascade, inheritance and specificity, and predict which rule wins.
  - Use the box model and box-sizing border-box confidently.
  - Lay out components with Flexbox and pages with Grid.
  - Organise styles with custom properties (CSS variables) and simple class naming.
challenges: [fs-css-ch-specificity]
projects: [fs-portfolio-website]
quiz:
  - type: choice
    question: Which selector has the highest specificity?
    options: ["div p", ".card p", "#main p", "p"]
    answer: 2
    explanation: An id selector outweighs any number of classes and elements. #main p is (1,0,1).
  - type: output
    question: An element has width 200px, padding 10px on each side and a 2px border, with the default box-sizing (content-box). What does this compute as its rendered width in px?
    code: |
      const width = 200, padding = 10, border = 2;
      console.log(width + 2 * padding + 2 * border);
    answer: "224"
    explanation: With content-box, padding and border are added outside the declared width. With border-box the element would be exactly 200px.
  - type: choice
    question: You need a row of buttons spaced evenly and vertically centred. Which tool fits best?
    options: ["Grid with 12 columns", "Flexbox with justify-content and align-items", "float: left", "position: absolute"]
    answer: 1
    explanation: Flexbox is designed for one-dimensional layouts such as toolbars, navbars and button rows.
  - type: choice
    question: Two rules with the SAME specificity set different colours on an element. Which wins?
    options: ["The first one in the stylesheet", "The one that appears later", "Neither - the browser picks black", "The shorter selector"]
    answer: 1
    explanation: When specificity ties, source order decides - the later declaration wins.
  - type: output
    question: A flex container is 600px wide with two items of flex-basis 100px. The first has flex-grow 1, the second flex-grow 3. What does this print?
    code: |
      const container = 600, basis = 100;
      const free = container - 2 * basis;
      console.log(basis + free * 1 / 4, basis + free * 3 / 4);
    answer: "200 400"
    explanation: The free space is 400px. It is shared in the ratio 1 to 3, so the items receive 100px and 300px on top of their basis. flex-grow shares the leftover space, not the total width.
  - type: choice
    question: "`.sidebar .title { color: blue; }` comes first and `.title { color: red; }` comes later. An h2 with class title sits inside .sidebar. What colour is it?"
    options:
      - "Red, because the later rule always wins"
      - "Blue, because (0,2,0) beats (0,1,0) and source order only matters on a tie"
      - "Purple, because the two colours are mixed"
      - "Black, because the rules conflict"
    answer: 1
    explanation: Specificity is compared before source order. The first rule has two classes, so it wins even though it was written earlier.
exercise:
  prompt: >
    Complete `renderedWidth(width, padding, border, boxSizing)` so it returns the element's total rendered width.
    With "content-box", padding and border are added on both sides; with "border-box" the total is just `width`.
  language: javascript
  starter: |
    function renderedWidth(width, padding, border, boxSizing) {
      // TODO
      return width;
    }

    console.log(renderedWidth(300, 16, 1, "content-box"));
    console.log(renderedWidth(300, 16, 1, "border-box"));
  expectedOutput: |
    334
    300
  hint: For content-box return width + 2 * padding + 2 * border.
  solution: |
    function renderedWidth(width, padding, border, boxSizing) {
      if (boxSizing === "border-box") {
        return width;
      }
      return width + 2 * padding + 2 * border;
    }

    console.log(renderedWidth(300, 16, 1, "content-box"));
    console.log(renderedWidth(300, 16, 1, "border-box"));
---

## Why it matters

CSS is where many developers lose hours: a style "does not apply", a layout breaks at one screen size, a button is
mysteriously 4 pixels too wide. Almost every one of those problems comes from three ideas - the **cascade**
(which rule wins), the **box model** (how big an element really is) and the **layout systems** (Flexbox and
Grid). Learn them properly once and CSS stops being guesswork. Employers notice: clean, predictable CSS is a clear
signal of a professional front-end developer.

## The simple explanation

A CSS rule has a **selector** (which elements) and **declarations** (what to change):

```css
.card h2 { color: #0f766e; margin-bottom: 0.5rem; }
```

**The cascade** decides which declaration wins when several target the same element, in this order:

1. Importance (`!important` - avoid it) and origin (your styles beat browser defaults).
2. **Specificity** - a score written as three numbers `(ids, classes, elements)`:
   `#main` is (1,0,0), `.card` or `[type=email]` or `:hover` is (0,1,0), `h2` or `::before` is (0,0,1).
   Compare left to right: one id beats any number of classes.
3. **Source order** - with equal specificity, the later rule wins.

Some properties (like `color` and `font-family`) are **inherited** by children; others (like `margin`, `border`)
are not.

**The box model**: every element is a box of content, padding, border and margin.

```text
 +---------------- margin ----------------+
 |  +------------- border -------------+  |
 |  |  +---------- padding ---------+  |  |
 |  |  |         content            |  |  |
 |  |  +----------------------------+  |  |
 |  +----------------------------------+  |
 +----------------------------------------+
```

By default (`content-box`) `width` sets only the content; padding and border are added on top. Almost every modern
stylesheet starts with `*, *::before, *::after { box-sizing: border-box; }` so `width` means the visible width.

**Layout**: **Flexbox** arranges items along one axis (a row *or* a column) - navbars, toolbars, cards in a row.
**Grid** arranges items in two dimensions (rows *and* columns) - page layouts, galleries.

**Custom properties** (`--brand: #0f766e;` then `color: var(--brand);`) let you define design tokens once and
reuse them, including switching themes.

## Real-world analogy

Specificity is like instructions at a workplace. A general notice on the wall ("staff wear blue") is an element
selector. A team rule ("the design team wears black") is a class. A personal note from the manager to one employee
("Karim, wear the company jacket today") is an id. The most specific instruction wins; if two notes are equally
specific, the most recent one wins.

## Code example

A responsive card layout with Grid for the page and Flexbox inside each card:

```css
:root {
  --brand: #0f766e;
  --radius: 12px;
  --gap: 1rem;
}
*, *::before, *::after { box-sizing: border-box; }

body { font-family: system-ui, sans-serif; margin: 0; color: #1f2937; }

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: var(--gap);
  padding: var(--gap);
}

.card {
  display: flex;
  flex-direction: column;
  border: 1px solid #e5e7eb;
  border-radius: var(--radius);
  padding: 1rem;
}
.card h2 { margin: 0 0 0.5rem; color: var(--brand); }
.card .actions {
  margin-top: auto;              /* pushes the buttons to the bottom of the card */
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.button { background: var(--brand); color: white; border: 0; padding: 0.5rem 1rem; border-radius: 8px; }
.button:hover { filter: brightness(1.1); }
```

And a tiny program that compares specificities the way the browser does:

```javascript
function compare(a, b) {          // a and b are [ids, classes, elements]
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return a[i] > b[i] ? "first wins" : "second wins";
  }
  return "tie - later rule wins";
}
console.log(compare([0, 1, 1], [0, 0, 3]));   // .card p      vs  body div p
console.log(compare([1, 0, 0], [0, 5, 0]));   // #nav         vs  .a.b.c.d.e
console.log(compare([0, 1, 0], [0, 1, 0]));   // .title       vs  .heading
```

## Step-by-step walkthrough

1. `:root` defines custom properties once; every `var(--brand)` reads them, so a rebrand is a one-line change.
2. The universal `box-sizing: border-box` rule makes widths predictable everywhere.
3. `.cards` uses Grid: `repeat(auto-fill, minmax(240px, 1fr))` creates as many columns as fit, each at least 240px,
   sharing the leftover space - responsive without a single media query.
4. Each `.card` is a vertical Flexbox. `margin-top: auto` on `.actions` absorbs the free space, so buttons line up
   at the bottom of cards with different text lengths.
5. `.actions` is a horizontal Flexbox that spreads its children and centres them vertically.
6. `.button:hover` has specificity (0,2,0) because a pseudo-class counts like a class.
7. The JavaScript compares specificity tuples left to right: one id beats five classes, and a tie falls back to
   source order.

## Another worked example

The first example compared two selectors. This one answers the other question CSS developers ask every week: "why is
this column wider than that one?" It copies, in a few lines, how Flexbox shares the free space of a row using
`flex-basis` and `flex-grow`.

```javascript
// a simplified version of how flexbox shares free space
function layoutRow(containerWidth, gap, items) {
  const totalGap = gap * (items.length - 1);
  const totalBasis = items.reduce((sum, item) => sum + item.basis, 0);
  const free = containerWidth - totalGap - totalBasis;
  const totalGrow = items.reduce((sum, item) => sum + item.grow, 0);
  return items.map(item => {
    const extra = free > 0 && totalGrow > 0 ? (free * item.grow) / totalGrow : 0;
    return `${item.name}: ${item.basis + extra}px`;
  });
}

const row = [
  { name: "sidebar", basis: 200, grow: 0 },
  { name: "content", basis: 300, grow: 3 },
  { name: "ads", basis: 100, grow: 1 },
];

console.log(layoutRow(1032, 16, row).join(" | "));
console.log(layoutRow(632, 16, row).join(" | "));
```

What is new here:

* The two gaps and the three `flex-basis` values are subtracted first. Only what is **left over** is shared out.
* `flex-grow: 0` keeps the sidebar at its basis. `content` gets three parts of the free space and `ads` one part.
* In the second call the row has no free space, so every item stays at its basis. (A real browser would then use
  `flex-shrink` to squeeze items when the space is negative.)
* The output is `sidebar: 200px | content: 600px | ads: 200px` followed by
  `sidebar: 200px | content: 300px | ads: 100px`.
* In CSS the same row is `flex: 0 0 200px`, `flex: 3 1 300px` and `flex: 1 1 100px` - the shorthand order is grow,
  shrink, basis.

## Common mistakes

* **Fighting specificity with `!important`.** It starts an arms race. Lower the specificity of the rule you want to
  override instead, and avoid id selectors for styling.
* **Forgetting `box-sizing: border-box`.** Leads to elements that overflow their containers by the padding width.
* **Using Grid for everything or Flexbox for everything.** One axis: Flexbox. Two axes: Grid. They combine well.
* **Fixed pixel heights on text containers.** Text grows with translation and user font settings; let height be
  automatic.
* **Deep selectors like `.page .main .list ul li a span`.** They are slow to read and break when markup changes.
  Prefer one or two class names per selector.
* **Colour contrast.** Light grey text on white fails accessibility guidelines; check contrast ratios.

## Try it yourself

Three short drills. Work each one out on paper first, then check it in DevTools or the Playground.

1. **Score the selectors.** Write the specificity of `nav ul li a`, `.menu a:hover` and `#top .menu a`.
   *Expected:* `(0,0,4)`, `(0,2,1)` and `(1,1,1)`.
2. **Box arithmetic.** An element has `width: 250px`, `padding: 20px`, `border: 5px solid` and `margin: 10px`. How
   much horizontal space does it take, margins included, with `content-box` and with `border-box`?
   *Expected:* `320px` and `270px`.
3. **Grid columns.** A container is 1000px wide with `repeat(auto-fill, minmax(240px, 1fr))` and `gap: 16px`. How
   many columns appear, and how wide is each? *Expected:* `3` columns of `322.67px` (rounded).

When a layout surprises you, open the *Computed* tab in DevTools and read the box model diagram before you change
any code.

## Mini assignment

Style the portfolio page from the HTML lesson. Define at least four custom properties (brand colour, text colour,
radius, spacing). Lay out the project cards with Grid using `auto-fill` and `minmax`, and make the navigation a
Flexbox row. Then open DevTools, select a heading and read the *Styles* panel: find a declaration that is crossed
out and explain, using specificity or source order, why it lost.

## Summary

* The cascade picks the winning declaration by importance, specificity `(ids, classes, elements)`, then source order.
* The box model is content + padding + border + margin; use `border-box` for predictable widths.
* Flexbox handles one-dimensional layout; Grid handles two-dimensional layout.
* Custom properties turn repeated values into named design tokens.
* Next: making pages interactive with **JavaScript**.
