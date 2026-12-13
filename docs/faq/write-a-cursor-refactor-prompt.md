# How do I write a Cursor prompt to refactor code?

A refactor prompt needs a measurable goal, the exact files and a test that proves nothing broke. "Clean this up" gives Cursor nothing to aim at.

```text
Refactor @src/billing/invoice.ts so tax calculation lives in one function, calculateTax(lines, region).
Files in scope: @src/billing/invoice.ts and @src/billing/invoice.test.ts. Do not change exported types.
Output: the edits, then a two-sentence summary.
Done when: `npm test -- invoice` passes and no other function computes tax.
```

Tips:

- Use `@` file references so the files are attached.
- Name what must stay the same: exported types, behaviour, other files.
- For multi-file changes, ask for a short plan first.

See [`profiles/cursor.md`](../../skills/prompt-writer/profiles/cursor.md).
