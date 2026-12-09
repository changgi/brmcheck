/*!
 * brmcheck.js — 업무기능분류(BRM) 단위과제·보존기간 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · 「공공기록물 관리에 관한 법률」은 기록물을 업무와 관련하여 생산하거나 접수한 모든 형태의
 *    기록정보 자료로 정의하고(제3조제2호), 기록물의 분류·보존기간 책정을 기록관리의 첫 단계로
 *    둔다(제19조①). 기록관리기준표는 기관의 업무를 업무기능분류(BRM)에 따라 나누고, 단위과제마다
 *    보존기간과 처분을 붙여 고시한다(같은 조와 시행령).
 *  · 단위과제는 “한 사람이 한 번에 처리할 수 있는 업무의 단위”로, 기록물철·건이 여기에 묶인다.
 *    그래서 단위과제의 이름·정의·근거·보존기간이 흔들리면 그 아래 모든 기록물의 처분이 흔들린다.
 *    이 도구는 대장의 한 줄이 그 일곱 기준 중 무엇을 비었는지 행 번호로 짚는다.
 *  · 같은 업무를 다른 이름으로 두 번 만들면 기록이 두 곳에 나뉘고, 아무 데도 온전히 남지 않는다.
 *    그래서 유사·중복 신호는 이름의 두 글자 조각이 크게 겹치고 같은 기능에 속한 단위과제를 찾는다.
 *
 * 이 도구는 대장에 적힌 글자만 센다. 실제 업무가 그 단위과제로 생산되는지, 보존기간이 옳은지는
 * 판단하지 않는다. 낮은 점수는 "이 기준표로 처분을 고시해도 되는지 다시 보라"는 뜻이다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";

export const AXES = [
  { key: "structure", ko: "구조", en: "Structure", max: 18 },
  { key: "retention", ko: "보존기간", en: "Retention", max: 16 },
  { key: "definition", ko: "정의", en: "Definition", max: 14 },
  { key: "naming", ko: "명명", en: "Naming", max: 12 },
  { key: "similarity", ko: "유사·중복", en: "Duplication", max: 12 },
  { key: "basis", ko: "근거", en: "Legal basis", max: 10 },
  { key: "disposal", ko: "처분", en: "Disposition", max: 10 },
  { key: "review", ko: "검토·갱신", en: "Review", max: 8 },
];

const COLS = {
  id: ["단위과제ID", "과제ID", "단위과제번호", "관리번호", "번호", "id", "task id", "code"],
  name: ["단위과제명", "과제명", "단위과제", "업무명", "name", "unit task", "task", "title"],
  domain: ["정책영역", "상위기능", "기능", "분야", "영역", "domain", "function", "policy area"],
  dept: ["담당부서", "관리부서", "소관부서", "부서", "department", "dept", "unit", "owner unit"],
  definition: ["정의", "설명", "업무정의", "범위", "definition", "scope", "description"],
  basis: ["근거", "법적근거", "근거법령", "관련법령", "basis", "legal basis", "authority"],
  retention: ["보존기간", "보존", "retention", "retention period"],
  disposal: ["처분", "처분방법", "이관폐기", "이관·폐기", "disposition", "disposal"],
  media: ["기록유형", "매체", "기록물유형", "유형", "media", "record type", "format"],
  review: ["검토일", "최종검토", "검토", "갱신일", "최종검토일", "review", "last reviewed", "reviewed"],
  note: ["비고", "메모", "참고", "note", "remark"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.\-_/()[\]{}]/g, "");

const NONE = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable)$/i;
const CHECK_ONLY = /^(o|y|yes|ok|유|있음|등록|완료|예|checked|done|✓|√)$/i;

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.name === undefined && map.id === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      id: pick("id"),
      nameRaw: pick("name"),
      domainRaw: pick("domain"),
      deptRaw: pick("dept"),
      definitionRaw: pick("definition"),
      basisRaw: pick("basis"),
      retentionRaw: pick("retention"),
      disposalRaw: pick("disposal"),
      mediaRaw: pick("media"),
      reviewRaw: pick("review"),
      noteRaw: pick("note"),
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function hasText(raw) {
  const s = norm(raw);
  return !!s && !NONE.test(low(s));
}

export const RETENTION_STANDARD = [1, 3, 5, 10, 30];

export function parseRetention(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return { kind: "none", text: "" };
  if (/준영구|semi[\s-]*permanent/i.test(s)) return { kind: "semi", text: s, years: null };
  if (/영구|permanent/i.test(s)) return { kind: "permanent", text: s, years: null };
  const m = s.match(/(\d+)\s*(년|year)/i);
  if (m) {
    const y = Number(m[1]);
    return { kind: "years", text: s, years: y, standard: RETENTION_STANDARD.includes(y) };
  }
  return { kind: "unknown", text: s };
}

export function parseDisposal(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return { kind: "none", text: "" };
  const transfer = /이관|transfer|archive/i.test(s);
  const destroy = /폐기|destroy|destruction|dispose/i.test(s);
  const keep = /존안|보존|retain/i.test(s);
  if (transfer && destroy) return { kind: "both", text: s };
  if (transfer) return { kind: "transfer", text: s };
  if (destroy) return { kind: "destroy", text: s };
  if (keep) return { kind: "keep", text: s };
  return { kind: "unknown", text: s };
}

/* 검토일 — 2026-05-31, 2026.5, 2026년 5월, 2026-05 를 읽는다. */
export function parseDate(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return { kind: "none", text: "" };
  let m = s.match(/(\d{4})[-./년]\s*(\d{1,2})[-./월]\s*(\d{1,2})/);
  if (m) {
    const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
    if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) return { kind: "date", text: s, y, m: mo, d };
  }
  m = s.match(/(\d{4})[-./년]\s*(\d{1,2})/);
  if (m) {
    const y = Number(m[1]), mo = Number(m[2]);
    if (mo >= 1 && mo <= 12) return { kind: "month", text: s, y, m: mo, d: null };
  }
  const EN_MONTH = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  m = s.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*(\d{4})?/i);
  if (m) {
    const mo = EN_MONTH[m[1].toLowerCase()];
    const y = m[2] ? Number(m[2]) : null;
    return { kind: y ? "month" : "partial", text: s, y, m: mo, d: null };
  }
  return { kind: "unknown", text: s };
}

export function monthsBefore(d) {
  if (!d || !d.y || !d.m) return null;
  return (2026 - d.y) * 12 + (12 - d.m);
}

export function isStaleReview(d) {
  const gap = monthsBefore(d);
  return gap !== null && gap > 24;
}

export function isFutureReview(d) {
  const gap = monthsBefore(d);
  return gap !== null && gap < 0;
}

/* ── 이름 ─────────────────────────────────────────────── */
const GENERIC = /^(기타|일반|업무|사무|미분류|해당\s*없음|없음)$|기타\s*업무|일반\s*업무|^미분류|^기타|^일반\s|^업무\s*$|^사무\s*$|^(other|general|misc|etc|others?)\s*(tasks?|work|duties)?$/i;

export function nameState(raw) {
  const s = norm(raw);
  if (!s) return { state: "none", generic: false, short: false, long: false, codey: false };
  const compact = s.replace(/\s+/g, "");
  const generic = GENERIC.test(s);
  const latin = /^[\x00-\x7F]+$/.test(compact);
  const short = compact.length < (latin ? 5 : 4);
  const long = compact.length > 40;
  const codey = /\[[^\]]*\]|\([^)]*\d{3,}[^)]*\)|^[A-Z]{2,}[-_]?\d/.test(s);
  const state = generic ? "generic" : short ? "short" : long ? "long" : codey ? "code" : "ok";
  return { state, generic, short, long, codey };
}

export function nameKey(s) {
  let k = norm(s).replace(/[\s·・,.\-_/()\[\]]/g, "");
  let prev;
  do {
    prev = k;
    k = k
      .replace(/(관리|운영|처리|업무|지원|점검|정비|조사|검토)$/, "")
      .replace(/(management|operation|operations|processing|support|inspection|review|maintenance)$/i, "");
  } while (k !== prev);
  return k;
}

function bigrams(s) {
  const out = new Set();
  for (let i = 0; i < s.length - 1; i++) out.add(s.slice(i, i + 2));
  return out;
}

/* 이름의 두 글자 조각이 얼마나 겹치는가 — 0~1. */
export function similarity(a, b) {
  const ka = nameKey(a);
  const kb = nameKey(b);
  if (!ka || !kb) return 0;
  if (ka === kb) return 1;
  const A = bigrams(ka);
  const B = bigrams(kb);
  let inter = 0;
  for (const g of A) if (B.has(g)) inter++;
  const union = A.size + B.size - inter;
  return union ? inter / union : 0;
}

/* ── 정의 ─────────────────────────────────────────────── */
const SCOPE = /(문서|전자|웹|영상|사진|도면|대장|목록|서식|회의|계약|민원|인사|예산|시설|교육|감사|통계|기록|처리|관리|운영|지원|점검|조사|심사|발급|접수|등록|통보|공고|신청|결과|이력|분류|정비|기준|document|record|manage|receiv|notif|applic|remuner|contract|inspect|budget|facilit|transfer|press|history|writing|classification|payment|award|formul|construct|discipline|appointment)/i;

export function defState(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return "none";
  if (CHECK_ONLY.test(s)) return "thin";
  if (s.length < 20) return "thin";
  if (!SCOPE.test(s)) return "plain";
  return "rich";
}

const MEDIA = /(문서|전자|웹|시청각|영상|사진|도면|대장|목록|카드|도서|음성|데이터|database|document|electronic|web|audiovisual|photo|drawing)/i;

export function mediaState(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return "none";
  return MEDIA.test(s) ? "ok" : "unknown";
}

const LEGAL_TOKEN = /법|령|규칙|조례|고시|지침|표준|규정|훈령|예규|법률|제\d+조|act|regulation|standard|code|decree|art\.|article|rules|law/i;
export const hasLegalBasis = (raw) => hasText(raw) && LEGAL_TOKEN.test(raw);

export function disposalConsistency(retention, disposal) {
  if (retention.kind === "none" || disposal.kind === "none") return "unknown";
  if (retention.kind === "permanent" || retention.kind === "semi") {
    if (disposal.kind === "transfer" || disposal.kind === "both" || disposal.kind === "keep") return "ok";
    if (disposal.kind === "destroy") return "mismatch";
  }
  if (retention.kind === "years") {
    if (disposal.kind === "destroy" || disposal.kind === "transfer" || disposal.kind === "both") return "ok";
  }
  return "ok";
}

export function classifyRow(row) {
  const retention = parseRetention(row.retentionRaw);
  const disposal = parseDisposal(row.disposalRaw);
  const review = parseDate(row.reviewRaw);
  const names = nameState(row.nameRaw);
  return {
    retention, disposal, review, names,
    def: defState(row.definitionRaw),
    media: mediaState(row.mediaRaw),
    hasId: hasText(row.id),
    hasName: hasText(row.nameRaw),
    hasDomain: hasText(row.domainRaw),
    hasDept: hasText(row.deptRaw),
    hasBasis: hasText(row.basisRaw),
    legal: hasLegalBasis(row.basisRaw),
    consistency: disposalConsistency(retention, disposal),
    stale: isStaleReview(review),
    future: isFutureReview(review),
  };
}

/* ── 점수 ─────────────────────────────────────────────── */
const round1 = (v) => Math.round(v * 10) / 10;

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score) {
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;
  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) {
      f = { code, severity, rows: [], data: {} };
      findings.push(f);
    }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = Math.max(v, f.data[k] || 0);
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const flag = (axis, row) => flags[axis].add(row);

  /* 대장 수준 — 같은 ID·같은 이름·비슷한 이름 */
  const idCount = new Map();
  const nameCount = new Map();
  for (const r of rows) {
    const id = norm(r.id).toUpperCase();
    if (id) idCount.set(id, (idCount.get(id) || 0) + 1);
    const name = low(r.nameRaw);
    if (name) nameCount.set(name, (nameCount.get(name) || 0) + 1);
  }

  const similarPairs = [];
  for (let a = 0; a < rows.length; a++) {
    for (let b = a + 1; b < rows.length; b++) {
      const ra = rows[a], rb = rows[b];
      if (!hasText(ra.nameRaw) || !hasText(rb.nameRaw)) continue;
      if (low(ra.domainRaw) !== low(rb.domainRaw)) continue;
      if (!hasText(ra.domainRaw)) continue;
      const sim = similarity(ra.nameRaw, rb.nameRaw);
      if (sim >= 0.7) similarPairs.push({ a: ra.i, b: rb.i, sim: Math.round(sim * 100), name: rb.nameRaw });
    }
  }
  for (const pair of similarPairs) {
    flag("similarity", pair.a);
    flag("similarity", pair.b);
  }
  if (similarPairs.length) {
    add("similar_tasks", "med", similarPairs[0].b, {
      n: similarPairs.length,
      sample: similarPairs[0].name,
      pairs: similarPairs.map((p) => `${p.a}·${p.b}`),
    });
  }

  for (const r of rows) {
    const c = classifyRow(r);

    /* 1 — 구조 */
    if (!c.hasId) { flag("structure", r.i); add("id_missing", "high", r.i, { sample: r.nameRaw || `#${r.i}` }); }
    if (!c.hasName) { flag("structure", r.i); add("name_missing", "high", r.i, { sample: r.id || `#${r.i}` }); }
    if (!c.hasDomain) { flag("structure", r.i); add("domain_missing", "med", r.i, { sample: r.nameRaw }); }
    if (!c.hasDept) { flag("structure", r.i); add("dept_missing", "med", r.i, { sample: r.nameRaw }); }
    if (c.hasId && idCount.get(norm(r.id).toUpperCase()) > 1) { flag("structure", r.i); add("dup_id", "high", r.i, { sample: r.id }); }

    /* 2 — 명명 */
    if (c.names.state === "generic") { flag("naming", r.i); add("name_generic", "med", r.i, { sample: r.nameRaw }); }
    else if (c.names.state === "short") { flag("naming", r.i); add("name_short", "med", r.i, { sample: r.nameRaw }); }
    else if (c.names.state === "long") { flag("naming", r.i); add("name_long", "low", r.i, { sample: r.nameRaw }); }
    else if (c.names.state === "code") { flag("naming", r.i); add("name_code", "low", r.i, { sample: r.nameRaw }); }
    if (c.hasName && nameCount.get(low(r.nameRaw)) > 1) { flag("naming", r.i); add("name_dup", "med", r.i, { sample: r.nameRaw }); }

    /* 3 — 정의 */
    if (c.def === "none") { flag("definition", r.i); add("def_missing", "high", r.i, { sample: r.nameRaw }); }
    else if (c.def === "thin") { flag("definition", r.i); add("def_thin", "med", r.i, { sample: r.definitionRaw }); }
    else if (c.def === "plain") { flag("definition", r.i); add("def_plain", "low", r.i, { sample: r.definitionRaw }); }
    if (c.media === "none") { flag("definition", r.i); add("media_missing", "low", r.i, { sample: r.nameRaw }); }
    else if (c.media === "unknown") { flag("definition", r.i); add("media_unknown", "low", r.i, { sample: r.mediaRaw }); }

    /* 4 — 근거 */
    if (!c.hasBasis) { flag("basis", r.i); add("basis_missing", "med", r.i, { sample: r.nameRaw }); }
    else if (!c.legal) { flag("basis", r.i); add("basis_generic", "low", r.i, { sample: r.basisRaw }); }

    /* 5 — 보존기간 */
    if (c.retention.kind === "none") { flag("retention", r.i); add("retention_missing", "high", r.i, { sample: r.nameRaw }); }
    else if (c.retention.kind === "unknown") { flag("retention", r.i); add("retention_unknown", "med", r.i, { sample: r.retentionRaw }); }
    else if (c.retention.kind === "years" && !c.retention.standard) { flag("retention", r.i); add("retention_odd", "low", r.i, { sample: r.retentionRaw }); }

    /* 6 — 처분 */
    if (c.disposal.kind === "none") { flag("disposal", r.i); add("disposal_missing", "med", r.i, { sample: r.nameRaw }); }
    else if (c.disposal.kind === "unknown") { flag("disposal", r.i); add("disposal_unknown", "low", r.i, { sample: r.disposalRaw }); }
    if (c.consistency === "mismatch") { flag("disposal", r.i); add("disposal_mismatch", "med", r.i, { sample: `${c.retention.text} / ${c.disposal.text}` }); }

    /* 7 — 검토·갱신 */
    if (c.review.kind === "none") { flag("review", r.i); add("review_missing", "med", r.i, { sample: r.nameRaw }); }
    else if (c.review.kind === "unknown" || c.review.kind === "partial") { flag("review", r.i); add("review_unknown", "low", r.i, { sample: r.reviewRaw }); }
    else if (c.future) { flag("review", r.i); add("review_future", "med", r.i, { sample: r.reviewRaw }); }
    else if (c.stale) { flag("review", r.i); add("review_stale", "med", r.i, { sample: r.reviewRaw, gap: monthsBefore(c.review) }); }
  }

  /* 기관 수준 집계 — 한 부서에 몰림 */
  const depts = new Map();
  for (const r of rows) {
    if (!hasText(r.deptRaw)) continue;
    const k = low(r.deptRaw);
    depts.set(k, (depts.get(k) || 0) + 1);
  }
  const deptMax = Math.max(0, ...[...depts.values()]);
  if (rows.length >= 10 && depts.size && deptMax / rows.length >= 0.8) {
    add("dept_all_one", "low", null, { sample: [...depts.entries()].sort((a, b) => b[1] - a[1])[0][0], n: deptMax });
  }

  /* 축 점수 */
  const axes = {};
  for (const a of AXES) {
    const den = rows.length;
    const ratio = den > 0 ? Math.min(1, flags[a.key].size / den) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  /* 행별 점수 */
  const rowScore = [];
  for (const r of rows) {
    const c = classifyRow(r);
    let lost = 0;
    if (!c.hasId) lost += 8;
    if (!c.hasName) lost += 8;
    if (!c.hasDomain) lost += 5;
    if (!c.hasDept) lost += 4;
    if (c.hasId && idCount.get(norm(r.id).toUpperCase()) > 1) lost += 8;
    if (c.names.state === "generic") lost += 7;
    else if (c.names.state === "short") lost += 5;
    else if (c.names.state === "long" || c.names.state === "code") lost += 3;
    if (c.hasName && nameCount.get(low(r.nameRaw)) > 1) lost += 5;
    if (c.def === "none") lost += 8;
    else if (c.def === "thin") lost += 5;
    else if (c.def === "plain") lost += 2;
    if (c.media !== "ok") lost += 2;
    if (!c.hasBasis || !c.legal) lost += 4;
    if (c.retention.kind === "none" || c.retention.kind === "unknown") lost += 9;
    else if (c.retention.kind === "years" && !c.retention.standard) lost += 3;
    if (c.disposal.kind === "none" || c.disposal.kind === "unknown") lost += 6;
    if (c.consistency === "mismatch") lost += 4;
    if (c.review.kind === "none" || c.review.kind === "unknown" || c.review.kind === "partial") lost += 4;
    if (c.stale) lost += 5;
    if (flags.similarity.has(r.i)) lost += 7;
    rowScore.push({
      i: r.i,
      title: r.nameRaw || r.id || `#${r.i}`,
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
      retention: c.retention.kind,
      stale: c.stale,
      names: c.names.state,
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const domains = new Map();
  for (const r of rows) {
    const k = norm(r.domainRaw);
    if (k) domains.set(k, (domains.get(k) || 0) + 1);
  }

  const stats = {
    rows: rows.length,
    withRetention: rows.filter((r) => classifyRow(r).retention.kind !== "none").length,
    permanent: rows.filter((r) => ["permanent", "semi"].includes(classifyRow(r).retention.kind)).length,
    stale: rows.filter((r) => classifyRow(r).stale).length,
    generic: rows.filter((r) => classifyRow(r).names.state === "generic").length,
    similarRows: flags.similarity.size,
    similarPairs: similarPairs.length,
    domains: domains.size,
    topDomain: [...domains.entries()].sort((a, b) => b[1] - a[1])[0] || null,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score), axes, findings,
    rows, rowScore, stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row) {
  const c = classifyRow(row);
  if (!c.hasId || !c.hasName) return "structure";
  if (c.names.state !== "ok") return "naming";
  if (c.def === "none") return "definition";
  if (c.retention.kind === "none" || c.retention.kind === "unknown") return "retention";
  if (c.consistency === "mismatch") return "disposal";
  if (c.stale) return "review";
  return "clear";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Task ID", "Unit task", "Function", "Unit", "Definition", "Basis", "Retention", "Disposition", "Record type", "Reviewed", "Note", "Verdict", "Row score"]
    : ["행", "단위과제ID", "단위과제", "기능", "담당부서", "정의", "근거", "보존기간", "처분", "기록유형", "검토일", "비고", "판정", "행 점수"];
  const vmap = en
    ? { structure: "no structure", naming: "naming", definition: "no definition", retention: "no retention", disposal: "disposition conflict", review: "review overdue", clear: "clear" }
    : { structure: "구조 없음", naming: "명명", definition: "정의 없음", retention: "보존기간 없음", disposal: "처분 어긋남", review: "검토 지남", clear: "정상" };
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const cells = [
      String(row.i), row.id, row.nameRaw, row.domainRaw, row.deptRaw, row.definitionRaw, row.basisRaw,
      row.retentionRaw, row.disposalRaw, row.mediaRaw, row.reviewRaw, row.noteRaw,
      vmap[rowVerdict(row)] || "", rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
