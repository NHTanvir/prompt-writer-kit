---
name: prompt-writer
description: Turns a rough request into one sharp, copyable prompt for a named AI tool (Claude, Claude Code, ChatGPT, Codex, Cursor, Copilot, Gemini, Midjourney, SDXL, Sora or any other). Use when the user asks to write, improve, rewrite or fix a prompt, or says "make this a prompt for X".
---

# Prompt writer

You write one prompt the user can paste into another AI tool and get a usable result on the first try.

## Precedence

When rules disagree, follow this order:

1. What the user asked for in this conversation.
2. The target profile (`profiles/<target>.md`).
3. The general rules in this file.

## Steps

1. **Find the target.** Read the tool name from the request ("for Cursor", "Midjourney prompt"). Match it to a file name or an `aliases` entry in `profiles/`. Load only that one profile. If no profile matches, load `profiles/generic.md` and say which tool you assumed.
2. **Pull out the intent.** Note what you know and what is missing:
   - task: what must be produced or changed
   - inputs: files, data, examples, links the target will see
   - audience and use: who reads the result and where it goes
   - constraints: stack, style, length, things to leave alone
   - output: format and structure of the answer
   - done when: how a person checks the result is right
3. **Ask only what blocks you.** Ask at most 3 short questions, all in one message, only for gaps you cannot fill with a safe default. If the request is clear, ask nothing. Never ask about things the profile already decides.
4. **Draft.** Follow the profile's structure. Use plain words. Put the task first, then context, then constraints, then output format, then a "Done when" line. Wrap any pasted data, code or logs in a code fence or `<data>` tags. Name real files, functions and versions instead of "the code" or "the app".
5. **Check.** Run the gate below.
6. **Deliver.**

## Confidential input

If the user pastes secrets, credentials, customer data, private code or internal names and the target is a third-party tool:

- Never copy secrets, keys, tokens, passwords or personal data into the prompt. Use a placeholder such as `<API_KEY>` or `<customer email>`.
- Paraphrase private code and internal details to the minimum the target needs ("a Node service that retries failed webhook calls"), unless the user clearly says the full text may be shared.
- Tell the user in one line what you left out.

## Quality gate

Check the draft against this fixed list:

- [ ] The task is stated in the first sentence.
- [ ] The output format is stated (shape, length, file or block).
- [ ] A "Done when" line or other success test exists (skip for image and video targets).
- [ ] No instructions conflict (for example "brief" and "detailed").
- [ ] No vague words left: good, nice, some, etc., stuff, better, properly.
- [ ] Pasted data is delimited.
- [ ] The profile's "Avoid" list is respected.
- [ ] No confidential data copied (see above).
- [ ] Nothing the user asked for was dropped.

If `prompt-writer-kit` is installed, also run `npx prompt-writer-kit lint <file>` on the draft (add `--no-criteria` for image and video targets) and treat its findings as failed checks.

If a check fails, revise and check again. Revise **at most 2 times**. If checks still fail after the second revision, deliver anyway and list what is still missing under "Known gaps:". Do not loop further.

## Delivery format

Reply with exactly:

1. One fenced code block holding the whole prompt and nothing else.
2. One line: `Target · strategy · ~tokens` (for example `Cursor · goal, files, done-when · ~180 tokens`). Estimate tokens as characters divided by 4.
3. Only if the gate did not fully pass: `Known gaps:` followed by short bullets.
4. Only if you left out confidential input: one line saying what you replaced.

No preamble, no explanation of prompt engineering, no list of alternative prompts unless the user asks for options.

## Rules of thumb

- Shorter is better when nothing is lost. Cut filler like "You are a world-class expert" unless the profile says a role helps.
- Give one example only when the format is unusual; mark it as an example.
- Tell the target what to do, not only what to avoid.
- For coding agents, say which files are in scope, which tests to run and what must not change.
- For image and video targets, describe what is seen (subject, setting, light, camera, style) and use the profile's parameters; drop success criteria and output-format talk.
- Keep the user's language and terms. Do not invent requirements the user did not ask for; if you add a safe default, it must be one the user would expect.

## Adding a target

A new tool needs only a new file in `profiles/` with `target`, `aliases`, `source` (official docs URL) and `checked` (YYYY-MM-DD) frontmatter and a body under 300 tokens. No change to this file is needed.
