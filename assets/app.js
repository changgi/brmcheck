/*!
 * app.js — Brmcheck 화면. 셈은 brmcheck.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, classifyRow, rowVerdict } from "./brmcheck.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);
const clip = (s, n) => {
  const t = String(s || "");
  return t.length > n ? t.slice(0, n) + "…" : t;
};

const T = {
  ko: {
    ready: (s) => `단위과제 ${NF.format(s.stats.rows)}건 · 보존기간 ${NF.format(s.stats.withRetention)} · 유사 ${NF.format(s.stats.similarRows)} · 검토 지남 ${NF.format(s.stats.stale)} · 기준 ${s.ruleDate}`,
    empty: "업무기능분류 단위과제 대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 단위과제명(또는 과제ID) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v} · 신호 8`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 이 기준표를 고시하고, 2년 뒤 같은 표로 다시 확인하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      id_missing: { title: (d) => `ID가 없는 단위과제 ${NF.format(d.n)}건`, text: () => `ID가 없으면 기준표 개정 때 같은 과제를 두 번 세거나, 처분 뒤에 어느 과제였는지 찾을 수 없습니다.` },
      name_missing: { title: (d) => `이름이 없는 행 ${NF.format(d.n)}건`, text: () => `이름 없이 ID만 있는 행은 무슨 업무인지 알 수 없습니다. 업무에서 부르는 이름을 적으세요.` },
      domain_missing: { title: (d) => `정책영역이 없는 단위과제 ${NF.format(d.n)}건`, text: (d) => `${d.sample ? `“${d.sample}” 등 ` : ""}어느 기능에도 붙지 않았습니다. 기능 분류 밖의 과제는 기준표에서 빠진 것과 같습니다.` },
      dept_missing: { title: (d) => `담당부서가 없는 단위과제 ${NF.format(d.n)}건`, text: () => `담당부서가 없으면 그 과제로 생산되는 기록물의 책임자도 없습니다.` },
      dup_id: { title: (d) => `같은 ID가 두 번 이상 ${NF.format(d.n)}행`, text: (d) => `“${d.sample || "—"}” ID가 여러 행에 있습니다. 기준표 개정으로 번호가 겹쳤는지 확인하세요.` },
      name_generic: { title: (d) => `포괄어만으로 된 이름 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 이런 이름 아래에는 서로 다른 업무가 모두 모여, 기록물이 한 철에 뒤섞입니다. 실제 업무를 드러내는 이름으로 바꾸세요.` },
      name_short: { title: (d) => `너무 짧은 이름 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 이름만으로 업무를 알 수 없습니다. 무엇을 받아 무엇을 남기는지 이름에 담으세요.` },
      name_long: { title: (d) => `너무 긴 이름 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 40자를 넘으면 목록에서 잘려 보이고, 철명으로도 쓰기 어렵습니다.` },
      name_code: { title: (d) => `코드가 섞인 이름 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 괄호 코드나 사업 번호가 이름에 들어 있습니다. 코드는 비고로 옮기세요.` },
      name_dup: { title: (d) => `같은 이름의 단위과제 ${NF.format(d.n)}행`, text: (d) => `“${d.sample || "—"}” 이름이 여러 번 나옵니다. 기능이 다르면 이름에 기능을 드러내고, 같은 일이면 하나로 합치세요.` },
      def_missing: { title: (d) => `정의가 없는 단위과제 ${NF.format(d.n)}건`, text: () => `정의가 없으면 이 과제에 무엇이 들어오고 무엇이 빠지는지 아무도 판단할 수 없습니다.` },
      def_thin: { title: (d) => `정의가 짧은 단위과제 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 20자가 되지 않습니다. 누가 무엇을 받아 어떤 기록을 남기는지 한 문장으로 적으세요.` },
      def_plain: { title: (d) => `정의에 업무 범위가 없는 단위과제 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 길지만 기록 유형이나 범위를 가리키는 말이 없습니다. 문서·전자·웹 가운데 무엇이 생산되는지 적으세요.` },
      media_missing: { title: (d) => `기록유형이 없는 단위과제 ${NF.format(d.n)}건`, text: () => `문서·전자·웹 가운데 무엇이 생산되는지 없으면, 이관·폐기할 때 형식을 알 수 없습니다.` },
      media_unknown: { title: (d) => `기록유형을 읽지 못했습니다`, text: (d) => `“${d.sample || "—"}” 같은 값을 알아보지 못했습니다. 문서·전자·웹·시청각처럼 적어 주세요.` },
      basis_missing: { title: (d) => `근거가 없는 단위과제 ${NF.format(d.n)}건`, text: (d) => `${d.sample ? `“${d.sample}” 등 ` : ""}법령·지침 근거가 비어 있습니다. 근거가 없으면 보존기간을 걸 근거도 없습니다.` },
      basis_generic: { title: (d) => `근거가 법령·지침을 가리키지 않습니다`, text: (d) => `“${d.sample || "—"}”처럼 적혀 있습니다. 법 제○조, 시행령, 기관 지침처럼 찾아갈 수 있는 이름을 적으세요.` },
      retention_missing: { title: (d) => `보존기간이 없는 단위과제 ${NF.format(d.n)}건`, text: (d) => `${d.sample ? `“${d.sample}” 등 ` : ""}보존기간이 비어 있습니다. 보존기간이 없으면 그 아래 기록물은 영원히 남거나 아무 때나 지워집니다.` },
      retention_unknown: { title: (d) => `보존기간을 읽지 못했습니다`, text: (d) => `“${d.sample || "—"}” 같은 값을 알아보지 못했습니다. 1·3·5·10·30년, 영구, 준영구로 적어 주세요.` },
      retention_odd: { title: (d) => `표준에 없는 보존기간 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}”은 표준 보존기간이 아닙니다. 기관이 정한 값이라면 근거를 비고에 남기세요.` },
      disposal_missing: { title: (d) => `처분이 없는 단위과제 ${NF.format(d.n)}건`, text: () => `처분이 비어 있습니다. 이관할지 폐기할지 정하지 않으면 보존기간만 걸린 반쪽 기준표입니다.` },
      disposal_unknown: { title: (d) => `처분을 읽지 못했습니다`, text: (d) => `“${d.sample || "—"}” 같은 값을 알아보지 못했습니다. 이관·폐기·존안으로 적어 주세요.` },
      disposal_mismatch: { title: (d) => `보존기간과 처분이 어긋난 과제 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 영구·준영구 기록은 이관 대상입니다. 폐기로만 적혀 있으면 고시 전에 바로잡아야 합니다.` },
      review_missing: { title: (d) => `검토일이 없는 단위과제 ${NF.format(d.n)}건`, text: () => `검토일이 없으면 이 보존기간을 언제 판단한 것인지 알 수 없습니다.` },
      review_unknown: { title: (d) => `검토일을 읽지 못했습니다`, text: (d) => `“${d.sample || "—"}” 같은 값을 알아보지 못했습니다. 2026-05-31, 2026-05처럼 적어 주세요.` },
      review_future: { title: (d) => `검토일이 미래인 과제 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 기준일(2026-12-10)보다 뒤입니다. 오타이거나 예정일이 잘못 들어갔습니다.` },
      review_stale: { title: (d) => `2년 넘게 검토하지 않은 과제 ${NF.format(d.n)}건`, text: (d) => `마지막 검토가 2년을 넘었습니다(예: “${d.sample || "—"}”, ${NF.format(d.gap || 0)}개월 전). 조직과 업무가 바뀌었는데 보존기간만 남아 있을 수 있습니다.` },
      similar_tasks: { title: (d) => `비슷한 단위과제 ${NF.format(d.n)}쌍`, text: (d) => `행 ${d.pairs ? d.pairs.join(", ") : "—"} — 같은 정책영역 안에서 이름의 두 글자 조각이 70% 넘게 겹칩니다(“${d.sample || "—"}”). 같은 일이면 하나로 합치고, 다르면 정의로 경계를 나누세요.` },
      dept_all_one: { title: () => "한 부서에 거의 모두 몰려 있습니다", text: (d) => `담당부서 “${d.sample || "—"}”가 ${NF.format(d.n)}건을 맡았습니다. 기능 분류가 한 부서의 업무 목록처럼 되었는지 확인하세요.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 이 기준표를 고시하고 2년 뒤에 다시 확인하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      structure: "정책영역·담당부서·ID를 행마다 채우고, 같은 ID가 두 번 나오지 않는지 확인합니다. 기능 분류 밖의 과제는 상위 기능부터 정합니다.",
      retention: "보존기간과 처분을 함께 정합니다. 1·3·5·10·30년, 영구, 준영구 가운데 고르고, 영구·준영구는 이관으로 둡니다. 정하지 못한 과제는 처분 심의에 올립니다.",
      definition: "정의를 20자 이상으로 쓰고, 누가 무엇을 받아 어떤 기록(문서·전자·웹)을 남기는지 담습니다. 기록유형도 함께 적습니다.",
      naming: "포괄어(기타·일반·업무) 이름을 실제 업무 이름으로 바꾸고, 4자 미만 이름은 늘립니다. 같은 이름이 두 번 나오면 하나로 합치세요.",
      similarity: "비슷한 두 과제를 하나로 합치거나, 정의에 경계를 써서 나눕니다. 합칠 때는 기록물철과 보존기간을 함께 옮겨야 합니다.",
      basis: "법 제○조·시행령·기관 지침처럼 찾아갈 수 있는 근거를 적습니다. 근거가 없는 과제는 왜 남기는지부터 확인하세요.",
      disposal: "영구·준영구에는 이관, 기간 보존에는 폐기나 이관을 적습니다. 어긋난 행은 고시 전에 바로잡습니다.",
      review: "마지막 검토일을 적고, 2년이 지난 과제는 조직·업무 변경을 반영해 보존기간을 다시 판단합니다.",
    },
    report: (r) => [
      `업무기능분류(BRM) 단위과제 ${NF.format(r.stats.rows)}건을 구조·보존기간·정의·명명·유사·중복·근거·처분·검토의 여덟 신호에 견주었습니다(규칙 ${r.ruleDate}).`,
      `보존기간이 적힌 과제는 ${NF.format(r.stats.withRetention)}건이고 그 가운데 영구·준영구는 ${NF.format(r.stats.permanent)}건입니다. 비슷한 이름의 과제는 ${NF.format(r.stats.similarPairs)}쌍(${NF.format(r.stats.similarRows)}행), 2년 넘게 검토하지 않은 과제는 ${NF.format(r.stats.stale)}건, 포괄어만으로 된 이름은 ${NF.format(r.stats.generic)}건입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이며, 행 점수 평균은 ${d1(r.stats.avgRow)}점, 가장 낮은 행은 ${r.stats.worst ? `${r.stats.worst.i}번 “${r.stats.worst.title}” ${d1(r.stats.worst.score)}점` : "—"}입니다.`,
      `판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `이 도구는 대장에 적힌 글자만 셉니다. 업무가 실제로 그 단위과제로 처리되는지, 보존기간이 옳은지는 판단하지 않으며, 처분 결정을 대신하지 않습니다. 보존기간과 처분은 「공공기록물 관리에 관한 법률」과 기록관리기준표 작성 지침을 옮긴 것이고, 기관의 규정이 다른 값을 두면 그 값이 우선입니다. 이 페이지는 감사나 인사 평가가 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}행`,
    identNote: (n) => `${NF.format(n)}행`,
    identEmpty: "조건에 맞는 행이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}행을 보여 줍니다. “구조”는 ID·이름·정책영역·담당부서가 빠진 행, “명명·정의”는 이름이 포괄어·짧은 이름이거나 정의가 부실한 행, “보존·처분”은 보존기간이나 처분이 없거나 어긋난 행, “중복·검토”는 비슷한 과제이거나 검토가 2년을 넘긴 행입니다.` : "—"),
    band: {
      ready: "고시할 수 있는 기준표 — 남은 것은 2년 뒤 검토",
      partial: "빈 자리가 있는 기준표 — 보존기간과 정의부터",
      poor: "보존기간을 걸지 못한 기준표 — 처분 심의 전에 다시 짜야",
    },
    verdict: { structure: "구조 없음", naming: "명명", definition: "정의 없음", retention: "보존기간 없음", disposal: "처분 어긋남", review: "검토 지남", clear: "정상" },
    covCell: (a, b) => `${NF.format(b)} / ${NF.format(a)}`,
    countCell: (n) => (n ? `${NF.format(n)}건` : "0"),
    noDate: "—",
    nameState: { generic: "포괄어", short: "짧음", long: "김", code: "코드", ok: "정상", none: "—" },
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} unit tasks · retention ${NF.format(s.stats.withRetention)} · similar ${NF.format(s.stats.similarRows)} · review overdue ${NF.format(s.stats.stale)} · rules ${s.ruleDate}`,
    empty: "Waiting for a unit task ledger.",
    noDoc: "No ledger to check.",
    badHeader: "No unit task name (or task ID) column was found in the header. Put the column names on the first line.",
    emptyTable: "The ledger has no readable row.",
    scoreNote: (v) => `rules ${v} · 8 signals`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is publishing this schedule and checking the same table again in two years.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      id_missing: { title: (d) => `${NF.format(d.n)} unit tasks have no ID`, text: () => `Without an ID, a revision counts the same task twice, and after disposition nobody can tell which task it was.` },
      name_missing: { title: (d) => `${NF.format(d.n)} rows have no name`, text: () => `A row with an ID and no name cannot be recognised. Write the name the unit actually uses.` },
      domain_missing: { title: (d) => `${NF.format(d.n)} unit tasks sit under no function`, text: (d) => `${d.sample ? `“${d.sample}” and others — ` : ""}no policy area. A task outside the classification is effectively missing from the schedule.` },
      dept_missing: { title: (d) => `${NF.format(d.n)} unit tasks name no unit`, text: () => `With no unit, the records produced under the task have no accountable owner.` },
      dup_id: { title: (d) => `The same ID appears on ${NF.format(d.n)} rows`, text: (d) => `ID “${d.sample || "—"}” appears more than once. Check whether a revision duplicated a number.` },
      name_generic: { title: (d) => `${NF.format(d.n)} names are only catch-alls`, text: (d) => `“${d.sample || "—"}” — under such a name different kinds of work pile into one file. Name the work it actually holds.` },
      name_short: { title: (d) => `${NF.format(d.n)} names are too short`, text: (d) => `“${d.sample || "—"}” — the name does not say what the work is. Put what is received and what is left in the name.` },
      name_long: { title: (d) => `${NF.format(d.n)} names are too long`, text: (d) => `“${d.sample || "—"}” — over 40 characters, it is cut in lists and hard to use as a file title.` },
      name_code: { title: (d) => `${NF.format(d.n)} names carry codes`, text: (d) => `“${d.sample || "—"}” — a bracketed code or project number is inside the name. Move the code to the note.` },
      name_dup: { title: (d) => `The same name appears on ${NF.format(d.n)} rows`, text: (d) => `“${d.sample || "—"}” appears more than once. If the functions differ, show the function in the name; if it is the same work, merge them.` },
      def_missing: { title: (d) => `${NF.format(d.n)} unit tasks have no definition`, text: () => `Without a definition, nobody can tell what belongs to this task and what does not.` },
      def_thin: { title: (d) => `${NF.format(d.n)} definitions are too short`, text: (d) => `“${d.sample || "—"}” — under 20 characters. Write one sentence on what is received and what record is left.` },
      def_plain: { title: (d) => `${NF.format(d.n)} definitions give no scope`, text: (d) => `“${d.sample || "—"}” — long, but nothing names the record type or the work scope. Say whether documents, electronic records or web pages are produced.` },
      media_missing: { title: (d) => `${NF.format(d.n)} unit tasks name no record type`, text: () => `Without saying whether documents, electronic records or web pages are produced, the format is unknown at transfer or destruction.` },
      media_unknown: { title: () => "Record type not understood", text: (d) => `“${d.sample || "—"}” could not be read. Write document, electronic, web or audiovisual.` },
      basis_missing: { title: (d) => `${NF.format(d.n)} unit tasks give no basis`, text: (d) => `${d.sample ? `“${d.sample}” and others — ` : ""}no law or guidance. Without a basis there is no ground for a retention period either.` },
      basis_generic: { title: () => "Basis does not point to law or guidance", text: (d) => `“${d.sample || "—"}” — name something that can be looked up: an article, a decree, institutional guidance.` },
      retention_missing: { title: (d) => `${NF.format(d.n)} unit tasks have no retention period`, text: (d) => `${d.sample ? `“${d.sample}” and others — ` : ""}retention is blank. The records beneath are then kept forever or deleted at random.` },
      retention_unknown: { title: () => "Retention not understood", text: (d) => `“${d.sample || "—"}” could not be read. Write 1, 3, 5, 10, 30 years, permanent or semi-permanent.` },
      retention_odd: { title: (d) => `${NF.format(d.n)} unit tasks use a non-standard retention`, text: (d) => `“${d.sample || "—"}” is not a standard period. If the institution set it, record the reason in the note.` },
      disposal_missing: { title: (d) => `${NF.format(d.n)} unit tasks have no disposition`, text: () => `Disposition is blank. A retention period without transfer or destruction is half a schedule.` },
      disposal_unknown: { title: () => "Disposition not understood", text: (d) => `“${d.sample || "—"}” could not be read. Write transfer, destroy or retain.` },
      disposal_mismatch: { title: (d) => `${NF.format(d.n)} tasks conflict between retention and disposition`, text: (d) => `“${d.sample || "—"}” — permanent and semi-permanent records are transferred. Marked as destruction only, it must be corrected before publication.` },
      review_missing: { title: (d) => `${NF.format(d.n)} unit tasks have no review date`, text: () => `Without a review date, nobody knows when this retention was judged.` },
      review_unknown: { title: () => "Review date not understood", text: (d) => `“${d.sample || "—"}” could not be read. Write 2026-05-31 or 2026-05.` },
      review_future: { title: (d) => `${NF.format(d.n)} tasks are dated in the future`, text: (d) => `“${d.sample || "—"}” is after the rule date (2026-12-10). A typo or a planned date in the wrong column.` },
      review_stale: { title: (d) => `${NF.format(d.n)} tasks have not been reviewed for over two years`, text: (d) => `The last review is more than two years old (e.g. “${d.sample || "—"}”, ${NF.format(d.gap || 0)} months ago). The organisation may have changed while the retention stayed.` },
      similar_tasks: { title: (d) => `${NF.format(d.n)} pairs look alike`, text: (d) => `Rows ${d.pairs ? d.pairs.join(", ") : "—"} — within one policy area the name fragments overlap by over 70% (“${d.sample || "—"}”). Merge if it is the same work; if not, split the boundary in the definition.` },
      dept_all_one: { title: () => "Almost everything is under one unit", text: (d) => `“${d.sample || "—"}” holds ${NF.format(d.n)} tasks. Check whether the classification became one unit's to-do list.` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is publishing this schedule and checking again in two years.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      structure: "Fill policy area, unit and ID on every row, and check that no ID appears twice. For tasks outside the classification, decide the parent function first.",
      retention: "Decide retention and disposition together: 1, 3, 5, 10, 30 years, permanent or semi-permanent; permanent records are transferred. Send undecided tasks to the disposition review.",
      definition: "Write at least 20 characters covering what is received, by whom, and which record (document, electronic, web) is left. Add the record type.",
      naming: "Replace catch-alls (other, general, tasks) with the real work, and lengthen names under four characters. Merge duplicate names.",
      similarity: "Merge the two tasks or write the boundary into the definitions. When merging, move the files and retention with them.",
      basis: "Name a basis that can be looked up — an article, a decree, institutional guidance. For a task with no basis, first ask why it is kept.",
      disposal: "Permanent and semi-permanent records are transferred; fixed periods are destroyed or transferred. Fix conflicting rows before publication.",
      review: "Record the last review date, and re-judge retention for anything over two years old against today's organisation and work.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} unit tasks of the business function classification were judged on structure, retention, definition, naming, duplication, legal basis, disposition and review (rules ${r.ruleDate}).`,
      `${NF.format(r.stats.withRetention)} tasks carry a retention period, ${NF.format(r.stats.permanent)} of them permanent or semi-permanent. ${NF.format(r.stats.similarPairs)} pairs of names look alike (${NF.format(r.stats.similarRows)} rows), ${NF.format(r.stats.stale)} tasks have not been reviewed for over two years, and ${NF.format(r.stats.generic)} names are catch-alls.`,
      `${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average row scores ${d1(r.stats.avgRow)} and the weakest row is ${r.stats.worst ? `#${r.stats.worst.i} “${r.stats.worst.title}” at ${d1(r.stats.worst.score)}` : "—"}.`,
      `The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `This tool counts what the ledger says. It does not judge how the work is actually processed or whether the retention is right, and does not decide disposition. Retention and disposition follow the Public Records Management Act and the records management baseline guidance; where institutional rules set another value, that value prevails. This page is not an audit or a staff appraisal.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} rows`,
    identNote: (n) => `${NF.format(n)} rows`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. “Structure” is a row missing ID, name, policy area or unit; “Naming or definition” a catch-all or short name, or a thin definition; “Retention” a missing or conflicting retention or disposition; “Duplication or review” a similar task or a review over two years old.` : "—"),
    band: {
      ready: "A schedule that can be published — what remains is the two-year review",
      partial: "A schedule with blanks — start with retention and definitions",
      poor: "A schedule without retention — rebuild it before the disposition review",
    },
    verdict: { structure: "no structure", naming: "naming", definition: "no definition", retention: "no retention", disposal: "disposition conflict", review: "review overdue", clear: "clear" },
    covCell: (a, b) => `${NF.format(b)} / ${NF.format(a)}`,
    countCell: (n) => (n ? `${NF.format(n)}` : "0"),
    noDate: "—",
    nameState: { generic: "catch-all", short: "short", long: "long", code: "code", ok: "ok", none: "—" },
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows", "#k-similar", "#k-stale"]) $(id).textContent = "0";
  $("#k-retention").textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-retention").textContent = t.covCell(r.stats.rows, r.stats.withRetention);
  $("#k-similar").textContent = t.countCell(r.stats.similarRows);
  $("#k-stale").textContent = t.countCell(r.stats.stale);
}

function flagsOf(row, similarSet) {
  const c = classifyRow(row);
  return {
    structure: !c.hasId || !c.hasName || !c.hasDomain || !c.hasDept,
    naming: c.names.state !== "ok" || c.def === "none" || c.def === "thin",
    retention: c.retention.kind === "none" || c.retention.kind === "unknown" || c.disposal.kind === "none" || c.consistency === "mismatch",
    similar: similarSet.has(row.i) || c.stale || c.review.kind === "none",
  };
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const similarSet = new Set();
  for (const f of r.findings) if (f.code === "similar_tasks") for (const p of (f.data.pairs || [])) p.split("·").forEach((x) => similarSet.add(Number(x)));
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : flagsOf(row, similarSet)[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const verdict = rowVerdict(row);
    const c = classifyRow(row);
    const who = clip(row.nameRaw || row.id || "—", 24);
    const retention = row.retentionRaw ? clip(row.retentionRaw, 10) : t.noDate;
    const review = row.reviewRaw ? clip(row.reviewRaw, 12) : t.noDate;
    const naming = t.nameState[c.names.state] || c.names.state;
    const cells = [
      [who, ""],
      [retention, c.retention.kind === "none" || c.retention.kind === "unknown" ? "bad" : ""],
      [review, c.review.kind === "none" || c.review.kind === "unknown" || c.stale ? "bad" : ""],
      [naming, c.names.state === "ok" ? "" : "bad"],
      [t.verdict[verdict] || verdict, verdict === "clear" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    const n = t.next[s.key];
    next.textContent = typeof n === "function" ? n(r) : n;
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Unit task schedule — Brmcheck" : "업무기능분류 단위과제 대장 — Brmcheck"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("brmcheck-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("brmcheck-schedule.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
