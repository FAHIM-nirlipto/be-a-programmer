# Contributing

Thank you for helping people become developers. Contributions of all sizes are welcome: a typo fix, a better
analogy, a new challenge, a whole module, a runner for a new language.

## Contributing content (no Java/React knowledge needed)

1. Read [CURRICULUM_ARCHITECTURE.md](CURRICULUM_ARCHITECTURE.md) (formats) and
   [CONTENT_AUTHORING_BRIEF.md](CONTENT_AUTHORING_BRIEF.md) (quality rules).
2. Find a **Planned** module in [CURRICULUM_COVERAGE.md](CURRICULUM_COVERAGE.md) or in the app's Roadmaps.
3. Write the lesson in `curriculum/<track>/lessons/<module-id>/<lesson-id>.md`, with all eight sections, a quiz and
   an exercise or challenge.
4. Validate: `python scripts/validate_curriculum.py --run --only curriculum/<track>/` (0 errors required).
5. Regenerate the docs: `python scripts/generate_docs.py`.
6. Open a pull request. Describe who the lesson is for and how you checked it.

Rules:

- Original writing only. Never paste from books, paid courses or official docs.
- Every code example must run (or be marked `norun`).
- Explain simply first, then professionally.
- Honest scope: an unfinished module stays *Planned*, never padded with filler.

Bangla translations are very welcome: add `<lesson-id>.bn.md` next to the English file.

## Contributing code

- Backend: Java 21 / Spring Boot 3.5 in `backend/`. Keep the package-per-feature layout. Learner code must never
  run inside the API process. Add tests (`mvn test` must pass).
- Frontend: React + TypeScript in `frontend/`. Follow [FRONTEND_BRIEF.md](FRONTEND_BRIEF.md). `npx tsc -b` and
  `npm test` must pass.
- Security-relevant changes (execution, auth, mentor prompts) need a note in
  [CODE_EXECUTION_SECURITY.md](CODE_EXECUTION_SECURITY.md).

## Commit messages

Use the style taught in the Git lessons: an imperative subject of 72 characters or fewer, then a blank line, then
the *why*:

```text
Add Python generators debugging mission

Learners kept assuming generators can be iterated twice. The mission
reproduces the "second total is 0" bug and walks through the fix.
```

## Code of conduct

Be kind. Beginners ask "obvious" questions: answer the question you would have wanted answered when you started.
