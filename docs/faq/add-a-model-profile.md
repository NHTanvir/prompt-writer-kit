# How do I add a new model profile?

Add one file to `skills/prompt-writer/profiles/`, named after the target:

```markdown
---
target: mytool
aliases: [my-tool, mytool-agent]
source: https://docs.example.com/prompting
checked: 2026-12-13
---

Structure: goal · context · constraints · done when.

Do:

- One line per habit the official docs recommend.

Avoid:

- One line per habit the docs warn against.
```

Rules, checked by `npx prompt-writer-kit check-profiles` and by CI:

- `target`, `source` and `checked` are required. `source` must be an official https docs page.
- `checked` is the date you last read that page (YYYY-MM-DD). Profiles older than 180 days get a warning.
- The body must stay under 300 tokens (about 1,200 characters).
- The file name must be `<target>.md`.

No change to `SKILL.md` is needed: the skill loads whichever profile matches the target name or an alias.
