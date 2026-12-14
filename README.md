# BriefReady

BriefReady turns a client’s vague project request into a reviewable build brief. Paste the request and it separates what is explicitly confirmed from what is unclear or missing, keeps the supporting quotes, and produces questions you can send back before estimating the work.

## Why it exists

Short requests often hide the decisions that determine scope, price, and delivery: page count, deadline, budget, features, content ownership, hosting, handover, and support. BriefReady makes those gaps visible before they become rework.

## What it does

- Reviews a request against 13 fixed project decisions.
- Labels each decision **Confirmed**, **Unclear**, or **Missing**.
- Grounds every detected point in an exact quote from the original text.
- Flags vague terms such as “modern”, “quickly”, and “affordable”, with a reason they are not yet buildable requirements.
- Builds an editable draft brief and deliverables checklist from confirmed points only; unresolved fields remain `To be confirmed`.
- Sorts open points into prioritised client questions and a ready-to-copy email.
- Copies or downloads the brief, checklist, and questions as Markdown.
- Saves the current draft in the browser’s `localStorage`; it has no account, database, or cross-device history.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open <http://127.0.0.1:3000>. Choose a sample request or paste your own text, then select **Review request**. The keyboard shortcut is `Ctrl/Cmd + Enter`.

## Checks

```bash
npm test          # Vitest unit tests
npm run typecheck # TypeScript validation
npm run build     # Next.js production build
```

In restricted environments where Turbopack cannot spawn its CSS worker, use:

```bash
npm run build -- --webpack
```

## How the analysis works

The analysis is deterministic and runs on the server. `lib/analyze.ts` cleans and segments the request, matches it against the decision definitions in `lib/decisions.ts`, finds vague terms from `lib/vague.ts`, verifies each quote against the original string, and then builds the brief and questions through templates in `lib/brief.ts`. The API response is validated with Zod before it reaches the browser.

There is no AI model or third-party analysis service in this version. The same input produces the same result, which makes the rules easy to inspect and test.

## API

`POST /api/analyze`

```json
{ "text": "We need a 5-page site ready by June..." }
```

The request must contain between 20 and 20,000 non-whitespace characters. A successful response contains the original text, word/sentence counts, 13 decision results, the draft brief, deliverables, questions, and vague-term flags. Invalid input returns a JSON `{ "error": "..." }` response.

## Privacy and limitations

- The pasted request is sent to this app’s own `/api/analyze` route and is not sent to an external AI provider.
- The browser saves the current session locally. Clear site data to remove it.
- Do not paste passwords, API keys, or other secrets.
- This is a drafting aid, not a price, feasibility, legal, or acceptance decision. A person should review the output before sending it to a client.
- The rules recognise common wording but cannot understand every domain or infer decisions that the request does not state.

## Deploy

BriefReady is a standard Next.js app and needs a Node-capable host. Vercel is the simplest option:

```bash
npx vercel
npx vercel --prod
```

No environment variables are required. For another host, use `npm run build` and `npm run start`; the app listens on port 3000.

## Project layout

```text
app/page.tsx             Browser session and main screen
app/api/analyze/route.ts Validation and analysis endpoint
components/              Request form, review tabs, editor, and export UI
lib/decisions.ts         The 13 decision definitions and questions
lib/analyze.ts           Deterministic matching and quote verification
lib/brief.ts             Brief, checklist, and email templates
lib/vague.ts             Vague-term rules and explanations
lib/types.ts             Zod response schemas and TypeScript types
```
