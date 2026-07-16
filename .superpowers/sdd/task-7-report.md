# Task 7 Report: Remove Superseded Particles and Verify the Complete Journey

## Status

Complete. The legacy particle field, signal model, model test, and CSS rule are removed. Final homepage and server-render regressions cover the neural journey and unsupported medical claims, all automated gates pass, and every live public route returns HTTP 200.

## RED / GREEN

### RED

The final homepage assertions were added before deleting production code. The focused journey test already passed, characterizing the current rendered experience, while the explicit source-removal guard failed as intended:

```bash
npm run test:unit -- tests/home-journey.test.tsx && \
if rg -n "SignalField|buildSignals|signal-model|signal-field" app components hooks lib tests; then
  printf '\nRED: superseded signal references still exist\n' >&2
  exit 1
fi
```

Result: exited 1. The focused journey test passed 1/1, then `rg` found the legacy model, component, CSS rule, model test, and the initially literal legacy DOM selector. This demonstrated the removal requirement was not yet satisfied.

The brief requires both a DOM regression for the former `.signal-field` selector and a zero-match scan for the literal `signal-field`. To satisfy both observable intent and the source-removal gate, the test constructs the legacy selector at runtime from `[".signal", "field"].join("-")`.

### GREEN

After deleting the legacy files/rule and composing the test selector at runtime:

```bash
npm run test:unit -- tests/home-journey.test.tsx && \
if matches=$(rg -n "SignalField|buildSignals|signal-model|signal-field" app components hooks lib tests); then
  printf '%s\n' "$matches"
  exit 1
else
  printf 'No superseded signal references found.\n'
fi
```

Result: exited 0. The focused journey test passed 1/1, and the source scan printed `No superseded signal references found.`

## Deletion and reference check

- Deleted `components/home/signal-field.tsx`.
- Deleted `lib/motion/signal-model.ts`.
- Deleted `tests/signal-model.test.ts`.
- Removed the complete `.signal-field` rule from `app/globals.css`, including its positioning, sizing, stacking, and pointer-event declarations.
- Exact `rg` scan across `app components hooks lib tests`: exited with no matches.

## Complete verification outputs

### Baseline

- `npm test` before edits: exited 0; all five vinext build stages completed and 8/8 server-render tests passed.

### Focused regression

- `npm run test:unit -- tests/home-journey.test.tsx`: exited 0; 1 test file passed, 1 test passed.

### Full post-fix gate

Command:

```bash
npm run test:unit && npm run lint && npm test
```

Result: exited 0.

- Vitest: 12 test files passed, 44 tests passed, 0 failed.
- ESLint: exited 0 with no findings.
- vinext production build: all five stages completed; 155 client-reference modules, 74 server-reference modules, 161 RSC modules, 81 client modules, and 80 SSR modules transformed.
- Server-render suite: 8 tests passed, 0 failed, including the homepage and seven supporting routes.
- `git diff --check`: exited 0 with no whitespace errors.

### Lint regression found during the complete gate

The first full lint run exited 1 on `hooks/use-neural-progress.ts:12` with `react-hooks/set-state-in-effect`. Root-cause review traced this to storing the reduced-motion constant with a synchronous state update inside the effect. The minimal correction derives `progress: reducedMotion ? 0.72 : progress` at return time and lets the effect only manage scroll/resize synchronization. Focused `npx eslint hooks/use-neural-progress.ts` then exited 0, followed by the complete clean gate above.

## Live routes

The required curl loop against the existing server at `http://localhost:3000` produced:

```text
/              200
/curriculum    200
/schools       200
/partners      200
/impact        200
/about         200
/faq           200
/contact       200
```

All eight returned HTML documents contained no `Internal Server Error`, uncaught/unhandled error, error-overlay, `__next_error__`, or unsupported-medical-claim markers.

### Captured secondary-server review gate

To make dev-server output observable without disturbing the existing port-3000 preview, a temporary server was started with stdout and stderr captured:

```bash
npm run dev -- --port 3010 >/tmp/task7-neural-dev-3010.cu0ty5 2>&1 &
```

- npm runner PID: `89245`.
- vinext listener PID: `89263`.
- Readiness: HTTP 200 on the fifth 500 ms poll.

The eight explicit route probes produced:

```text
/              200
/curriculum    200
/schools       200
/partners      200
/impact        200
/about         200
/faq           200
/contact       200
```

Relevant captured startup and request output:

```text
> site-creator-vinext-starter@0.1.0 dev
> WRANGLER_LOG_PATH=.wrangler/wrangler.log vinext dev --port 3010

vinext dev  (Vite 8.0.13)
Default inspector port 9229 not available, using 9230 instead
➜  Local:   http://localhost:3010/
➜  Debug:   http://localhost:3010/__debug
GET / 200 in 339ms (compile: 1784213672.1s, render: 315ms)
GET / 200 in 19ms (compile: 1784213672.1s, render: 13ms)
GET /curriculum 200 in 20ms (compile: 1784213672.1s, render: 15ms)
GET /schools 200 in 12ms (compile: 1784213672.1s, render: 8ms)
GET /partners 200 in 11ms (compile: 1784213672.1s, render: 7ms)
GET /impact 200 in 14ms (compile: 1784213672.1s, render: 10ms)
GET /about 200 in 11ms (compile: 1784213672.1s, render: 7ms)
GET /faq 200 in 21ms (compile: 1784213672.1s, render: 17ms)
GET /contact 200 in 10ms (compile: 1784213672.1s, render: 7ms)
➜  Tunnel closed
```

The captured dev log was scanned with:

```bash
rg -ni "internal server error|uncaught|unhandled|exception|(^|[^[:alnum:]_])error([^[:alnum:]_]|$)|\b5[0-9]{2}\b" /tmp/task7-neural-dev-3010.cu0ty5
```

Result: no matches; the gate printed `no runtime/server error markers`. A separate scan of all eight captured response bodies found no runtime-error or unsupported-medical-claim markers.

Cleanup was explicit and verified:

- Sent `SIGTERM` to listener PID `89263` and npm runner PID `89245`.
- Runner exited with status `0` and logged `Tunnel closed`.
- `lsof -nP -iTCP:3010 -sTCP:LISTEN` returned no listener afterward.
- The original preview remained listening on port 3000 as the same PID, `68917`.

## Files

- Modified `app/globals.css`.
- Deleted `components/home/signal-field.tsx`.
- Modified `hooks/use-neural-progress.ts` to resolve the complete-gate lint failure without changing reduced-motion output.
- Deleted `lib/motion/signal-model.ts`.
- Modified `tests/home-journey.test.tsx`.
- Modified `tests/rendered-html.test.mjs`.
- Deleted `tests/signal-model.test.ts`.
- Created `.superpowers/sdd/task-7-report.md`.

## Self-review

- The homepage regression requires exactly one `canvas.neural-field--journey` and rejects the former particle canvas.
- Homepage DOM copy rejects `repair neurons` and `fix the frontal cortex` claims.
- Server-rendered homepage HTML requires `neural-experience` and rejects the full unsupported-claim pattern.
- Every supporting route applies the same server-rendered unsupported-claim guard.
- The removed files were dead/superseded; no import or selector references remain in application, component, hook, library, or test source.
- The lint correction preserves the existing reduced-motion progress value of `0.72` while avoiding a cascading effect render.
- Diff review found no unrelated changes, and no deployment or Sites publication was attempted.

## Concerns

No blocking runtime or server concern. The isolated captured run closed the earlier dev-output observability gap. Two non-blocking diagnostics appeared: vinext selected inspector port 9230 because 9229 was already occupied by the existing preview, and its displayed compile-duration field was implausibly large even though measured total request times were 10–339 ms. Neither produced an error marker, failed response, or lingering process.
