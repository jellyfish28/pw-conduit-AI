---
name: pw-run-ui
description: Run Playwright tests in UI mode (graphical interface, the default), headless, headed or debug mode, with or without trace, by tag, by test name, by spec file, or all of them. Use when the user asks to run, open, watch or debug tests, or asks for the command to do it, e.g. "run 'Home page loads' in UI mode", "run smoke headed with trace" or "debug create-article.spec.ts".
argument-hint: "[test name | @tag | spec name | all] [gui | headless | headed | debug] [trace | no-trace]"
---

# Run Playwright tests

Argument: `$ARGUMENTS`

## 1. Decide what to run

First take the trace option and the run mode off the end of the argument, in either order.

Trace option:

- `trace` → add `--trace on`
- `no-trace` → add `--trace off`
- neither → add nothing, and the config applies (`on-first-retry`, so no trace locally, where retries are 0)

Run mode:

- `headless` → headless
- `headed` → headed
- `debug` → debug
- `gui`, `ui`, or none of these → UI mode (GUI)

If the user only asks which command to use, give it from [Command reference](#command-reference) and don't run anything.

The rest of the argument says which tests to run. If it is given, don't ask:

- `all` → all tests
- starts with `@` → by tag
- ends with `.ts` or `.spec`, or matches a spec file name in `tests/` (e.g. `smoke`) → by spec name
- anything else → by test name

If nothing is left, ask with the `AskUserQuestion` tool:

- Question: "Which tests do you want to run?"
- Header: "Tests"
- Options:
  - **By tag**: tests marked with a tag such as `@smoke`
  - **By test name**: a full test title or a keyword from it
  - **By spec name**: all tests in one spec file, such as `smoke.spec.ts`
  - **Run all tests**: every `guest` and `user` test

Then, for a tag, a name or a spec, get the value:

- **Tag:** find the tags that exist by searching `tests/` for `@` inside test titles and `tag:` options. Offer them with `AskUserQuestion`. If there is only one, offer it and "Another tag". If there are none, say that no tests are tagged yet, show how to add one (`test("...", { tag: "@smoke" }, async ...)`), and stop. Don't edit tests unless asked.
- **Name:** ask the user to type it. If you offer options, use real titles from `npx playwright test --list`.
- **Spec:** find the files with `tests/**/*.spec.ts` and offer them with `AskUserQuestion`. The user can type another one.

## 2. Find the tests

| Mode    | Filter                                                                    |
| ------- | ------------------------------------------------------------------------- |
| By tag  | `-g "@smoke(?![\w-])"`, so `@smoke` doesn't also match `@smoke-slow`      |
| By name | `-g "<name>"`, with regex characters escaped (`( ) [ ] . * + ? ^ $ \| \`) |
| By spec | `"/<file>\.spec\.ts"`, so `article` doesn't also match `create-article`   |
| All     | no `-g`                                                                   |

For a tag, a name or a spec, list the matches:

```bash
npx playwright test --list <filter>
```

- No match: say so and list what is available.
- Name matches several different titles: show them and ask which one, or all of them. Data-driven variants of one test count as one test.
- Spec name matches no file exactly: show the files that contain it and ask which one.
- Tag matches several tests: that is expected, run them all.

Note which projects the matches are in, shown in `[brackets]`. For **all**, the projects are `guest` and `user`.

## 3. Prepare signed-in tests

Only in UI and debug modes, and only if the `user` project is included. UI mode can skip the setup tests, and debug mode would pause inside them, so run them first to create the login state and the test article:

```bash
npx playwright test --project=article-setup
```

This also runs `auth-setup`. If it fails, report the error and stop.

## 4. Run

Add the trace option, if there is one, to the command for the mode.

### UI mode (GUI)

Run this with `run_in_background: true`, because the command stays running until the UI window is closed:

```bash
npx playwright test --ui --project=<project> <filter>
```

Repeat `--project` for each project, for example `--project=guest --project=user`. Without it, UI mode may have a different project selected and show no tests.

Tell the user that the window is open and that they press ▶ to run the tests. UI mode does not start them by itself.

### Headless

No window opens, and the setup projects run automatically. Run this in the foreground:

```bash
npx playwright test --reporter=list,html --project=<project> <filter>
```

Repeat `--project` as above. Report how many tests passed, failed, were flaky or skipped. For each failure, give the test title and the error. Don't fix failing tests unless asked.

With `--trace on`, tell the user that `npx playwright show-report` opens the report with the traces.

### Headed

The browser window is visible while the tests run. Run this in the foreground, and report the results as for headless:

```bash
npx playwright test --headed --workers=1 --reporter=list,html --project=<project> <filter>
```

### Debug

Opens the browser and the Playwright Inspector, paused before the first action. Run this with `run_in_background: true`. `--no-deps` keeps the Inspector out of the setup tests from step 3. Keep `--debug` last, or a filter after it is read as its value:

```bash
npx playwright test --no-deps --project=<project> <filter> --debug
```

Tell the user to press ▶ (resume) or "step over" in the Inspector. To step through a test from the terminal instead, use the `pw-debug-live` skill.

## Command reference

Run these from the repository root. The examples use the `guest` smoke spec. For signed-in tests use `--project=user` and a spec in `tests/user/`.

### Choose which tests

| What               | Command                                           |
| ------------------ | ------------------------------------------------- |
| All tests          | `npx playwright test`                             |
| Guest tests only   | `npx playwright test --project=guest`             |
| Signed-in tests    | `npx playwright test --project=user`              |
| One spec file      | `npx playwright test smoke.spec.ts`               |
| One test by line   | `npx playwright test tests/guest/smoke.spec.ts:8` |
| One test by name   | `npx playwright test -g "Home page loads"`        |
| By tag             | `npx playwright test -g "@smoke"`                 |
| Only last failures | `npx playwright test --last-failed`               |
| Changed files only | `npx playwright test --only-changed`              |
| List, don't run    | `npx playwright test --list`                      |

No test has a tag yet, so `-g "@smoke"` finds nothing until you add one.

### Run modes, with and without trace

| Mode     | Without trace                                            | With trace                                              |
| -------- | -------------------------------------------------------- | ------------------------------------------------------- |
| Headless | `npx playwright test smoke.spec.ts --trace off`          | `npx playwright test smoke.spec.ts --trace on`          |
| Headed   | `npx playwright test smoke.spec.ts --headed --trace off` | `npx playwright test smoke.spec.ts --headed --trace on` |
| UI mode  | `npx playwright test smoke.spec.ts --ui`                 | `npx playwright test smoke.spec.ts --ui --trace on`     |
| Debug    | `npx playwright test smoke.spec.ts --trace off --debug`  | `npx playwright test smoke.spec.ts --trace on --debug`  |

UI mode shows its own trace timeline for every run, with or without `--trace on`.

To keep a trace only when a test fails, use `--trace retain-on-failure`.

### Debug

| What                             | Command                                                                       |
| -------------------------------- | ----------------------------------------------------------------------------- |
| All guest tests, one by one      | `npx playwright test --project=guest --debug`                                 |
| One spec file                    | `npx playwright test smoke.spec.ts --debug`                                   |
| From one test (line number)      | `npx playwright test tests/guest/smoke.spec.ts:8 --debug`                     |
| One test by name                 | `npx playwright test -g "Home page loads" --debug`                            |
| Signed-in test, step 1: setup    | `npx playwright test --project=article-setup`                                 |
| Signed-in test, step 2: debug    | `npx playwright test create-article.spec.ts --project=user --no-deps --debug` |
| Terminal debugger (no Inspector) | `npx playwright test smoke.spec.ts --debug=cli`                               |

To pause at an exact place, add `await page.pause();` to the test and run it with `--headed`. Remove it before you commit.

### Reports and traces

| What                 | Command                                                     |
| -------------------- | ----------------------------------------------------------- |
| Open the HTML report | `npx playwright show-report`                                |
| Open one trace file  | `npx playwright show-trace test-results/<folder>/trace.zip` |

### Useful extras

| What                                | Command                                             |
| ----------------------------------- | --------------------------------------------------- |
| One test at a time                  | `npx playwright test --workers=1`                   |
| Repeat to find a flaky test         | `npx playwright test smoke.spec.ts --repeat-each=5` |
| Stop at the first failure           | `npx playwright test -x`                            |
| Another environment (`.env.test.*`) | `TEST_ENV=<name> npx playwright test`               |
| npm shortcuts                       | `npm run test:e2e` and `npm run test:e2e:ui`        |
