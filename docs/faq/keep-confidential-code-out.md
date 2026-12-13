# How do I keep confidential code out of prompts for other AI tools?

When the skill writes a prompt for a third-party tool, it follows a fixed rule:

- Secrets, keys, tokens, passwords and personal data are never copied. They become placeholders such as `<API_KEY>` or `<customer email>`.
- Private code and internal names are paraphrased to the minimum the target needs, for example "a Node service that retries failed webhook calls", unless you say the full text may be shared.
- The reply says in one line what was left out.

You can still paste the real values yourself after you copy the prompt. The rule is in the "Confidential input" section of [`SKILL.md`](../../skills/prompt-writer/SKILL.md).
