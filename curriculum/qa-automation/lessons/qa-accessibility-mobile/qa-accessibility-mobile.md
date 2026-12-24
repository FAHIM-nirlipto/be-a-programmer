---
id: qa-accessibility-mobile
title: "Accessibility and Mobile Testing: Beyond Your Own Laptop"
module: qa-accessibility-mobile
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [qa-performance]
objectives:
  - Choose a small set of devices from risks and usage data instead of testing on whatever is on the desk.
  - Test what only happens on phones - rotation, weak networks, interruptions, gestures and the on-screen keyboard.
  - Check a page with the keyboard and with a screen reader, following a short repeatable routine.
  - Combine automated accessibility scans with manual checks, and know what each of them can miss.
challenges: [qa-accessibility-mobile-ch-device-set, qa-accessibility-mobile-ch-tiny-targets]
quiz:
  - type: choice
    question: An automated accessibility scan reports no violations. What do you know now?
    options:
      - "The page is accessible for everybody"
      - "The rules that a machine can check found no problem; keyboard and screen reader still need a person"
      - "The scan is broken, because every page has violations"
      - "Only the colours have been checked"
    answer: 1
    explanation: A tool can see that an image has a text alternative, but not whether the text makes sense. Many problems need a human judgement.
  - type: choice
    question: Which question can only be answered reliably on a real phone?
    options:
      - "Does the layout fit a width of 390 pixels?"
      - "Does the menu button have a label?"
      - "Does the ticket payment survive an incoming call, and is the page usable with a real thumb in the sun?"
      - "Does the link lead to the right page?"
    answer: 2
    explanation: Emulation in a desktop browser imitates size, touch and user agent, not the operating system, its interruptions, the hardware or the hand.
  - type: output
    question: A phone screenshot shows a button 60 pixels wide. The device pixel ratio is 3. What does this print?
    code: |
      width, ratio = 60, 3
      css = width / ratio
      print(css, css >= 24)
    answer: "20.0 False"
    explanation: WCAG speaks of CSS pixels. 60 device pixels are only 20 CSS pixels here, so the button is smaller than 24.
  - type: choice
    question: You press Tab ten times and no longer see where you are, although the page reacts to Enter. What is the bug?
    options:
      - "The page needs a mouse, and that is normal"
      - "The focus is not visible, so a keyboard user does not know what Enter will do"
      - "Tab should be disabled on this page"
      - "The contrast of the text is too low"
    answer: 1
    explanation: WCAG 2.4.7 (level AA) requires a visible focus. Usually somebody removed the outline in the CSS without a replacement.
  - type: choice
    question: Photos can be sorted only by dragging. What does WCAG 2.2 require at level AA?
    options:
      - "Dragging must be removed"
      - "The photos must be larger"
      - "Another way with simple taps or clicks, for example buttons for up and down"
      - "A video that explains how to drag"
    answer: 2
    explanation: Criterion 2.5.7 asks for a single-pointer alternative without dragging, unless dragging is essential. The drag gesture itself may stay.
  - type: output
    question: This counts test combinations. What does it print?
    code: |
      devices, networks, languages = 6, 3, 2
      print(devices * networks * languages, devices + networks + languages)
    answer: "36 11"
    explanation: All combinations are the product, 36. This is why nobody tests everything with everything, and why you choose by risk.
  - type: choice
    question: Which bug report about a screen reader problem is best?
    options:
      - "The page does not work for blind people"
      - "Accessibility is bad, please fix"
      - "TalkBack, ticket page - the bin icon is announced only as 'button'. Expected 'Delete ticket, button'. WCAG 4.1.2, level A"
      - "The icon looks strange on my phone"
    answer: 2
    explanation: It names the tool, the place, what was announced, what should be announced, and the criterion. A developer can act immediately.
exercise:
  prompt: >
    The list shows which share of visitors uses which kind of phone (invented numbers from the site's own statistics).
    Choose devices from the largest share downwards until at least 80 percent are covered. Print one line per chosen
    device and then the covered share. The starter chooses only the first one.
  language: python
  starter: |
    shares = {
        "Android 13, small": 18,
        "Android 15, medium": 34,
        "iPhone, iOS 18": 14,
        "Android 14, large": 22,
        "tablet": 5,
        "other": 7,
    }
    goal = 80

    covered = 0
    for name, share in list(shares.items())[:1]:
        covered += share
        print(name, share)
    print("covered", covered)
  expectedOutput: |
    Android 15, medium 34
    Android 14, large 22
    Android 13, small 18
    iPhone, iOS 18 14
    covered 88
  hint: "Sort with sorted(shares.items(), key=lambda pair: -pair[1]) and leave the loop with break as soon as covered >= goal."
  solution: |
    shares = {
        "Android 13, small": 18,
        "Android 15, medium": 34,
        "iPhone, iOS 18": 14,
        "Android 14, large": 22,
        "tablet": 5,
        "other": 7,
    }
    goal = 80

    covered = 0
    for name, share in sorted(shares.items(), key=lambda pair: -pair[1]):
        if covered >= goal:
            break
        covered += share
        print(name, share)
    print("covered", covered)
---

## Why it matters

Your tests are green. They ran on a fast computer, on a large screen, with a mouse, a perfect network and good eyes.
Now meet the users of the ticket site. Karim buys on an old phone with a cracked screen, on a bus between two mobile
masts. Salma has a broken wrist and uses only the keyboard this month. Mr Hossain is blind and listens to the page.

For them, "works on my machine" is worth nothing. Their problems are also rarely found by the test types you know so
far, because functional tests click on elements by their name in the code. A script does not notice that a button is
too small for a thumb, or that a screen reader says only "button, button, button".

The two subjects belong together. Large targets help the person with trembling hands *and* the person on a shaking bus.
Good contrast helps weak eyes *and* everybody in the sun.

## The simple explanation

**Mobile testing** asks four questions:

| Question | Try this |
|---|---|
| **Which device?** | small and large screens, old and new system versions, little memory |
| **Which network?** | slow, offline in the middle of a step, change from Wi-Fi to mobile data |
| **Which interruption?** | incoming call, screen lock, other app and back, low battery |
| **Which hand?** | portrait and landscape, one thumb, on-screen keyboard over the button, swipe back |

You will never test all combinations. Choose a few devices that together cover the most important properties, based on
the statistics of your own site. Do daily work in the emulator, and confirm on real devices before a release.

**Accessibility testing** asks whether people with different abilities can do the same task. The common yardstick is
**WCAG 2.2** by the W3C, with the levels A, AA and AAA. Contracts and laws usually ask for AA. For testers, these
criteria come up most often:

| Criterion | In short | Level |
|---|---|---|
| 2.1.1, 2.1.2 | everything works with the keyboard, and one can always get away again | A |
| 2.4.7 | the focus is visible | AA |
| 1.4.3 | text contrast at least 4.5:1, large text 3:1 | AA |
| 1.4.10 | usable at a width of 320 CSS pixels without scrolling sideways | AA |
| 1.3.4 | works in portrait and landscape | AA |
| 2.5.7 | dragging has a simple alternative | AA |
| 2.5.8 | targets at least 24 by 24 CSS pixels, with some exceptions such as enough space around them | AA |
| 4.1.2 | every control has a name, a role and a value | A |

There are three layers of checking: an **automated scan** in seconds, a **keyboard** walk in minutes, and a **screen
reader** walk for the main tasks. Each finds things that the previous one cannot see.

## Real-world analogy

A new community centre has been built. The architect tested the door herself: she is healthy, it was dry, her hands
were free. It opens.

A good inspector comes with a list. He pushes a wheelchair to the entrance. He comes with two shopping bags. He
comes when it is raining and the light has failed. He closes his eyes and looks for the lift by touch. The tape
measure tells him that the door is 90 centimetres wide: that is the automated scan, quick and exact. But no tape
measure notices that the sign "Push" hangs on a door that must be pulled.

## Visual explanation

```text
 what each layer finds                                               time per page

   automated scan    missing label, low contrast, wrong role          seconds
 +------------------------------------------------------------+
   keyboard          focus invisible, trap, strange order, menu    a few minutes
                     that opens only with the mouse
 +------------------------------------------------------------+
   screen reader     names without sense, silent error messages,   10-20 minutes
                     picture of a table read as nonsense
 +------------------------------------------------------------+
   people with       everything we did not think of                a planned session
   disabilities

 mobile: from cheap to real

   browser window ---> device emulation ---> Android emulator ---> real phone, real bus
   (width)             (touch, user agent)   / iOS simulator       (heat, thumb, network, calls)
```

## Code example

Playwright, which you know already, can do the first layer on several imitated devices. The package
`@axe-core/playwright` brings the scan engine axe. First the configuration, then the tests:

```javascript norun
// playwright.config.js
const { defineConfig, devices } = require("@playwright/test");

module.exports = defineConfig({
  use: { baseURL: "http://localhost:3000" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["iPhone 13"] } },
    { name: "narrow", use: { ...devices["Desktop Chrome"], viewport: { width: 320, height: 640 } } },
  ],
});
```

```javascript norun
// tests/ticket.a11y.spec.js
const { test, expect } = require("@playwright/test");
const { AxeBuilder } = require("@axe-core/playwright");

test("no violations that a machine can find", async ({ page }) => {
  await page.goto("/ticket/1207");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});

test("no sideways scrolling", async ({ page }) => {
  await page.goto("/ticket/1207");
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(extra).toBe(0);
});

test("the dialog can be used with the keyboard", async ({ page }) => {
  await page.goto("/ticket/1207");
  const open = page.getByRole("button", { name: "Delete ticket" });
  await open.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();              // the focus comes back
});

test("losing the network does not lose the form", async ({ page, context }) => {
  await page.goto("/ticket/new");
  await page.getByLabel("Passenger name").fill("Karim");
  await context.setOffline(true);
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("alert")).toContainText("No connection");
  await expect(page.getByLabel("Passenger name")).toHaveValue("Karim");
});
```

## Step-by-step walkthrough

1. `projects` runs every test three times. `devices["iPhone 13"]` sets size, touch, pixel ratio and user agent. It is
   still a browser on your computer, not an iPhone.
2. The project `narrow` checks 320 pixels. It also corresponds to a 1280 pixel window at 400 percent zoom, which is how
   many people with weak eyes read.
3. `withTags` limits the scan to WCAG rules. Without it, axe also reports recommendations.
4. `getByRole("button", { name: ... })` is a small accessibility test by itself. If the locator cannot find the
   button by role and name, a screen reader user will not find it either.
5. The dialog test checks what no scan can see: Escape closes, and the focus returns to where the user was.
6. `setOffline(true)` is the tunnel. The test wants an understandable message *and* the text still in the field.

The remaining layers are done by hand. This **ten-minute routine** is enough for one page:

1. Put the mouse away. Press `Tab` through the page: is every stop visible, is the order sensible, can you leave
   everything again? Use it with `Enter`, `Space`, the arrow keys and `Escape`.
2. Zoom the browser to 200 percent and then to 400 percent. Is anything cut off?
3. Turn on a screen reader: NVDA on Windows (free), VoiceOver on Apple devices, TalkBack on Android. On a phone, swipe
   right to go to the next element, and double-tap to activate it.
4. Close your eyes and do the main task, here: buy a ticket. Write down each announcement that does not help.
5. Make a mistake on purpose. Is the error message read out?

## Another worked example

Many teams collect data about controls and check it by program. This short audit works with a list of elements, as a
script could read them from a page: name, role and size in CSS pixels.

```python
elements = [
    ("Search", "button", 44, 44),
    ("", "button", 40, 40),
    ("Read more", "link", 80, 26),
    ("Read more", "link", 80, 26),
    ("Close", "button", 18, 18),
    ("Passenger name", "textbox", 280, 40),
]

problems = []
seen = {}
for number, (name, role, width, height) in enumerate(elements, start=1):
    if not name.strip():
        problems.append((number, "A ", "no name, a screen reader says only: " + role))
    elif (name, role) in seen:
        problems.append((number, "? ", f"same text as number {seen[name, role]}, is the purpose clear?"))
    else:
        seen[name, role] = number
    if min(width, height) < 24:
        problems.append((number, "AA", f"{width} x {height}, smaller than 24 x 24, check the spacing"))

for number, level, text in problems:
    print(f"{number}  {level}  {text}")
print(f"{len(problems)} to look at, {len(elements)} elements")
```

What is new here:

* The output has three findings: `2  A   no name, a screen reader says only: button`, then
  `4  ?   same text as number 3, is the purpose clear?`, then `5  AA  18 x 18, smaller than 24 x 24, check the spacing`,
  and finally `3 to look at, 6 elements`.
* Only the first one is a certain bug. The second needs a person: two links "Read more" may be clear from the text
  around them. The third may be allowed if there is enough free space around the button.
* A good tool therefore says "to look at" and not "failed". Reports with many false alarms are soon ignored by the team.

## Common mistakes

* **Green scan, tick, done.** The scan is the beginning. An image with the alternative text "image1.png" passes many
  automated checks.
* **Testing only on your own phone.** Developers and testers usually have newer phones than their users.
* **Trusting emulation too much.** It shows no heat, no slow processor and no real on-screen keyboard. Playwright's
  offline mode also does not reliably cover WebSockets.
* **Testing accessibility at the end.** A wrong heading takes a minute to repair on the first day. After the release it
  is a project. Put the scan into the pipeline and the routine into the definition of done.
* **Repairing everything with ARIA.** A real `<button>` needs none. Suggest the correct HTML element in the report.
* **Reports without impact.** Do not write only "violates 4.1.2". Add: "A blind passenger cannot delete a ticket."
* **Simulating people.** Closing your eyes for ten minutes finds bugs, but it does not replace people who use a screen
  reader every day. Invite them, and pay them for their time.

## Try it yourself

Three drills: two at a real page, one in the Playground.

1. **Without a mouse.** Open a news site and try to reach the third article and then the search, using only the
   keyboard. *Expected:* you can name at least one place where the focus was invisible or the way was very long. Is
   there a link "Skip to content" at the first `Tab`?
2. **The tunnel.** Open a form on your phone, fill in half of it, switch on aeroplane mode and send it. Then switch it
   off again. *Expected:* a good site keeps your text and says what to do. Write down what yours did.
3. **A stricter audit.** In the worked example, your team decides on 44 pixels as its own goal for buttons only.
   Change the program. *Expected:* number 2 now also appears with `40 x 40`, number 5 stays, the links are no
   longer checked for size, and the last line says `4 to look at, 6 elements`.

Do the first drill once a week on your own product. After a month you will write different test cases.

## Mini assignment

Choose one task on a website, for example "find the opening hours" or "put a book into the cart". Test it in four
ways: with the axe browser extension or another scanner, with the keyboard only, with a screen reader, and on a phone
with a throttled or bad connection. Do not submit real orders. Make a table with the finding, the way in which you found
it, the WCAG criterion if one fits, and the impact on a person. Which findings did the scanner miss? Finish with a
device set of three phones for this site, with one sentence of reasons for each.

## Summary

* Choose devices by risk and by your own usage statistics; emulate daily, confirm on real phones.
* Test networks, interruptions, rotation and thumbs, because on a phone these are the normal case.
* WCAG 2.2 level AA is the usual yardstick: keyboard, visible focus, contrast, reflow, target size, names.
* Scan, keyboard, screen reader: each layer finds what the previous one cannot see.
* Report the impact on a person, the exact announcement or size, and the criterion.
* Next: **CI/CD testing**, where the automatic part of these checks runs on every change.
