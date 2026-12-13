export function extractJson(output) {
  const fenced = output.match(/```(?:json)?\s*\n([\s\S]*?)```/);
  const text = (fenced ? fenced[1] : output).trim();
  try {
    return JSON.parse(text);
  } catch {
    const m = text.match(/[[{][\s\S]*[\]}]/);
    if (!m) return undefined;
    try {
      return JSON.parse(m[0]);
    } catch {
      return undefined;
    }
  }
}

export function scoreOutput(check, output) {
  const text = String(output ?? '');
  switch (check.type) {
    case 'json-keys': {
      const value = extractJson(text);
      const items = Array.isArray(value) ? value : value ? [value] : [];
      if (check.count !== undefined && items.length !== check.count) return false;
      return items.length > 0 && items.every((o) => o && typeof o === 'object' && check.keys.every((k) => k in o));
    }
    case 'regex':
      return new RegExp(check.pattern, check.flags || '').test(text);
    case 'not-regex':
      return !new RegExp(check.pattern, check.flags || '').test(text);
    case 'max-words':
      return text.trim().split(/\s+/).filter(Boolean).length <= check.max;
    case 'all':
      return check.checks.every((c) => scoreOutput(c, text));
    default:
      throw new Error(`unknown check type: ${check.type}`);
  }
}

export function summarize(results) {
  const out = {};
  for (const variant of ['raw', 'rewritten']) {
    const rows = results.filter((r) => r.variant === variant);
    const passed = rows.filter((r) => r.pass).length;
    out[variant] = { passed, total: rows.length, rate: rows.length ? Math.round((passed / rows.length) * 1000) / 10 : 0 };
  }
  out.delta = Math.round((out.rewritten.rate - out.raw.rate) * 10) / 10;
  return out;
}
