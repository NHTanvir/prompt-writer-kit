# How do I write a good prompt for Claude Code?

Claude Code reads your repository itself, so the prompt should point it at the right place and tell it how to check its work.

Use this shape:

1. **Goal** in one sentence: what should be true after the change.
2. **Scope**: the files, functions or folders involved, by path.
3. **Constraints**: what must not change (public API, other modules, formatting).
4. **Verify**: the command to run, such as `npm test -- auth`.
5. **Done when**: a check a person can do.

Example:

```text
Add rate limiting to POST /login in src/routes/auth.ts: at most 5 attempts per IP per minute, then return 429.
Scope: src/routes/auth.ts and a new test in test/auth.test.ts. Do not change other routes.
Run `npm test -- auth` and make sure it passes.
Done when: a test sends 6 requests and the sixth gets 429.
```

For larger work, ask it to read the code and write a plan before editing. The full guidance is in [`profiles/claude-code.md`](../../skills/prompt-writer/profiles/claude-code.md), which links to its source.

Check a prompt with `npx prompt-writer-kit lint prompt.md`.
