---
id: fs-html
title: "HTML: Structure, Semantics and Accessible Forms"
module: fs-html
order: 1
difficulty: beginner
minutes: 35
language: javascript
prerequisites: []
objectives:
  - Explain what HTML is responsible for and how the browser turns it into a DOM tree.
  - Use semantic elements (header, nav, main, article, footer) instead of generic divs.
  - Build accessible forms with labels, input types and validation attributes.
  - Escape user text before inserting it into HTML.
challenges: [fs-html-ch-escape-html]
projects: [fs-portfolio-website]
quiz:
  - type: choice
    question: Which element should wrap the main, unique content of a page?
    options: ["<div id=\"main\">", "<main>", "<section>", "<body>"]
    answer: 1
    explanation: There should be one <main> per page. Screen readers let users jump straight to it.
  - type: choice
    question: Why should every form input have a <label> connected with for/id?
    options:
      - "It makes the input bigger"
      - "Screen readers announce the label, and clicking the label focuses the input"
      - "Browsers refuse to submit forms without labels"
      - "It is only needed for passwords"
    answer: 1
    explanation: Labels give the input an accessible name and a larger click target.
  - type: output
    question: What does this print?
    code: |
      const name = "<b>Rina</b>";
      const safe = name.replaceAll("<", "&lt;").replaceAll(">", "&gt;");
      console.log(safe);
    answer: "&lt;b&gt;Rina&lt;/b&gt;"
    explanation: Escaping turns markup characters into entities so the browser shows them as text instead of creating elements.
  - type: choice
    question: Which input type gives mobile users a numeric keypad and built-in validation for an email field?
    options: ["type=\"text\"", "type=\"email\"", "type=\"string\"", "type=\"mail\""]
    answer: 1
    explanation: type="email" shows an email keyboard on phones and lets the browser check the format before submitting.
  - type: output
    question: What does this print?
    code: |
      const title = 'Tom & "Jerry"';
      const safe = title.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
      console.log(`<img alt="${safe}">`);
    answer: '<img alt="Tom &amp; &quot;Jerry&quot;">'
    explanation: The & is escaped first, then the double quotes. Without &quot; the first quote inside the text would end the alt attribute early and break the tag.
  - type: choice
    question: A "Delete" control removes a row from a list on the page without going to another URL. Which element is the right one?
    options:
      - "<a href=\"#\">Delete</a>"
      - "<div onclick=\"remove()\">Delete</div>"
      - "<button type=\"button\">Delete</button>"
      - "<span class=\"btn\">Delete</span>"
    answer: 2
    explanation: An action that does not navigate is a button. A button is focusable with Tab, works with Enter and Space, and is announced as a button; a link is for going to another URL, and div/span have no meaning at all.
exercise:
  prompt: >
    Complete `field(id, labelText, type)` so it returns an accessible form field: a label linked to an input with
    the same id, plus the `required` attribute. The program prints the HTML for an email field.
  language: javascript
  starter: |
    function field(id, labelText, type) {
      // TODO: return '<label for="ID">TEXT</label><input id="ID" name="ID" type="TYPE" required>'
      return "";
    }

    console.log(field("email", "Email address", "email"));
  expectedOutput: '<label for="email">Email address</label><input id="email" name="email" type="email" required>'
  hint: Use a template literal with ${id} in three places.
  solution: |
    function field(id, labelText, type) {
      return `<label for="${id}">${labelText}</label><input id="${id}" name="${id}" type="${type}" required>`;
    }

    console.log(field("email", "Email address", "email"));
---

## Why it matters

Every web page you will ever build - a portfolio, a dashboard, a checkout - starts as **HTML**. HTML describes
*what things are*: this is a heading, this is navigation, this is a form field for an email address. CSS decides
how it looks and JavaScript decides how it behaves, but if the HTML is wrong, both get harder: styles fight the
structure, scripts query the wrong elements, search engines misunderstand the page, and people using screen
readers cannot use it at all. Good HTML is the cheapest quality improvement in front-end development.

## The simple explanation

HTML is text made of **elements**. An element usually has an opening tag, content and a closing tag, and may have
**attributes** that add information:

```html
<a href="/projects" class="nav-link">Projects</a>
```

The browser reads the HTML and builds a tree of objects called the **DOM** (Document Object Model). CSS styles the
tree; JavaScript reads and changes it.

```text
 html
 ├── head  (title, meta, links to CSS)
 └── body
     ├── header ── nav ── a, a, a
     ├── main
     │   ├── h1
     │   └── article ── h2, p, img
     └── footer
```

**Semantic elements** say what a part of the page *means*: `<header>`, `<nav>`, `<main>`, `<article>`,
`<section>`, `<aside>`, `<footer>`, `<button>`. A `<div>` means nothing; use it only for styling hooks when no
semantic element fits. Headings `<h1>`-`<h6>` form an outline: one `<h1>` per page, then don't skip levels.

**Forms** collect data. Each input needs a `<label>`, a `name` (the key sent to the server) and the right `type`
(`email`, `password`, `number`, `date`, `tel`...). Attributes like `required`, `minlength`, `min`, `max` and
`pattern` give free validation in the browser - but the server must validate again, because anyone can bypass the
browser.

## Real-world analogy

HTML is the floor plan of a house. It says "this room is the kitchen, this is a bedroom, this door leads outside".
CSS is the paint and furniture; JavaScript is the electricity that makes things move. If the floor plan labels the
kitchen as "room 7", the painter, the electrician and a visitor with a guide dog all have a harder time. Semantic
HTML is labelling every room properly.

## Code example

A small, complete, accessible page:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Rina Akter - Junior Developer</title>
</head>
<body>
  <header>
    <nav aria-label="Main">
      <a href="#projects">Projects</a>
      <a href="#contact">Contact</a>
    </nav>
  </header>
  <main>
    <h1>Rina Akter</h1>
    <section id="projects">
      <h2>Projects</h2>
      <article>
        <h3>Bus Timetable App</h3>
        <img src="bus.png" alt="Screenshot of the timetable showing three routes">
        <p>A React app that shows the next buses from my stop.</p>
      </article>
    </section>
    <section id="contact">
      <h2>Contact</h2>
      <form action="/contact" method="post">
        <label for="email">Email</label>
        <input id="email" name="email" type="email" required>
        <label for="msg">Message</label>
        <textarea id="msg" name="message" minlength="10" required></textarea>
        <button type="submit">Send</button>
      </form>
    </section>
  </main>
  <footer><p>&copy; 2026 Rina Akter</p></footer>
</body>
</html>
```

When you generate HTML from data in JavaScript, escape the data first. This runs in Node:

```javascript
function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const comments = ["Great work!", "<img src=x onerror=alert('hacked')>"];
const html = "<ul>" + comments.map(c => `<li>${escapeHtml(c)}</li>`).join("") + "</ul>";
console.log(html);
```

## Step-by-step walkthrough

1. `<!doctype html>` switches the browser to standards mode; `lang="en"` tells screen readers which voice to use.
2. The `viewport` meta tag makes the page scale correctly on phones - without it, mobile browsers pretend to be a
   980px-wide desktop.
3. `<nav aria-label="Main">` names the navigation region so assistive technology can list it.
4. There is exactly one `<h1>`; sections use `<h2>`, and the project title inside an article uses `<h3>`.
5. The `alt` text describes what the image shows. Decorative images use `alt=""` so they are skipped.
6. Each input has a `label` whose `for` matches the input's `id`, a `name` for the server, and validation
   attributes.
7. The `<button type="submit">` is a real button: it is focusable and works with the keyboard, unlike a clickable
   `<div>`.
8. In the JavaScript, `escapeHtml` replaces `&` first (otherwise you would double-escape the entities you just
   created), then the other special characters. The malicious comment is shown as harmless text.

## Another worked example

The first example was a page with headings and a form. Real pages also show **tabular data** - a timetable, a
price list, an order history. This time we generate an accessible `<table>` from an array of objects, the way a
server or a script does when it builds a page from data. It runs in Node:

```javascript
function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const routes = [
  { no: 7, from: "Mirpur", to: "Motijheel", note: "AC & non-AC" },
  { no: 27, from: "Uttara", to: "Azimpur", note: "" },
];

function routeTable(caption, rows) {
  const head = ["Route", "From", "To", "Note"]
    .map(h => `<th scope="col">${h}</th>`).join("");
  const body = rows.map(r =>
    `<tr><th scope="row">${r.no}</th><td>${escapeHtml(r.from)}</td>` +
    `<td>${escapeHtml(r.to)}</td><td>${escapeHtml(r.note) || "-"}</td></tr>`
  ).join("\n");
  return `<table>\n<caption>${escapeHtml(caption)}</caption>\n` +
    `<thead><tr>${head}</tr></thead>\n<tbody>\n${body}\n</tbody>\n</table>`;
}

console.log(routeTable("Buses from my stop", routes));
```

What is new here:

* A table is for **data**, never for page layout. `<caption>` is the table's title, `<thead>` and `<tbody>` separate
  the header row from the data rows.
* `<th scope="col">` marks a column header and `<th scope="row">` a row header. A screen reader can then read a
  cell as "Route 27, To: Azimpur" instead of a bare "Azimpur".
* `String(text)` lets `escapeHtml` accept numbers too, and every value that comes from the data goes through it.
  The note `AC & non-AC` is printed as `AC &amp; non-AC`, which the browser shows as `AC & non-AC`.
* An empty cell is confusing, so `escapeHtml(r.note) || "-"` prints a dash when the note is an empty string (an
  empty string is falsy in JavaScript).
* The output starts with `<table>` and `<caption>Buses from my stop</caption>`, and the two data rows are
  `<tr><th scope="row">7</th><td>Mirpur</td><td>Motijheel</td><td>AC &amp; non-AC</td></tr>` and
  `<tr><th scope="row">27</th><td>Uttara</td><td>Azimpur</td><td>-</td></tr>`.

## Common mistakes

* **Div soup.** Pages built only from `<div>` and `<span>` work visually but are invisible structure to search
  engines and screen readers.
* **Clickable divs instead of buttons and links.** They cannot be reached with Tab or activated with Enter. Use
  `<button>` for actions and `<a href>` for navigation.
* **Placeholder instead of label.** Placeholder text disappears when typing and is often not announced. Keep a
  visible label.
* **Missing or useless alt text.** `alt="image"` helps nobody. Describe the purpose of the image.
* **Inserting user text with innerHTML.** That is how cross-site scripting (XSS) happens. Use `textContent`, a
  framework that escapes by default, or escape it yourself.
* **Trusting browser validation.** `required` and `type="email"` are for user experience; the server must still
  validate everything.

## Try it yourself

Three short drills. Copy `escapeHtml` from the worked example above into the Playground, write each function, run
it and compare with the expected result.

1. **Escape a sentence.** Print `escapeHtml("5 < 6 & 7 > 2")`. *Expected:* `5 &lt; 6 &amp; 7 &gt; 2`.
2. **A safe link.** Write `link(href, text)` that returns an `<a>` element and escapes **both** values. Print
   `link("/projects?a=1&b=2", "My <best> work")`. *Expected:*
   `<a href="/projects?a=1&amp;b=2">My &lt;best&gt; work</a>`.
3. **A labelled dropdown.** Write `selectField(id, label, options)` that returns a `<label>` linked to a `<select>`
   with one `<option>` per item. Print `selectField("city", "City", ["Dhaka", "Khulna"])`. *Expected:*
   `<label for="city">City</label><select id="city" name="city"><option>Dhaka</option><option>Khulna</option></select>`.

If your output differs by a single character, compare it with the expected line piece by piece - in HTML a missing
quote or a wrong `for`/`id` pair is exactly the kind of bug that breaks a form silently.

## Mini assignment

Build the skeleton of your own portfolio page in a single `index.html`: header with navigation, a main section with
your name as `<h1>`, a projects section with two `<article>` cards, and a contact form with name, email and message
fields. Open it in the browser, then press Tab repeatedly - can you reach every link and field in a sensible order?
Finally, run an accessibility checker (for example the Lighthouse tab in Chrome DevTools) and fix every issue it
reports.

## Summary

* HTML describes the meaning and structure of content; the browser turns it into the DOM tree.
* Prefer semantic elements; use one `<h1>` and a logical heading order.
* Accessible forms need labels, names, correct input types and validation attributes.
* Browser validation is a convenience - servers validate again.
* Escape user-provided text before putting it into HTML to prevent XSS.
* Next: making the structure look good with **CSS**.
