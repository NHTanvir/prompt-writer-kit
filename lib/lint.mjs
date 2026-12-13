export const DEFAULT_MAX_TOKENS = 4000;

const VAGUE = ['good', 'nice', 'some', 'etc', 'stuff', 'things', 'better', 'properly', 'appropriate', 'various', 'somehow', 'whatever'];
const VAGUE_RE = new RegExp(`\\b(${VAGUE.join('|')})\\b\\.?`, 'gi');
const FORMAT_RE = /\b(format|output|return|respond|reply with|json|yaml|markdown|table|bullet|list of|numbered|csv|diff|patch|code block|one line|sentence|paragraph|words?\b|aspect ratio|--ar)\b/i;
const CRITERIA_RE =
  /\b(done when|success|succeed|acceptance|criteria|must pass|tests? pass|should pass|verify|verified|checklist|is correct when|good result means|definition of done|expected result|expected output)\b/i;
const CONFLICTS = [
  [/\b(brief|short|concise|terse|one[- ]line|succinct)\b/i, /\b(detailed|thorough|comprehensive|in[- ]depth|exhaustive|elaborate)\b/i, 'length'],
  [/\b(formal|professional tone)\b/i, /\b(casual|informal|chatty|slang)\b/i, 'tone'],
];
const DATA_LINE = [
  /^\s*[{}[\]]/,
  /[;{}]\s*$/,
  /^\s*(at\s+\S+\s*\(|Traceback|File ".*", line \d+)/,
  /^\s*\d{4}-\d\d-\d\d[ T]\d\d:\d\d/,
  /^\s*(def|function|const|let|var|class|import|from|return|public|private|<\?php|SELECT|INSERT|UPDATE)\b/,
  /^[^\s,]+(,[^,\n]*){3,}$/,
  /^\s*"[^"]+"\s*:/,
  /^\s*<\/?[a-z][\w-]*[^>]*>\s*$/i,
];

export function estimateTokens(text) {
  return Math.ceil(text.length / 4);
}

function delimitedMask(lines) {
  const mask = new Array(lines.length).fill(false);
  let fence = null;
  let tag = null;
  let quotes = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (fence) {
      mask[i] = true;
      if (line.startsWith(fence)) fence = null;
      continue;
    }
    if (quotes) {
      mask[i] = true;
      if (line.endsWith('"""')) quotes = false;
      continue;
    }
    if (tag) {
      mask[i] = true;
      if (line.includes(`</${tag}>`)) tag = null;
      continue;
    }
    const f = line.match(/^(`{3,}|~{3,})/);
    if (f) {
      mask[i] = true;
      fence = f[1];
      continue;
    }
    if (line.startsWith('"""')) {
      mask[i] = true;
      quotes = !(line.length > 3 && line.endsWith('"""'));
      continue;
    }
    const t = line.match(/^<([a-z][\w-]*)(\s[^>]*)?>/i);
    if (t) {
      mask[i] = true;
      if (!line.includes(`</${t[1]}>`)) tag = t[1];
    }
  }
  return mask;
}

export function lint(text, options = {}) {
  if (typeof text !== 'string') throw new TypeError('lint expects a string');
  const maxTokens = options.maxTokens ?? DEFAULT_MAX_TOKENS;
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const mask = delimitedMask(lines);
  const findings = [];
  const plain = lines.filter((_, i) => !mask[i]).join('\n');

  if (!plain.trim()) {
    findings.push({ rule: 'empty-prompt', line: 1, message: 'Prompt has no instructions outside delimited data.' });
    return { findings, tokens: estimateTokens(text) };
  }

  if (!FORMAT_RE.test(plain)) {
    findings.push({ rule: 'missing-output-format', line: 1, message: 'Say what the answer should look like (format, length, structure).' });
  }
  if (!options.skipCriteria && !CRITERIA_RE.test(plain)) {
    findings.push({ rule: 'missing-success-criteria', line: 1, message: 'Add a "Done when" line so the model knows what a correct result is.' });
  }

  for (const [a, b, kind] of CONFLICTS) {
    const ia = lines.findIndex((l, i) => !mask[i] && a.test(l));
    const ib = lines.findIndex((l, i) => !mask[i] && b.test(l));
    if (ia !== -1 && ib !== -1) {
      const wa = lines[ia].match(a)[0];
      const wb = lines[ib].match(b)[0];
      findings.push({ rule: 'conflicting-instructions', line: Math.max(ia, ib) + 1, message: `Conflicting ${kind} instructions: "${wa}" (line ${ia + 1}) vs "${wb}" (line ${ib + 1}).` });
    }
  }

  lines.forEach((l, i) => {
    if (mask[i]) return;
    for (const m of l.matchAll(VAGUE_RE)) {
      findings.push({ rule: 'vague-word', line: i + 1, message: `Vague word "${m[0]}": replace it with something checkable.` });
    }
  });

  let run = 0;
  for (let i = 0; i <= lines.length; i++) {
    const isData = i < lines.length && !mask[i] && DATA_LINE.some((re) => re.test(lines[i]));
    if (isData) {
      run++;
      continue;
    }
    if (run >= 3) {
      findings.push({ rule: 'undelimited-data', line: i - run + 1, message: `${run} lines of pasted data without delimiters: wrap them in a code fence or <data> tags.` });
    }
    run = 0;
  }

  const tokens = estimateTokens(text);
  if (tokens > maxTokens) {
    findings.push({ rule: 'too-long', line: 1, message: `About ${tokens} tokens, over the ${maxTokens} limit: cut repetition or move reference data out.` });
  }

  findings.sort((x, y) => x.line - y.line);
  return { findings, tokens };
}

export function formatFindings(file, result) {
  const out = result.findings.map((f) => `${file}:${f.line} ${f.rule} ${f.message}`);
  out.push(`${file}: ${result.findings.length} finding(s), ~${result.tokens} tokens`);
  return out.join('\n');
}
