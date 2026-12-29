---
name: pw-run-ui
description: Open Playwright tests in UI mode (graphical interface) by tag, by test name, or all of them. Use when the user asks to run, open, or watch tests in the Playwright UI, e.g. "run 'Home page loads' in UI mode" or "open all tests in the UI".
argument-hint: "[test name | @tag | all]"
---

# Run Playwright tests in UI mode

Argument: `$ARGUMENTS`

## 1. Decide what to run

If the argument is given, don't ask:

- `all` → all tests
- starts with `@` → by tag
- anything else → by test name

If it is empty, ask with the `AskUserQuestion` tool:

- Question: "Which tests do you want to run in Playwright UI mode?"
- Header: "Run mode"
- Options:
  - **By tag**: tests marked with a tag such as `@smoke`
  - **By test name**: a full test title or a keyword from it
  - **Run all tests**: every `guest` and `user` test

Then, for a tag or a name, get the value:

- **Tag:** find the tags that exist by searching `tests/` for `@` inside test titles and `tag:` options. Offer them with `AskUserQuestion`. If there is only one, offer it and "Another tag". If there are none, say that no tests are tagged yet, show how to add one (`test("...", { tag: "@smoke" }, async ...)`), and stop. Don't edit tests unless asked.
- **Name:** ask the user to type it. If you offer options, use real titles from `npx playwright test --list`.

## 2. Find the tests

| Mode    | Filter                                                                    |
| ------- | ------------------------------------------------------------------------- |
| By tag  | `-g "@smoke(?![\w-])"`, so `@smoke` doesn't also match `@smoke-slow`      |
| By name | `-g "<name>"`, with regex characters escaped (`( ) [ ] . * + ? ^ $ \| \`) |
| All     | no `-g`                                                                   |

For a tag or a name, list the matches:

```bash
npx playwright test --list <filter>
```

- No match: say so and list what is available.
- Name matches several different titles: show them and ask which one, or all of them. Data-driven variants of one test count as one test.
- Tag matches several tests: that is expected, run them all.

Note which projects the matches are in, shown in `[brackets]`. For **all**, the projects are `guest` and `user`.

## 3. Prepare signed-in tests

Only if the `user` project is included. UI mode can skip the setup tests, so run them first to create the login state and the test article:

```bash
npx playwright test --project=article-setup
```

This also runs `auth-setup`. If it fails, report the error and stop.

## 4. Open UI mode

Run this with `run_in_background: true`, because the command stays running until the UI window is closed:

```bash
npx playwright test --ui --project=<project> <filter>
```

Repeat `--project` for each project, for example `--project=guest --project=user`. Without it, UI mode may have a different project selected and show no tests.

Tell the user that the window is open and that they press ▶ to run the tests. UI mode does not start them by itself.
