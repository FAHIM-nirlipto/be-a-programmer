# UI translation brief (frontend texts in Bangla)

The app has a language switch (English / বাংলা). Lesson, challenge, project and interview **content** arrives from
the server already in the learner's language. This brief is about the **interface texts written in the frontend
code**: headings, buttons, labels, hints, empty states, toasts, aria-labels, placeholders. Today most of them are
hard-coded English. The job: move them into the i18n dictionaries with a Bangla text for each.

## How i18n works here

* `frontend/src/lib/i18n.ts` merges one dictionary per area of the app: `frontend/src/lib/i18n/<area>.ts`
  (`shell`, `dashboard`, `learn`, `practice`, `projects`, `grow`, `account`). **Do not edit `i18n.ts`** and do not
  edit another area's file.
* An area file looks like this - add your keys to both objects:

  ```ts
  const en = {
    "learn.lesson.markComplete": "Mark lesson as complete",
    "learn.lesson.quizScore": "You scored {score}% - you need {pass}% to pass",
  } as const;

  const bn: Partial<Record<keyof typeof en, string>> = {
    "learn.lesson.markComplete": "লেসন সম্পন্ন হিসেবে চিহ্নিত করুন",
    "learn.lesson.quizScore": "আপনি {score}% পেয়েছেন - পাস করতে {pass}% লাগবে",
  };

  export const learn = { en, bn };
  ```

* **Every key in your area file starts with `<area>.`** (e.g. `learn.`), then the page or component, then the
  thing: `learn.lesson.quizScore`. This guarantees no two areas define the same key.
* Use it in a component: `const t = useT();` (from `@/lib/i18n`) then `t("learn.lesson.markComplete")` or with
  values `t("learn.lesson.quizScore", { score: 80, pass: 70 })`. Outside React (a helper function that runs at
  render/click time) use `tr("...")`. **Never call `t`/`tr` at module load time** (top-level constants are created
  once, before the learner can switch language): store a key in the constant (`labelKey: "learn.x"`) and translate
  where it is rendered, or turn the constant into a function.
* Keys that already exist in `i18n.ts` (`nav.*`, `common.*`, `lesson.*`, `dashboard.*`, `run.*`) may be reused.
* The English text in `en` must be **exactly the text that is in the code today** (same words, punctuation and
  capitalisation): the existing tests look for those English texts, and the app must look unchanged in English.

## What to translate

Everything a learner can read or hear from a screen reader in your files: JSX text, `aria-label`, `title`,
`placeholder`, `alt`, button and tab labels, table headers, option labels, badges, empty/error/loading states,
toast messages, confirm dialogs, validation messages, tooltips, and labels kept in constant arrays/objects.

Do **not** translate: code and code samples, programming-language names (Python, Java, SQL), product and brand
names ("Be A Programmer", GitHub, Ollama), ids, CSS classes, route paths, `data-testid`, console logs, values sent
to the server, and anything that comes from the server (it is already in the right language).

Sentences built from pieces: make ONE key with placeholders instead of gluing translated fragments, because word
order differs in Bangla. `{done} of {total} lessons` → `"{total} টি লেসনের মধ্যে {done} টি"`. Where JSX puts an
element inside a sentence (a bold number, a link), split into the fewest keys that keep each part a meaningful
phrase. Plurals: keep the English logic with two keys (`...One` / `...Other`); Bangla usually needs the same text
for both - still define both keys.

Numbers and dates: leave the existing formatting code alone (Latin digits).

## Bangla style

Standard written Bangla (প্রমিত চলিত), polite **আপনি**, short and natural like a well-localised app (think bKash or
Google apps in Bangla) - not word-for-word. Technical words developers say in English stay as common
transliterations or English: ড্যাশবোর্ড, লেসন, চ্যালেঞ্জ, প্রজেক্ট, কোড, রান, টেস্ট, বাগ, ডিবাগ, কুইজ, ইন্টারভিউ, মেন্টর,
রোডম্যাপ, প্লেগ্রাউন্ড, পোর্টফোলিও, সেটিংস; XP, streak → স্ট্রিক, level → লেভেল. Use the same Bangla word for the same
thing everywhere (look at the existing `nav.*` and `common.*` texts in `i18n.ts` and reuse their vocabulary).
End sentences with `।`; button labels have no full stop.

## Rules for working in parallel

Seven people work on seven areas at the same time.

* Edit only: your area dictionary file, and the page/component files listed for your area in your assignment.
* Do not change what a file exports in a way that breaks other files (other areas import some of your constants
  and components). If a shared constant has a `label`, keep it and add a key next to it, or add a new helper.
* If a text you need lives in a file of another area, leave it and mention it in your final message.
* No new dependencies, no refactoring, no visual or behaviour changes - only texts.
* Do not use git. Do not run `npm install`, the dev server, Maven, or Playwright.

## Checking your work (mandatory)

From `F:\be-a-programmer\frontend` (PowerShell):

```powershell
npx tsc --noEmit -p tsconfig.app.json          # errors in YOUR files must be 0 (others may be mid-edit; ignore theirs)
npx vitest run <the test files of your area>   # all must pass; never change a test's expected English text
```

Then search your files once more for leftover English literals (for example
`Select-String -Path <file> -Pattern '>[^<>{}]*[A-Za-z]{3,}[^<>{}]*<|aria-label="|placeholder="|title="'`) and
handle what is left. Every key you add to `en` needs a `bn` text - `src/lib/i18n.test.ts` fails otherwise (run it
at the end: `npx vitest run src/lib/i18n.test.ts`; failures listing keys of OTHER areas are not yours).
