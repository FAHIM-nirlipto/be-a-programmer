---
id: fs-accessibility
title: "Web Accessibility: Pages Everybody Can Use"
module: fs-accessibility
order: 1
difficulty: intermediate
minutes: 45
language: javascript
prerequisites: [fs-responsive]
objectives:
  - Choose native HTML elements that bring keyboard support, a role and a name for free.
  - Keep keyboard focus visible, logical and under control in dialogs and dynamic pages.
  - Calculate a contrast ratio and compare it with the WCAG 2.2 AA limits.
  - Announce errors and status changes to screen readers, and use ARIA only where HTML is not enough.
challenges: [fs-accessibility-ch-contrast-checker, fs-accessibility-ch-icon-button]
quiz:
  - type: choice
    question: Why is <button> better than <div onclick="..."> for "Delete"?
    options:
      - "It loads faster"
      - "It can be focused, reacts to Enter and Space, and tells screen readers that it is a button"
      - "A div cannot be styled with a red background"
      - "Browsers block click events on div elements"
    answer: 1
    explanation: The native button brings focus, keyboard activation, role and disabled state. With a div you must rebuild all of it, and one part is usually forgotten.
  - type: choice
    question: Which contrast ratio does WCAG 2.2 level AA require for normal body text?
    options: ["At least 2:1", "At least 3:1", "At least 4.5:1", "At least 21:1"]
    answer: 2
    explanation: Normal text needs 4.5:1. Large text (24px, or about 18.7px bold) and the visible parts of controls need 3:1. 21:1 is black on white, the maximum.
  - type: output
    question: A dialog has these focusable elements. Tab is pressed on the last one. What does this print?
    code: |
      const items = ["name", "phone", "save", "cancel"];
      const next = (i, step) => (i + step + items.length) % items.length;
      console.log(items[next(3, 1)], items[next(0, -1)]);
    answer: "name cancel"
    explanation: The remainder operator wraps around. Tab on the last element goes to the first, and Shift+Tab on the first goes to the last, so focus stays in the dialog.
  - type: choice
    question: A designer asks you to add outline none to all buttons because the blue ring looks ugly. What do you do?
    options:
      - "Remove it; only mouse users visit the site"
      - "Remove it and add title attributes instead"
      - "Replace it with a designed :focus-visible style that is clearly visible"
      - "Add tabindex=\"-1\" to the buttons so that the ring never appears"
    answer: 2
    explanation: Keyboard users need to see where they are. :focus-visible shows the ring for keyboard focus and usually not after a mouse click, so the design stays calm.
  - type: choice
    question: After "Add to cart", the text "3 items in cart" changes at the top of the page. Focus stays on the button. How does a screen reader user hear it?
    options:
      - "Automatically, because every DOM change is read aloud"
      - "Put the text in an element with role=\"status\" that already exists in the page"
      - "Move the focus to the text after every click"
      - "Write the text in capital letters"
    answer: 1
    explanation: role="status" is a polite live region. The screen reader announces new text when the user pauses, and the focus stays where the user is working.
  - type: output
    question: This simplified rule gives the accessible name of a button. What does it print?
    code: |
      const name = b => (b.ariaLabel || b.text || "").trim() || "(no name)";
      console.log(name({ text: "Save" }));
      console.log(name({ text: "", icon: "trash" }));
      console.log(name({ text: "X", ariaLabel: "Close dialog" }));
    answer: |
      Save
      (no name)
      Close dialog
    explanation: An icon alone gives no name, so the user hears only "button". aria-label replaces the visible text X, which would be read as a letter.
  - type: choice
    question: Which statement about ARIA is correct?
    options:
      - "ARIA adds keyboard behaviour to any element"
      - "ARIA changes what assistive technology is told, but adds no behaviour"
      - "More ARIA attributes always make a page more accessible"
      - "ARIA is only needed on mobile"
    answer: 1
    explanation: role="button" on a div changes only the announcement. Focus and key handling remain your work, which is why a native element is the first choice.
exercise:
  prompt: >
    `nextFocus` should move the focus inside a dialog: `step` is 1 for Tab and -1 for Shift+Tab. It must wrap around at
    both ends **and skip disabled controls**. Now it does neither. Fix it. You may assume that at least one control is
    enabled.
  language: javascript
  starter: |
    const controls = [
      { id: "name" }, { id: "phone", disabled: true }, { id: "save" }, { id: "cancel" },
    ];

    function nextFocus(index, step) {
      return index + step;
    }

    const show = i => (controls[i] ? controls[i].id : "outside the dialog");
    console.log(show(nextFocus(0, 1)));
    console.log(show(nextFocus(3, 1)));
    console.log(show(nextFocus(0, -1)));
    console.log(show(nextFocus(2, -1)));
  expectedOutput: |
    save
    name
    cancel
    name
  hint: Use (index + step + controls.length) % controls.length, and repeat it in a do...while loop as long as the control is disabled.
  solution: |
    const controls = [
      { id: "name" }, { id: "phone", disabled: true }, { id: "save" }, { id: "cancel" },
    ];

    function nextFocus(index, step) {
      do {
        index = (index + step + controls.length) % controls.length;
      } while (controls[index].disabled);
      return index;
    }

    const show = i => (controls[i] ? controls[i].id : "outside the dialog");
    console.log(show(nextFocus(0, 1)));
    console.log(show(nextFocus(3, 1)));
    console.log(show(nextFocus(0, -1)));
    console.log(show(nextFocus(2, -1)));
---

## Why it matters

A school puts its admission form online. A father who cannot see uses a screen reader; it says "edit, edit, edit,
button". He cannot know which field is the birth date. A mother with a broken arm uses only the keyboard and cannot
open the date picker. A student stands in the sun at a bus stop, and the light grey text has disappeared.

None of them did anything wrong. The form did. **Accessibility** (often written *a11y*: a, 11 letters, y) means that
people with different abilities, devices and situations can use what you built. It also makes your work easier: the
same labels and roles help your UI tests to find elements, and keyboard support pleases every fast office worker.
Most of it costs minutes during development, and weeks if somebody asks for it at the end.

## The simple explanation

The common standard is **WCAG**, the Web Content Accessibility Guidelines of the W3C. This lesson uses version 2.2.
Its criteria have three levels, A, AA and AAA; teams and contracts usually aim at **AA**. The four principles are
easy to remember as questions:

| Principle | Question | Example |
|---|---|---|
| Perceivable | Can everybody notice it? | text alternatives, contrast |
| Operable | Can everybody use it? | keyboard, enough time, target size |
| Understandable | Is it clear? | labels, helpful error messages |
| Robust | Can software read it? | correct names, roles and states |

The browser builds two trees from your HTML: the DOM, which you know, and the **accessibility tree**. Screen
readers use the second one. For each control it holds three facts:

* **Name** - "Delete student", from the text, the `<label>` or `aria-label`
* **Role** - button, link, checkbox, heading
* **State** - checked, expanded, disabled, invalid

Native elements fill in all three. This is why the most important rule is short: **use the right HTML element first**.
**ARIA** attributes (`role`, `aria-label`, `aria-expanded`...) can correct the tree when HTML has no suitable
element. But ARIA only changes the announcement. It never adds focus, key handling or behaviour.

Some numbers worth knowing from WCAG 2.2 AA:

* contrast at least **4.5:1** for normal text, **3:1** for large text and for the parts of a control you must see
* pointer targets at least **24 by 24** CSS pixels, with some exceptions such as links inside a sentence
* text can be enlarged to **200%** without losing content
* content works at a width of **320** CSS pixels without scrolling in two directions

## Real-world analogy

A shop has three steps at the entrance and a beautiful glass door. The owner says, "We never have customers in
wheelchairs." Of course not: they cannot get in. With a ramp come wheelchair users, but also parents with prams,
the man with the delivery trolley and the grandmother with a bad knee.

Native HTML is a building that already has a ramp. A clickable `<div>` is a window you ask people to climb through;
ARIA is a sign on that window which says "door".

## Visual explanation

```text
 what you write                          what the screen reader says

 <div class="btn" onclick>Delete</div>   "Delete"                       no role, Tab never stops here
 <button><svg .../></button>             "button"                       no name
 <button>Delete</button>                 "Delete, button"               fine
 <input placeholder="Phone">             "Phone, edit"                  hint disappears while typing
 <label for="p">Phone</label>
 <input id="p" aria-invalid="true"
        aria-describedby="p-err">        "Phone, edit, invalid entry, Enter 11 digits"

 focus in a modal dialog

   page [Edit] --Enter--> dialog [Name] -> [Save] -> [Cancel] --+
     ^                       ^                                  |  Tab goes round
     |                       +----------------------------------+
     +------- Esc: close, focus returns to [Edit]
```

## Code example

A form field with an error, a status message, and a dialog. Native `<dialog>` does the hard part for us.

```html
<style>
  :focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
  .visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden;
                     clip-path: inset(50%); white-space: nowrap; }
</style>

<a href="#main">Skip to main content</a>
<main id="main" tabindex="-1">
  <h1>Admission</h1>
  <form novalidate>
    <label for="phone">Guardian's phone</label>
    <input id="phone" name="phone" type="tel" autocomplete="tel" aria-describedby="phone-help phone-error">
    <p id="phone-help">11 digits, for example 01700000000</p>
    <p id="phone-error"></p>
    <button type="submit">Send</button>
  </form>
  <p id="status" role="status"></p>

  <button type="button" id="open-remove">
    <svg aria-hidden="true" width="24" height="24"><path d="M4 6h16"/></svg>
    <span class="visually-hidden">Remove application of Rina Akter</span>
  </button>

  <dialog id="remove" aria-labelledby="remove-title">
    <h2 id="remove-title">Remove this application?</h2>
    <form method="dialog">
      <button value="cancel">Keep it</button>
      <button value="remove">Remove</button>
    </form>
  </dialog>
</main>
```

```javascript norun
const phone = document.querySelector("#phone");
const error = document.querySelector("#phone-error");
const status = document.querySelector("#status");
const dialog = document.querySelector("#remove");

document.querySelector("main > form").addEventListener("submit", (e) => {
  e.preventDefault();
  const ok = /^01\d{9}$/.test(phone.value.trim());
  phone.setAttribute("aria-invalid", String(!ok));
  error.textContent = ok ? "" : "Error: enter 11 digits, starting with 01.";
  if (ok) status.textContent = "Application sent.";
  else phone.focus();
});

document.querySelector("#open-remove").addEventListener("click", () => dialog.showModal());
dialog.addEventListener("close", () => {
  if (dialog.returnValue === "remove") status.textContent = "Application removed.";
});
```

Contrast is arithmetic, so a program can check it. Press **Run**:

```javascript
function luminance(hex) {
  const [r, g, b] = [1, 3, 5]
    .map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

for (const color of ["#000000", "#767676", "#777777", "#aaaaaa"]) {
  const ratio = contrast(color, "#ffffff");
  console.log(color, ratio.toFixed(2), ratio >= 4.5 ? "ok" : "too weak");
}
```

## Step-by-step walkthrough

1. The first link lets keyboard users jump over the navigation. On a real page you may hide it until it has focus.
2. `<label for>` gives the input its name, and a click on the label focuses the field. A placeholder is not a label.
3. `aria-describedby` connects the help text and the error with the field. The screen reader reads both after the
   name. The error is written in words, not only shown in red.
4. After a failed submit, `phone.focus()` takes the user to the problem. After success the focus stays, and
   `role="status"` announces the message. The empty element must already be there *before* the text changes.
5. The icon button has a hidden text that says **what** will be removed. In a list of thirty rows, thirty buttons
   called "Remove" are useless. The `<svg>` is `aria-hidden`, because it adds nothing.
6. `showModal()` moves the focus into the dialog, makes the rest of the page inert, closes on Esc and returns the
   focus afterwards. A `<div class="modal">` does none of this.
7. `tabindex="-1"` on `<main>` lets a link or script put the focus there, without adding a Tab stop. Avoid positive
   values such as `tabindex="5"`: they destroy the natural order.
8. In the contrast program each colour channel is linearised, weighted (the eye is most sensitive to green) and
   compared. The results are `21.00`, `4.54`, `4.48` and `2.32`: the greys `#767676` and `#777777` look identical,
   but only the first one passes.

## Another worked example

In a single-page app, much of the problem is not colour but missing names. This program does what an automatic checker
does: it walks through a description of a page and reports rule violations.

```javascript
const page = [
  { tag: "h1", text: "Students" },
  { tag: "img", src: "rina.jpg" },
  { tag: "img", src: "line.png", alt: "" },
  { tag: "h3", text: "Class 7" },
  { tag: "input", id: "search", placeholder: "Search" },
  { tag: "button", text: "", icon: "trash" },
  { tag: "button", text: "", icon: "edit", ariaLabel: "Edit Rina Akter" },
  { tag: "div", text: "Add student", onClick: true },
];
const labels = { name: "Name" };           // label[for] -> text

function audit(elements) {
  const problems = [];
  let level = 0;
  for (const el of elements) {
    if (el.tag === "img" && el.alt === undefined) problems.push(`img ${el.src}: no alt attribute`);
    if (el.tag === "input" && !labels[el.id]) problems.push(`input #${el.id}: no label`);
    if (el.tag === "button" && !(el.text || el.ariaLabel)) problems.push(`button (${el.icon}): no name`);
    if (el.tag === "div" && el.onClick) problems.push(`div "${el.text}": use a button`);
    if (/^h[1-6]$/.test(el.tag)) {
      const now = Number(el.tag[1]);
      if (now > level + 1) problems.push(`${el.tag} "${el.text}": skips a level`);
      level = now;
    }
  }
  return problems;
}

const problems = audit(page);
problems.forEach(p => console.log("-", p));
console.log(problems.length, "problems");
```

What is new here:

* `alt=""` and a *missing* `alt` are different things. The first says "decoration, please skip"; the second makes many
  screen readers read the file name. So the check is `=== undefined`, not `!el.alt`.
* The program reports `img rina.jpg: no alt attribute`, `h3 "Class 7": skips a level`, `input #search: no label`,
  `button (trash): no name`, `div "Add student": use a button`, and then `5 problems`.
* Tools such as axe or Lighthouse work like this, with many more rules. They find a missing `alt`, but they cannot
  know that `alt="image"` is useless, or that the focus order is confusing.
* So use both: the automatic check on every build, and a human test with the keyboard and a screen reader.

## Common mistakes

* **Removing the focus outline** without a replacement. Try the page without a mouse: you are lost after two Tabs.
* **Colour as the only signal.** "Fields in red are wrong" says nothing to a colour-blind user. Add text or an icon.
* **`role="button"` as a repair.** You still need `tabindex="0"`, Enter and Space. Replace the element instead.
* **Links and buttons mixed up.** A link goes to another place; a button does something here.
* **Links called "Click here".** Screen reader users often open a list of all links, and there they read "click here"
  twenty times.
* **A live region created together with its text.** Many screen readers stay silent. Keep the empty element in the
  page and fill it later.
* **Testing only with a tool.** Zero automatic findings means "no obvious mistakes", not "accessible".

## Try it yourself

Three drills: one with the Playground, two with any website you use every day.

1. **Find the lightest grey.** Change the list in the contrast program to `#757575`, `#6b7280` and `#9ca3af`.
   *Expected:* `4.61 ok`, `4.83 ok` and `2.54 too weak`.
2. **Ten Tabs.** Open a news site and put the mouse away. Press Tab ten times, and note after each press whether you
   could see the focus. Then press Enter on something. *Expected:* a list of ten yes/no answers. Every "no" is a
   finding you could report.
3. **Write the names.** Give a good accessible name to three icon buttons in a student table: a pencil, a bin, and a
   bell with the number 4. *Expected:* something like "Edit Rina Akter", "Remove Rina Akter" and "Notifications, 4
   unread": action plus object, no word about the icon.

After drill 2, switch on the screen reader of your phone (TalkBack or VoiceOver) for five minutes. It changes how
you write HTML.

## Mini assignment

Take the React task list you built earlier. Use it only with the keyboard, and fix what does not work. Then add: a
visible `:focus-visible` style, a real label for the input, a `role="status"` line that says "2 of 5 tasks done", and a
delete button per task that asks for confirmation in a `<dialog>`. Decide where the focus should go after a task was
deleted, since its button no longer exists. Check all colours with the contrast program, and run Lighthouse in Chrome
DevTools. Write down one problem that Lighthouse did not find.

## Summary

* Accessibility is part of the definition of "works". WCAG 2.2 level AA is the usual target.
* Native elements bring name, role, state and keyboard support. ARIA describes, but adds no behaviour.
* Focus must be visible, follow a logical order, stay in an open modal and return afterwards.
* Contrast: 4.5:1 for normal text, 3:1 for large text and controls. Never use colour as the only signal.
* Connect errors with `aria-describedby`, and announce changes with a live region that is already in the page.
* Next: **Next.js**, and the question of where your HTML should be produced.
