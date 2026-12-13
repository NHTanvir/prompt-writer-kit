---
target: sdxl
aliases: [stable-diffusion, stable-diffusion-xl, sd-xl]
source: https://huggingface.co/docs/diffusers/using-diffusers/sdxl
checked: 2026-12-13
---

Structure: positive prompt (subject, setting, style, light, camera) · negative prompt · settings.

Do:

- Write the positive prompt as comma-separated descriptive phrases, most important first.
- Give a separate negative prompt for things to exclude (for example "blurry, extra fingers, watermark, text").
- Use the native 1024x1024 resolution or a nearby aspect ratio.
- Mention guidance scale and steps only if the user controls them.

Avoid:

- Full sentences of instructions; the model reads descriptions, not requests.
- Conflicting styles in one prompt.
- Success criteria and output-format talk.
