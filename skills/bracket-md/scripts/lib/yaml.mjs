// A small YAML reader for bracket-md files. Zero dependencies.
// It reads: block maps and lists, "- key: value" items, one-line [lists] and {maps},
// plain, 'single' and "double" quoted text, numbers, true, false and null, and # comments.
// It refuses, with a clear message: anchors, tags, "|" and ">" text blocks, tabs, repeated keys.

export class YamlError extends Error {}

const fail = (no, msg) => {
  throw new YamlError(`line ${no}: ${msg}`);
};

const SEQ = /^-(\s|$)/;

/** Cut a trailing # comment. A # starts a comment at the line start or after a space, outside quotes. */
function stripComment(s) {
  let q = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (q === '"' && c === '\\') i++;
      else if (c === q) {
        if (q === "'" && s[i + 1] === "'") i++;
        else q = null;
      }
    } else if ((c === '"' || c === "'") && (i === 0 || /[\s[{,]/.test(s[i - 1]))) q = c;
    else if (c === '#' && (i === 0 || /\s/.test(s[i - 1]))) return s.slice(0, i);
  }
  return s;
}

function prepare(src) {
  const lines = [];
  const raw = String(src).replace(/^﻿/, '').split(/\r?\n/);
  for (let i = 0; i < raw.length; i++) {
    const no = i + 1;
    const line = raw[i];
    if (/^[ ]*\t/.test(line)) fail(no, 'tabs cannot indent YAML; use spaces');
    const text = stripComment(line).trimEnd();
    if (!text.trim()) continue;
    if (text === '---' && !lines.length) continue;
    if (text === '---' || text === '...') fail(no, 'one document per file; remove the extra "---"');
    lines.push({ indent: text.length - text.trimStart().length, text: text.trimStart(), no });
  }
  return lines;
}

/** Index of the quote that closes the one at t[0], or -1. */
function closeQuote(t) {
  const q = t[0];
  for (let i = 1; i < t.length; i++) {
    if (q === '"' && t[i] === '\\') i++;
    else if (t[i] === q) {
      if (q === "'" && t[i + 1] === "'") i++;
      else return i;
    }
  }
  return -1;
}

const ESCAPES = { n: '\n', t: '\t', r: '\r', '"': '"', '\\': '\\', '/': '/', 0: '\0' };

function unquote(t, no) {
  const body = t.slice(1, -1);
  if (t[0] === "'") return body.replace(/''/g, "'");
  return body.replace(/\\(u[0-9a-fA-F]{4}|.)/g, (m, e) => {
    if (e[0] === 'u' && e.length === 5) return String.fromCharCode(parseInt(e.slice(1), 16));
    if (e in ESCAPES) return ESCAPES[e];
    return fail(no, `unknown escape "\\${e}" in a quoted string`);
  });
}

function plain(t) {
  if (t === '' || t === '~' || t === 'null') return null;
  if (t === 'true') return true;
  if (t === 'false') return false;
  if (/^-?(0|[1-9]\d*)(\.\d+)?$/.test(t)) return Number(t);
  return t;
}

const skip = (t, i) => {
  while (i < t.length && /\s/.test(t[i])) i++;
  return i;
};

/** Read plain text inside [ ] or { } up to one of the stop characters. */
function readPlain(t, i, stops) {
  let j = i;
  while (j < t.length && !stops.includes(t[j])) j++;
  return [t.slice(i, j).trim(), j];
}

function flowItem(t, i, no, close, isKey = false) {
  i = skip(t, i);
  if (t[i] === '[' || t[i] === '{') return flow(t, i, no);
  if (t[i] === '"' || t[i] === "'") {
    const end = closeQuote(t.slice(i));
    if (end < 0) fail(no, 'a quoted string is not closed');
    return [unquote(t.slice(i, i + end + 1), no), i + end + 1];
  }
  const [text, j] = readPlain(t, i, isKey ? [':', ',', close] : [',', close]);
  if (/^[&*!|>]/.test(text)) fail(no, 'anchors, tags and text blocks are not supported');
  return [isKey ? text : plain(text), j];
}

function define(obj, key, value) {
  Object.defineProperty(obj, key, { value, enumerable: true, writable: true, configurable: true });
}

function flow(t, i, no) {
  i = skip(t, i);
  const open = t[i];
  const close = open === '[' ? ']' : '}';
  const out = open === '[' ? [] : {};
  i++;
  for (;;) {
    i = skip(t, i);
    if (i >= t.length) fail(no, `"${open}" is not closed on this line`);
    if (t[i] === close) return [out, i + 1];
    if (open === '[') {
      const [v, j] = flowItem(t, i, no, close);
      out.push(v);
      i = skip(t, j);
    } else {
      const [k, j] = flowItem(t, i, no, close, true);
      i = skip(t, j);
      if (t[i] !== ':') fail(no, `expected ":" after "${k}"`);
      const [v, j2] = flowItem(t, i + 1, no, close);
      if (Object.hasOwn(out, k)) fail(no, `the key "${k}" appears twice`);
      define(out, k, v);
      i = skip(t, j2);
    }
    if (i >= t.length) fail(no, `"${open}" is not closed on this line`);
    if (t[i] === ',') i++;
    else if (t[i] !== close) fail(no, `expected "," or "${close}"`);
  }
}

function scalar(t, no) {
  if (t[0] === '[' || t[0] === '{') {
    const [v, i] = flow(t, 0, no);
    if (t.slice(i).trim()) fail(no, 'unexpected text after the closing bracket');
    return v;
  }
  if (t[0] === '"' || t[0] === "'") {
    const end = closeQuote(t);
    if (end < 0) fail(no, 'a quoted string is not closed');
    if (t.slice(end + 1).trim()) fail(no, 'unexpected text after the closing quote');
    return unquote(t.slice(0, end + 1), no);
  }
  if (/^[|>]/.test(t)) fail(no, 'multi-line text blocks ("|" and ">") are not supported; write the text on one line, in quotes');
  if (/^[&*!]/.test(t)) fail(no, 'anchors, aliases and tags are not supported');
  return plain(t);
}

/** Split "key: rest". Returns null when the text is not a key. */
function keyOf(t) {
  if (t[0] === '[' || t[0] === '{' || SEQ.test(t)) return null;
  if (t[0] === '"' || t[0] === "'") {
    const end = closeQuote(t);
    if (end < 0) return null;
    const m = /^\s*:(?:\s+(.*))?$/.exec(t.slice(end + 1));
    return m ? { key: unquote(t.slice(0, end + 1), 0), rest: (m[1] ?? '').trim() } : null;
  }
  const m = /^(.*?):(?:\s+(.*))?$/.exec(t);
  if (!m || !m[1].trim()) return null;
  return { key: m[1].trim(), rest: (m[2] ?? '').trim() };
}

/** Parse YAML text into plain JavaScript values. Throws YamlError with a line number. */
export function parseYaml(src) {
  const lines = prepare(src);
  if (!lines.length) return null;
  let pos = 0;

  function block(indent) {
    const l = lines[pos];
    if (SEQ.test(l.text)) return seq(indent);
    if (keyOf(l.text)) return map(indent);
    pos++;
    return scalar(l.text, l.no);
  }

  function seq(indent) {
    const out = [];
    while (pos < lines.length && lines[pos].indent === indent && SEQ.test(lines[pos].text)) {
      const l = lines[pos];
      const rest = l.text.slice(1).trimStart();
      const offset = l.text.length - rest.length;
      if (rest === '') {
        pos++;
        const nx = lines[pos];
        out.push(nx && nx.indent > indent ? block(nx.indent) : null);
      } else if (keyOf(rest)) {
        lines[pos] = { indent: indent + offset, text: rest, no: l.no };
        out.push(map(indent + offset));
      } else if (SEQ.test(rest)) {
        lines[pos] = { indent: indent + offset, text: rest, no: l.no };
        out.push(seq(indent + offset));
      } else {
        pos++;
        out.push(scalar(rest, l.no));
      }
    }
    if (pos < lines.length && lines[pos].indent > indent) fail(lines[pos].no, 'unexpected indentation');
    return out;
  }

  function map(indent) {
    const out = {};
    while (pos < lines.length && lines[pos].indent === indent) {
      const l = lines[pos];
      const kv = keyOf(l.text);
      if (!kv) fail(l.no, `expected "key: value" but found "${l.text}"`);
      if (Object.hasOwn(out, kv.key)) fail(l.no, `the key "${kv.key}" appears twice`);
      pos++;
      let v = null;
      if (kv.rest === '') {
        const nx = lines[pos];
        if (nx && nx.indent > indent) v = block(nx.indent);
        else if (nx && nx.indent === indent && SEQ.test(nx.text)) v = seq(indent);
      } else v = scalar(kv.rest, l.no);
      define(out, kv.key, v);
    }
    if (pos < lines.length && lines[pos].indent > indent) fail(lines[pos].no, 'unexpected indentation');
    return out;
  }

  const doc = block(lines[0].indent);
  if (pos < lines.length) fail(lines[pos].no, 'unexpected text; check the indentation');
  return doc;
}
