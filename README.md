# ResuQuest

A facilitator-led team quiz game for learning practical resume-building skills. Teams take turns
answering recruiter-focused questions on one shared screen, earn points for correct answers, and
unlock resume components that assemble into a draft resume as the game progresses.

No backend, accounts, or API keys are required. Game state and any custom question bank are stored
only in the browser (`localStorage`).

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Facilitator guide

- **Setup:** Choose 2–5 teams, name them (or randomize), set the per-question timer and questions
  per team, then start the game.
- **Turns:** Play passes to the next team after every answer. The timer starts when the turn
  overlay is dismissed. Players can answer with the mouse/touch or the `1`–`4` / `A`–`D` keys;
  `Enter` continues after feedback, and `Space`/`Enter` dismisses the turn overlay.
- **Resume draft:** The scoreboard chips open each team's live resume draft (built from correct
  answers). It can be copied as Markdown, exported as a `.md` file, or printed/saved as PDF.
- **Results:** Final rankings combine score, accuracy tiers (S–D), and unlocked components.
  Export the standings as CSV, review the full question-and-answer key, or start a new tournament.
- **Interrupted sessions:** An unfinished game is offered for resume on the setup screen;
  discarding clears it.

### Custom question bank

The bundled bank (90 questions in `src/data/questions.json`) can be replaced without code:

1. On the setup screen, choose **Export JSON** and save the file.
2. Edit the questions in any text editor.
3. Choose **Import JSON** and select the file. Validation errors are shown inline; a valid bank
   replaces the bundled one for the next game and is remembered in this browser.
4. **Restore bundled bank** reverts to the shipped questions.

Each question must be an object with a unique positive whole-number `id`, non-empty `question` and
`explanation` strings, one of the categories `Action Verbs`, `Metrics & STAR`, `Formatting & ATS`,
`Tailoring`, `Structure & Summary`, `Mistakes to Avoid`, exactly 4 non-empty `options`, a
`correctAnswer` between 0 and 3, and a `resumeImpact` object (`unlockedTitle`,
`unlockedDescription`, positive `points`, and a `category` of `summary`, `experience`, `skills`,
`metrics`, or `formatting`).

## Develop

| Command                | Purpose                                |
| ---------------------- | -------------------------------------- |
| `npm run dev`          | Start the Vite dev server on port 3000 |
| `npm run build`        | Production build into `dist/`          |
| `npm run preview`      | Preview the production build           |
| `npm run lint`         | Strict TypeScript check plus ESLint    |
| `npm run typecheck`    | TypeScript only                        |
| `npm run format`       | Format sources with Prettier           |
| `npm run format:check` | Verify formatting without changes      |
| `npm test`             | Run the Vitest unit suite              |

Stack: React 19, Vite 6, Tailwind CSS 4, Motion, Lucide icons, Vitest.
