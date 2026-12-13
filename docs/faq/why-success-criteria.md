# Why does my prompt need success criteria?

Without a success test, the model has to guess when it is finished and what "right" means. It often stops early, adds things you did not want, or picks a format you then have to fix.

A "Done when" line fixes that. It should be something a person (or a test) can check:

- "Done when: `npm test` passes and the new endpoint returns 201."
- "Done when: the JSON parses and has one object per invoice."
- "Done when: the summary is under 80 words and names the root cause."

`prompt-writer-kit lint` flags prompts with no success criteria as `missing-success-criteria`. Image and video prompts do not need one; pass `--no-criteria` for those.
