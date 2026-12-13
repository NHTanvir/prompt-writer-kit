Refactor `src/auth/session.ts` so `createSession` and `refreshSession` share one token-signing helper.

Files in scope: `src/auth/session.ts`, `src/auth/session.test.ts`. Do not change the exported types in `src/auth/types.ts`.

Output: the edited files as a diff, then a two-sentence summary of the change.

Done when: `npm test -- session` passes and both functions call the same helper.
