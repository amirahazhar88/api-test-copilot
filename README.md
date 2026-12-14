# API Test Copilot

A small side project to see how much AI can help with API testing without trusting it blindly. Gemini suggests test cases, I go through them and approve the ones that make sense, and then normal code runs them and checks the results.

I ran it against the Restful-Booker demo API and it found a few real issues: some missing fields cause a 500 error, and bad values like a negative price get saved anyway.

A small QA agent that helps you test APIs, tried here against the [Restful-Booker](https://restful-booker.herokuapp.com) demo API. Gemini proposes test cases, a human approves them, and plain code runs them and decides pass or fail.

## Why this exists

Writing API test cases by hand is slow, and it is easy to forget edge cases such as missing fields, wrong types, negative numbers or reversed dates. Two common shortcuts both have a problem:

- **Ask an AI to test the API and trust its summary.** The AI may invent data, misjudge a result or miss a bug, and the run cannot be repeated.
- **Write every test by hand.** This is reliable, but it takes time and only covers the cases you thought of.

This project splits the work by what each side does best:

| Step | Who | Why |
|---|---|---|
| Think of cases, including edge cases | Gemini | Good at brainstorming |
| Approve the cases and their expected results | Human | Knows the real requirement |
| Run the cases and decide pass or fail | Code | Exact and repeatable |
| Explain failures | Gemini or human | Needs judgement |

The result is faster test design without handing the verdict to the AI.

## When to use it

- **Exploring a new or poorly documented API.** Let Gemini suggest negative cases you might not think of, then keep the good ones.
- **Building a regression set.** Save approved cases in `core/testCases.ts` and re-run them with `npm run test:cases` after every change.
- **Learning how an AI agent works.** The project is small enough to read in one sitting: a tool-calling loop, tool definitions, and a human approval step.
- **Smoke-checking validation.** The report shows quickly whether the API rejects bad input or accepts it.

## When not to use it

- Production or load testing. This is a prototype, and the demo API is shared and resets.
- Any case where the expected result is unknown. Decide the requirement first, because Gemini's expected status codes are guesses.
- APIs that need real credentials or hold real data. Prompts and test data are sent to Google's Gemini API, and free-tier data may be used by Google to improve its products.

## How it works

```
Gemini (thinks)  <-- openai package -->  your code  --fetch-->  Restful-Booker
```

- **Gemini** drafts test cases and can request tool calls. It never calls the API itself.
- **The code** makes the real HTTP requests and compares the actual status code with the expected one.
- **A human** approves the drafted cases before anything runs.

The `openai` npm package is used only as a client. It talks to Gemini through Google's OpenAI-compatible endpoint. No OpenAI account is needed.

## Setup

Requirements: Node.js 20 or later, and a free Gemini API key from [Google AI Studio](https://aistudio.google.com).

```bash
npm install
```

Create a `.env` file in the project root:

```
GEMINI_API_KEY=your-key-here
BASE_URL=https://restful-booker.herokuapp.com
```

`.env` is git-ignored. Never commit your key.

## Commands

| Command | What it does |
|---|---|
| `npm start -- "your prompt"` | Agent loop. Gemini calls the API tools (`get_bookings`, `create_booking`) to carry out your prompt. With no prompt it lists all bookings. |
| `npm run qa` | Gemini drafts test cases, you review them and answer `y` or `n`, then they run and `report.md` is written. |
| `npm run test:cases` | Runs the saved cases in `core/testCases.ts`. No AI, so results are repeatable. |

Example of an agent run:

```bash
npm start -- "Create a booking: firstname Ali, lastname Khan, totalprice 150, depositpaid true, checkin 2026-12-10, checkout 2026-12-14. Then list all bookings."
```

Give exact values in the prompt. The system prompt tells Gemini not to invent test data and to ask when a required value is missing.

## Project structure

```
core/
  agent.ts         Agent loop: ask Gemini, run the tools it requests, repeat
  tools.ts         API calls, plus the tool descriptions Gemini reads
  testCases.ts     validBooking and the saved test cases
  runTests.ts      Runs cases, compares status codes, writes report.md
  draftCases.ts    Asks Gemini to draft test cases as JSON
  main.ts          Draft, human approval (y/n), run, report
  tryDrafts.ts     Scratch file for trying the drafting step alone
```

## Reading the report

`report.md` lists each case with the expected and actual status code. Failed cases also show the request that was sent.

The expected status codes are assumptions (for example, 400 for invalid input). Restful-Booker is a practice API and does not document its validation rules. Confirm expectations against a real requirement before calling a failure a defect.

## Findings so far

Runs on 2026-12-08 against the public demo API:

| Case | Expected | Got |
|---|---|---|
| Missing check-in date | 400 | 500 |
| Missing first name | 400 | 500 |
| Check-out before check-in | 400 | 200 |
| Total price as text | 400 | 200 |
| Total price negative | 400 | 200 |

Missing fields make the server fail with a 500. Invalid values are accepted and stored.

## Limitations

- Only two tools exist: list bookings and create a booking. No get-one, update, delete or auth tools yet.
- Drafted test cases vary from run to run, and Gemini's expected status codes are guesses. Review them before approving.
- `npm run qa` and `npm run test:cases` both write to `report.md`, so the latest run overwrites the earlier one.
- The demo server is shared and resets periodically. Booking IDs and results can change.

## Ideas for next steps

- Add `get_booking`, `update_booking`, `delete_booking` and an auth tool.
- Include the response body in the report.
- Write separate report files per run type.
