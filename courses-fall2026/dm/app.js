"use strict";
let cfg, S;
const $ = id => document.getElementById(id);
const add = s => { if (S.length < 200) S.push(s); };
const need = (ok, msg) => { if (!ok) throw Error(msg); };
const N = v => { need(/^\s*-?\d+\s*$/.test(v), `"${v}" is not a whole number.`); return BigInt(v.trim()); };
const mod = (a, m) => ((a % m) + m) % m;
const pos = v => { const m = N(v); need(m > 1n, "A modulus must be greater than 1."); return m; };
const gcd = (a, b) => b ? gcd(b, a % b) : (a < 0n ? -a : a);
const small = n => { need(n <= BigInt(cfg.limits.search), `Use a number up to ${cfg.limits.search} here.`); return n; };
const prime = n => { if (n < 2n) return false; need(n < 10n ** 12n, "Use a smaller prime."); for (let i = 2n; i * i <= n; i++) if (n % i === 0n) return false; return true; };
const letters = t => { const s = t.toUpperCase().replace(/[^A-Z]/g, ""); need(s, "Enter some letters."); return s; };
const num = c => c.charCodeAt(0) - 65, chr = n => String.fromCharCode(65 + Number(n));

function inverse(a, m, show = true) {
  let [r0, r1, s0, s1] = [m, mod(a, m), 0n, 1n];
  while (r1) {
    const q = r0 / r1;
    if (show) add(`Divide: ${r0} = ${q}·${r1} + ${r0 - q * r1}. Coefficient of a: ${s0} − ${q}·(${s1}) = ${s0 - q * s1}`);
    [r0, r1, s0, s1] = [r1, r0 - q * r1, s1, s0 - q * s1];
  }
  need(r0 === 1n, `gcd(${a}, ${m}) = ${r0}, so no inverse exists.`);
  const x = mod(s0, m);
  if (show) add(`gcd is 1. Reduce ${s0} mod ${m} to get ${x}. Check: ${a}·${x} mod ${m} = ${mod(a * x, m)}`);
  return x;
}
function power(b, e, m, show = true) {
  need(e >= 0n, "The exponent cannot be negative.");
  const bits = e.toString(2); let r = 1n;
  if (show) add(`Write ${e} in binary: ${bits}. Start with r = 1; for each bit, square, and multiply by ${b} if the bit is 1.`);
  for (const bit of bits) {
    const old = r; r = mod(r * r * (bit === "1" ? b : 1n), m);
    if (show) add(`Bit ${bit}: ${old}²${bit === "1" ? "·" + b : ""} mod ${m} = ${r}`);
  }
  return r;
}
function pairs(v) {
  const a = v.remainders.split(",").map(N), m = v.moduli.split(",").map(pos);
  need(a.length === m.length, "Give one remainder for each modulus.");
  m.forEach((x, i) => m.slice(i + 1).forEach(y => need(gcd(x, y) === 1n, `${x} and ${y} are not coprime.`)));
  return [a, m];
}
const blocks = (msg, n) => {
  need(n > 2525n, "n = pq must exceed 2525 for 4-digit blocks.");
  let t = letters(msg); if (t.length % 2) { t += "X"; add("Pad with X to make an even number of letters."); }
  const b = t.match(/../g).map(p => [...p].map(c => String(num(c)).padStart(2, "0")).join(""));
  add(`Code A=00 … Z=25 and group into 4 digits: ${b.join(" ")}`); return b;
};
const pad = x => String(x).padStart(4, "0");
const unblock = b => b.map(x => pad(x).match(/../g).map(d => { need(+d < 26, "A block did not decode to letters."); return chr(+d); }).join("")).join("");
function keys(v) {
  const p = N(v.p), q = N(v.q), e = N(v.e);
  need(prime(p) && prime(q) && p !== q, "p and q must be different primes.");
  const n = p * q, phi = (p - 1n) * (q - 1n);
  add(`n = p·q = ${n}`); add(`φ = (p−1)(q−1) = ${phi}`);
  need(e > 1n && gcd(e, phi) === 1n, "e must be coprime to (p−1)(q−1).");
  add(`gcd(${e}, ${phi}) = 1, so e is valid. Public key (${n}, ${e}).`);
  const d = inverse(e, phi, false); add(`Private key d = inverse of ${e} mod ${phi} = ${d}`);
  return { n, e, d };
}
const crypt = (text, f) => text.toUpperCase().replace(/[A-Z]/g, c => {
  const p = BigInt(num(c)), r = f(p); add(`${c} = ${p} → ${r} = ${chr(r)}`); return chr(r);
});
const mode = v => { const m = v.mode.trim().toLowerCase(); need(m === "encrypt" || m === "decrypt", "Mode must be encrypt or decrypt."); return m === "encrypt"; };

const ops = {
  inv: v => `Inverse = ${inverse(N(v.a), pos(v.m))}`,
  lin: v => {
    let a = N(v.a), b = N(v.b), m = pos(v.m); const g = gcd(a, m);
    add(`Find g = gcd(${a}, ${m}) = ${g}`);
    need(b % g === 0n, `${g} does not divide ${b}, so there is no solution.`);
    if (g > 1n) { a /= g; b /= g; m /= g; add(`Divide through by ${g}: ${a}x ≡ ${b} (mod ${m})`); }
    if (m === 1n) return "Every integer x is a solution.";
    const i = inverse(a, m), x = mod(i * b, m);
    add(`Multiply both sides by ${i}: x ≡ ${i}·${b} ≡ ${x} (mod ${m})`);
    return `x ≡ ${x} (mod ${m})`;
  },
  crt: v => {
    const [a, m] = pairs(v), M = m.reduce((x, y) => x * y); add(`Multiply the moduli: M = ${M}`);
    let sum = 0n;
    m.forEach((mi, i) => { const Mi = M / mi, y = inverse(Mi, mi, false); sum += a[i] * Mi * y; add(`M${i + 1} = ${M}/${mi} = ${Mi}; its inverse mod ${mi} is ${y}; term = ${a[i]}·${Mi}·${y} = ${a[i] * Mi * y}`); });
    add(`Add the terms: ${sum}. Reduce mod ${M}.`); return `x ≡ ${mod(sum, M)} (mod ${M})`;
  },
  back: v => {
    const [a, m] = pairs(v); let x = mod(a[0], m[0]), M = m[0]; add(`First congruence: x = ${M}t + ${x}`);
    for (let i = 1; i < m.length; i++) {
      add(`Substitute: ${M}t + ${x} ≡ ${a[i]} (mod ${m[i]})`);
      const t = mod((a[i] - x) * inverse(M, m[i], false), m[i]); add(`Solve: t ≡ ${t} (mod ${m[i]})`);
      x += M * t; M *= m[i]; add(`Back-substitute: x = ${M}u + ${x}`);
    }
    return `x ≡ ${x} (mod ${M})`;
  },
  pow: v => {
    let a = N(v.a), e = N(v.exponent), m = pos(v.m);
    if (prime(m) && a % m && e >= 0n) { const r = e % (m - 1n); add(`${m} is prime and does not divide ${a}, so ${a}^${m - 1n} ≡ 1.`); add(`${e} = ${e / (m - 1n)}·${m - 1n} + ${r}, so only ${a}^${r} is needed.`); e = r; }
    else add("Fermat's shortcut does not apply; use repeated squaring.");
    return `Result: ${power(a, e, m)}`;
  },
  pseudo: v => {
    const n = small(pos(v.n)), b = N(v.b), r = power(b, n - 1n, n);
    if (prime(n)) { add(`Trial division: ${n} has no divisor other than 1 and itself.`); return `${n} is prime.`; }
    add(`Trial division shows ${n} is composite.`);
    if (r !== 1n) return `b^(n−1) ≢ 1: ${n} fails the test for base ${b}.`;
    let car = true;
    for (let c = 2n; c < n; c++) if (gcd(c, n) === 1n && power(c, n - 1n, n, false) !== 1n) { car = false; add(`Base ${c} fails, so ${n} is not Carmichael.`); break; }
    if (car) add(`Every base coprime to ${n} passes the test.`);
    return `${n} is a pseudoprime to base ${b}${car ? " and a Carmichael number" : ""}.`;
  },
  root: v => {
    const p = small(N(v.p)), r = N(v.r), a = mod(N(v.a), pos(v.p)); need(prime(p), "p must be prime.");
    const seen = new Map(); let x = 1n;
    for (let e = 1n; e < p; e++) { x = mod(x * r, p); if (seen.has(x)) break; seen.set(x, e); add(`${r}^${e} mod ${p} = ${x}`); }
    const full = BigInt(seen.size) === p - 1n && !seen.has(0n);
    add(`Distinct powers: ${seen.size}; needed: ${p - 1n}.`);
    return full ? `${r} is a primitive root. ${seen.has(a) ? `log base ${r} of ${a} = ${seen.get(a)}` : "0 has no logarithm."}` : `${r} is not a primitive root of ${p}.`;
  },
  hash: v => {
    const m = Number(small(pos(v.m))), table = new Map(), out = [];
    for (const k of v.keys.split(",")) {
      const h = Number(mod(N(k), BigInt(m))); let i = 0; add(`h(${k}) = ${k} mod ${m} = ${h}`);
      need(table.size < m, "The table is full.");
      while (table.has((h + i) % m)) { add(`Collision at ${(h + i) % m}; probe the next location.`); i++; }
      table.set((h + i) % m, k); add(`Store ${k} at location ${(h + i) % m}.`); out.push(`${k} → ${(h + i) % m}`);
    }
    return out.join("; ");
  },
  lcg: v => {
    const m = pos(v.m), a = N(v.a), c = N(v.c); let x = mod(N(v.seed), m); const seq = [x];
    for (let i = 1; i <= cfg.limits.sequence; i++) {
      const y = mod(a * x + c, m); add(`x${i} = (${a}·${x} + ${c}) mod ${m} = ${y}`);
      const rep = seq.includes(y); x = y; seq.push(y); if (rep) { add(`${y} has appeared before, so the sequence now repeats.`); break; }
    }
    return `Sequence: ${seq.join(", ")}`;
  },
  upc: v => {
    const d = v.digits.trim(); need(/^\d{11,12}$/.test(d), "Enter 11 or 12 digits.");
    let s = 0; [...d].forEach((c, i) => { const w = i % 2 ? 1 : 3; s += w * c; add(`Digit ${i + 1}: ${w}×${c} = ${w * c}; running sum ${s}`); });
    add(`${s} mod 10 = ${s % 10}`);
    return d.length === 11 ? `Check digit: ${(10 - s % 10) % 10}` : (s % 10 ? "Invalid UPC" : "Valid UPC");
  },
  isbn: v => {
    const d = v.digits.trim().toUpperCase(); need(/^\d{9}[\dX]?$/.test(d), "Enter 9 digits, optionally followed by a check digit or X.");
    let s = 0; [...d].forEach((c, i) => { const x = c === "X" ? 10 : +c; s += (i + 1) * x; add(`${i + 1}×${x} = ${(i + 1) * x}; running sum ${s}`); });
    add(`${s} mod 11 = ${s % 11}`);
    return d.length === 9 ? `Check digit: ${s % 11 === 10 ? "X" : s % 11}` : (s % 11 ? "Invalid ISBN-10" : "Valid ISBN-10");
  },
  shift: v => { letters(v.text); const k = N(v.k); add(`Number the letters A=0 … Z=25 and add ${k} mod 26.`); return crypt(v.text, p => mod(p + k, 26n)); },
  affine: v => {
    letters(v.text); const a = N(v.a), b = N(v.b), enc = mode(v);
    need(gcd(a, 26n) === 1n, "gcd(a, 26) must be 1.");
    const i = inverse(a, 26n, !enc); add(enc ? `Apply c = (${a}p + ${b}) mod 26.` : `Apply p = ${i}(c − ${b}) mod 26.`);
    return crypt(v.text, p => mod(enc ? a * p + b : i * (p - b), 26n));
  },
  freq: v => {
    const count = {}; for (const c of letters(v.text)) count[c] = (count[c] || 0) + 1;
    const top = Object.keys(count).sort((x, y) => count[y] - count[x])[0];
    add(`Most common letter: ${top} (${count[top]} times).`);
    for (const g of "ETA") { const k = (num(top) - num(g) + 26) % 26; add(`Guess ${g} → ${top}, so k = ${k}: ${v.text.toUpperCase().replace(/[A-Z]/g, c => chr((num(c) - k + 26) % 26))}`); }
    return "Choose the guess that reads as English.";
  },
  trans: v => {
    const k = v.key.split(",").map(x => Number(N(x))), n = k.length, enc = mode(v);
    need([...k].sort((a, b) => a - b).every((x, i) => x === i + 1), "Key must list 1 to m once each.");
    let t = letters(v.text); while (t.length % n) t += "X";
    const b = t.match(new RegExp(`.{${n}}`, "g")); add(`Split into blocks of ${n} (pad with X): ${b.join(" ")}`);
    return b.map(s => { const o = Array(n); k.forEach((x, i) => enc ? o[x - 1] = s[i] : o[i] = s[x - 1]); add(`${enc ? "Apply σ" : "Apply σ⁻¹"}: ${s} → ${o.join("")}`); return o.join(""); }).join(" ");
  },
  rsa: v => {
    const enc = mode(v), { n, e, d } = keys(v), k = enc ? e : d;
    const b = enc ? blocks(v.message, n) : v.message.trim().split(/\s+/);
    const out = b.map(x => { need(N(x) >= 0n && N(x) < n, "Each block must be from 0 to n−1."); const r = power(N(x), k, n, false); add(`${x}^${k} mod ${n} = ${pad(r)}`); return pad(r); });
    if (enc) return `Ciphertext: ${out.join(" ")}`;
    add("Split each block into two-digit letter codes."); return `Plaintext: ${unblock(out)}`;
  },
  sign: v => {
    const { n, e, d } = keys(v), b = blocks(v.message, n);
    const s = b.map(x => { const r = power(BigInt(x), d, n, false); add(`Sign: ${x}^${d} mod ${n} = ${pad(r)}`); return r; });
    const c = s.map(x => { const r = power(x, e, n, false); add(`Verify: ${pad(x)}^${e} mod ${n} = ${pad(r)}`); return r; });
    return `Signature: ${s.map(pad).join(" ")}. Verified text: ${unblock(c)}`;
  },
  dh: v => {
    const p = pos(v.p), a = N(v.a), x = N(v.k1), y = N(v.k2); need(prime(p), "p must be prime.");
    add(`Public: p = ${p}, a = ${a} (choose a primitive root of p).`);
    const A = power(a, x, p, false), B = power(a, y, p, false);
    add(`Alice keeps k1 = ${x} secret and sends ${a}^${x} mod ${p} = ${A}`);
    add(`Bob keeps k2 = ${y} secret and sends ${a}^${y} mod ${p} = ${B}`);
    const K = power(B, x, p, false); add(`Alice computes ${B}^${x} mod ${p} = ${K}`); add(`Bob computes ${A}^${y} mod ${p} = ${power(A, y, p, false)}`);
    return `Shared key: ${K}`;
  }
};

function parseToml(t) {
  const o = {}; let s = o;
  for (const line of t.split("\n")) {
    let m;
    if ((m = line.match(/^\s*\[(\w+)\]/))) s = o[m[1]] = {};
    else if ((m = line.match(/^\s*(\w+)\s*=\s*(.+?)\s*$/))) s[m[1]] = JSON.parse(m[2]);
  }
  return o;
}

let LIST, QS;
const el = (tag, cls, html = "") => Object.assign(document.createElement(tag), { className: cls, innerHTML: html });
const KEY = '<p class="small"><span class="hl hl-def">Definition</span> <span class="hl hl-thm">Theorem</span> <span class="hl hl-ex">Example</span></p>';
let NOTES;
const mark = t => t.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\{([rb]) (.+?)\}(?!\})/g, '<span class="t-$1">$2</span>');
function render(src) {
  let html = "", list = "", box = false;
  const closeList = () => { if (list) html += `</${list}>`; list = ""; };
  const closeBox = () => { closeList(); if (box) html += "</div>"; box = false; };
  for (const line of (/^# /.test(src.trim()) ? src.trim() : "# Key ideas\n" + src.trim()).split("\n")) {
    const [, tag, text] = line.match(/^(##|#|D|T|E|\+\+|\+|--|-) (.*)$/);
    if (tag[0] === "+" || tag[0] === "-") {
      const want = tag[0] === "+" ? "ol" : "ul";
      if (list !== want) { closeList(); html += `<${want}>`; list = want; }
      html += `<li${tag.length === 2 ? ' class="sub"' : ""}>${mark(text)}</li>`;
      continue;
    }
    closeBox();
    if (tag === "##") html += `<h6 class="part">${mark(text)}</h6>`;
    else if (tag === "#") html += `<h5>${mark(text)}</h5>`;
    else if (tag === "E") { html += `<div class="hl-line hl-ex mb-3"><b>Example: ${mark(text)}</b>`; box = true; }
    else { const [name, body] = text.split("|"); html += `<div class="hl-line hl-${tag === "D" ? "def" : "thm"} mb-3"><b>${tag === "D" ? "Definition: " : ""}${name}</b><br>${mark(body)}`; box = true; if (name !== "Cryptosystem") closeBox(); }
  }
  closeBox();
  return `<div class="notes">${html}</div>`;
}
function solve(id, values) {
  S = []; let ans;
  try { ans = ops[id](values); } catch (e) { ans = "Check the input: " + e.message; }
  return { steps: S, ans };
}
const li = a => a.map(s => `<li>${s.replace(/</g, "&lt;")}</li>`).join("");
function simulator(id) {
  const op = LIST.find(o => o.id === id), box = el("div", "card card-body mb-3", `<h5 class="m-0">${op.name}</h5><p>${op.theory}</p>`);
  const inputs = Object.entries(op.fields).map(([k, v]) => { const l = el("label", "form-label d-block", k), i = el("input", "form-control"); i.name = k; i.value = v; l.append(i); box.append(l); return i; });
  const list = el("ol", "trace"), out = el("div", "alert alert-success d-none"), bar = el("div", "btn-group mb-2");
  let result, shown = 0;
  const paint = () => { list.innerHTML = li(result.steps.slice(0, shown)); list.lastElementChild?.classList.add("cur"); out.textContent = result.ans; out.classList.toggle("d-none", shown < result.steps.length); };
  const reset = () => { result = solve(id, Object.fromEntries(inputs.map(i => [i.name, i.value]))); shown = Math.min(1, result.steps.length); paint(); };
  [["⏮ Reset", reset], ["◀ Prev", () => { shown = Math.max(1, shown - 1); paint(); }], ["Next ▶", () => { shown = Math.min(result.steps.length, shown + 1); paint(); }], ["All ⏭", () => { shown = result.steps.length; paint(); }]]
    .forEach(([t, f]) => { const b = el("button", "btn btn-outline-dark", t); b.onclick = f; bar.append(b); });
  inputs.forEach(i => i.oninput = reset); box.append(bar, list, out); reset(); return box;
}
const practice = ([id, v], n) => {
  const op = LIST.find(o => o.id === id), r = solve(id, v);
  return `<div class="card card-body mb-2"><b>Q${n + 1}. ${op.name}: ${Object.entries(v).map(([k, x]) => `${k} = ${x}`).join(", ")}</b><details><summary>Show solution</summary><ol class="trace">${li(r.steps)}</ol><div class="alert alert-success">${r.ans}</div></details></div>`;
};
const marks = (q, n) => `<div class="card card-body mb-2"><b>Q${n + 1}. ${q[0]} <span class="badge text-bg-primary">2 marks</span></b><details><summary>Show solution</summary><ol class="trace">${li(q.slice(1, -1))}</ol><div class="alert alert-success mb-0">Answer: ${q.at(-1)}</div></details></div>`;
function pills(host, names, pick) {
  names.forEach((name, i) => { const a = el("li", "nav-item"), b = el("button", "nav-link", name); b.onclick = () => { host.querySelectorAll("button").forEach(x => x.classList.toggle("active", x === b)); pick(i); }; a.append(b); host.append(a); });
  host.querySelector("button").click();
}
function topic(i) {
  const view = $("view");
  if (!i) { view.innerHTML = render(NOTES[0]); return; }
  const t = DATA.topics[i - 1], sub = el("ul", "nav nav-pills gap-1 mb-3"), body = el("div", "");
  view.replaceChildren(sub, body);
  pills(sub, ["📖 Lecture notes", "🧪 Examples", "✏️ Practice + solution", "📝 2-mark questions"], k => {
    if (k === 3) body.innerHTML = QS[i - 1].qs.map(marks).join("");
    else if (k === 0) body.innerHTML = KEY + render(NOTES[i]);
    else if (k === 1) body.replaceChildren(...t.ops.map(simulator));
    else body.innerHTML = t.pr.map(practice).join("");
  });
}
async function start() {
  const get = async f => { const r = await fetch(f + "?v=3"); need(r.ok, f + " not found"); return r; };
  cfg = parseToml(await (await get("config.toml")).text());
  LIST = await (await get("operations.json")).json();
  QS = await (await get("questions.json")).json();
  NOTES = (await (await get("notes.txt")).text()).split(/^===$/m);
  pills($("nav"), ["Overview", ...DATA.topics.map(t => t.t)], topic);
}
if (typeof document !== "undefined") start().catch(e => { $("view").textContent = "Could not load: " + e.message + ". Use GitHub Pages or python -m http.server."; });
