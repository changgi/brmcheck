import { describe, it, expect } from "vitest";
import {
  analyze, parseCsvLine, parseTable, parseRetention, parseDisposal, parseDate, monthsBefore,
  isStaleReview, isFutureReview, nameState, nameKey, similarity, defState, mediaState,
  hasText, hasLegalBasis, disposalConsistency, classifyRow, rowVerdict, gradeOf, bandOf,
  toCsv, AXES, VERSION, RULE_DATE,
} from "../assets/brmcheck.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

const HEAD = "단위과제ID,단위과제명,정책영역,담당부서,정의,근거,보존기간,처분,기록유형,검토일,비고";
const codes = (r) => r.findings.map((f) => f.code);
const finding = (r, code) => r.findings.find((f) => f.code === code);

const base = {
  id: "B-1", name: "민원 접수 처리", domain: "민원서비스", dept: "민원과",
  definition: "민원을 접수하고 접수 결과를 문서로 통보하는 업무", basis: "민원 처리에 관한 법률",
  retention: "5년", disposal: "폐기", media: "문서", review: "2026-05-31", note: "",
};
const line = (over = {}) => {
  const v = { ...base, ...over };
  return [v.id, v.name, v.domain, v.dept, v.definition, v.basis, v.retention, v.disposal, v.media, v.review, v.note].join(",");
};
const one = (over) => analyze(`${HEAD}\n${line(over)}`);

describe("CSV 읽기", () => {
  it("쉼표와 따옴표를 읽는다", () => {
    expect(parseCsvLine('"민원, 상담",B-01,민원서비스', ",")).toEqual(["민원, 상담", "B-01", "민원서비스"]);
  });
  it("탭도 읽는다", () => {
    expect(parseCsvLine("B-01\t민원 접수 처리\t민원서비스", "\t")).toEqual(["B-01", "민원 접수 처리", "민원서비스"]);
  });
  it("머리글 이름이 조금 달라도 알아본다", () => {
    const t = parseTable("과제ID,과제명,기능,관리부서,정의\nB-1,민원 접수,민원,민원과,민원 접수 업무");
    expect(t.ok).toBe(true);
    expect(t.rows[0].id).toBe("B-1");
    expect(t.rows[0].nameRaw).toBe("민원 접수");
    expect(t.rows[0].domainRaw).toBe("민원");
    expect(t.rows[0].deptRaw).toBe("민원과");
  });
  it("영문 머리글을 읽는다", () => {
    const t = parseTable("Task ID,Unit task,Function,Unit,Definition\nB-1,Civil service intake,Civil service,Civil affairs,Receiving applications");
    expect(t.ok).toBe(true);
    expect(t.rows[0].nameRaw).toBe("Civil service intake");
    expect(t.rows[0].domainRaw).toBe("Civil service");
  });
  it("머리글에 이름도 ID도 없으면 header", () => {
    expect(parseTable("가,나,다\n1,2,3").error).toBe("header");
  });
});

describe("값 해석", () => {
  it("보존기간", () => {
    expect(parseRetention("영구").kind).toBe("permanent");
    expect(parseRetention("준영구").kind).toBe("semi");
    expect(parseRetention("5년")).toMatchObject({ kind: "years", years: 5, standard: true });
    expect(parseRetention("7년")).toMatchObject({ years: 7, standard: false });
    expect(parseRetention("").kind).toBe("none");
  });
  it("처분", () => {
    expect(parseDisposal("이관").kind).toBe("transfer");
    expect(parseDisposal("폐기").kind).toBe("destroy");
    expect(parseDisposal("존안").kind).toBe("keep");
    expect(parseDisposal("이관·폐기").kind).toBe("both");
  });
  it("보존기간과 처분의 어긋남", () => {
    expect(disposalConsistency(parseRetention("영구"), parseDisposal("폐기"))).toBe("mismatch");
    expect(disposalConsistency(parseRetention("영구"), parseDisposal("이관"))).toBe("ok");
    expect(disposalConsistency(parseRetention("5년"), parseDisposal("폐기"))).toBe("ok");
  });
  it("검토일", () => {
    expect(parseDate("2026-05-31")).toMatchObject({ kind: "date", y: 2026, m: 5, d: 31 });
    expect(parseDate("2026.5")).toMatchObject({ kind: "month", m: 5 });
    expect(parseDate("2026년 5월")).toMatchObject({ kind: "month", m: 5 });
    expect(parseDate("2026-13-01").kind).toBe("unknown");
  });
  it("2년이 지났는지 센다", () => {
    expect(monthsBefore({ y: 2026, m: 10 })).toBe(2);
    expect(isStaleReview(parseDate("2024-01"))).toBe(true);
    expect(isStaleReview(parseDate("2025-01"))).toBe(false);
    expect(isFutureReview(parseDate("2027-01"))).toBe(true);
  });
  it("포괄어 이름을 가린다", () => {
    expect(nameState("기타 업무").state).toBe("generic");
    expect(nameState("일반").state).toBe("generic");
    expect(nameState("Other tasks").state).toBe("generic");
    expect(nameState("업무").state).toBe("generic");
  });
  it("짧은 이름과 긴 이름", () => {
    expect(nameState("이관").state).toBe("short");
    expect(nameState("Web").state).toBe("short");
    expect(nameState("민원 접수 처리").state).toBe("ok");
    const long = "가".repeat(45);
    expect(nameState(long).state).toBe("long");
  });
  it("코드가 섞인 이름", () => {
    expect(nameState("[A-01] 민원 접수").state).toBe("code");
  });
  it("정의의 세 상태", () => {
    expect(defState("")).toBe("none");
    expect(defState("상담")).toBe("thin");
    expect(defState("민원을 접수하고 접수 결과를 문서로 통보하는 업무")).toBe("rich");
    expect(defState("가나다라마바사아자차카타파하가나다라마바사아자차")).toBe("plain");
  });
  it("기록유형", () => {
    expect(mediaState("문서")).toBe("ok");
    expect(mediaState("전자")).toBe("ok");
    expect(mediaState("웹")).toBe("ok");
    expect(mediaState("없음")).toBe("none");
    expect(mediaState("기타")).toBe("unknown");
  });
  it("근거가 법령을 가리키는가", () => {
    expect(hasLegalBasis("민원 처리에 관한 법률")).toBe(true);
    expect(hasLegalBasis("Local Contract Act")).toBe(true);
    expect(hasLegalBasis("Local Public Officials Remuneration Rules")).toBe(true);
    expect(hasLegalBasis("업무 관행")).toBe(false);
    expect(hasLegalBasis("")).toBe(false);
  });
});

describe("이름 유사도", () => {
  it("같은 이름은 1", () => {
    expect(similarity("물품 구매", "물품 구매")).toBe(1);
  });
  it("관리·관리 같은 꼬리를 떼고 견준다", () => {
    expect(nameKey("물품 구매 관리")).toBe(nameKey("물품 구매"));
    expect(similarity("물품 구매", "물품 구매 관리")).toBe(1);
    expect(similarity("Goods purchase", "Goods purchase management")).toBe(1);
  });
  it("다른 업무는 낮다", () => {
    expect(similarity("민원 접수 처리", "민원 상담 기록")).toBeLessThan(0.7);
    expect(similarity("시설 안전 점검", "예산 편성 관리")).toBeLessThan(0.5);
  });
  it("빈 이름은 0", () => {
    expect(similarity("", "민원")).toBe(0);
  });
});

describe("표본 판정", () => {
  const bad = analyze(SAMPLE_BAD_KO);
  it("표본은 59.4 D", () => {
    expect(bad.ok).toBe(true);
    expect(bad.score).toBe(59.4);
    expect(bad.grade).toBe("D");
    expect(bad.band).toBe("poor");
  });
  it("지적 13건 · 높음 2 · 보통 11 · 낮음 0", () => {
    expect(bad.findings.length).toBe(13);
    expect(bad.stats.highCount).toBe(2);
    expect(bad.stats.medCount).toBe(11);
    expect(bad.stats.lowCount).toBe(0);
  });
  it("표본 통계", () => {
    expect(bad.stats.rows).toBe(12);
    expect(bad.stats.withRetention).toBe(3);
    expect(bad.stats.similarRows).toBe(2);
    expect(bad.stats.similarPairs).toBe(1);
    expect(bad.stats.stale).toBe(1);
    expect(bad.stats.generic).toBe(1);
    expect(bad.stats.worst.i).toBe(3);
    expect(bad.stats.worst.score).toBe(63);
    expect(bad.stats.avgRow).toBe(81.2);
  });
  it("고시할 수 있는 표본은 100.0 A+ · 지적 0", () => {
    const clean = analyze(SAMPLE_CLEAN_KO);
    expect(clean.score).toBe(100);
    expect(clean.grade).toBe("A+");
    expect(clean.findings.length).toBe(0);
    expect(clean.axes.structure).toBe(18);
    expect(clean.axes.retention).toBe(16);
    expect(clean.stats.similarPairs).toBe(0);
  });
  it("영문 표본도 같은 점수", () => {
    expect(analyze(SAMPLE_BAD_EN).score).toBe(59.4);
    expect(analyze(SAMPLE_CLEAN_EN).score).toBe(100);
  });
  it("여덟 신호의 배점 합은 100", () => {
    expect(AXES).toHaveLength(8);
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
  });
  it("규칙 날짜와 버전", () => {
    expect(RULE_DATE).toBe("2026-12-10");
    expect(VERSION).toBe("1.0.0");
  });
});

describe("지적", () => {
  it("보존기간이 없으면 높음", () => {
    const r = one({ retention: "" });
    expect(finding(r, "retention_missing").severity).toBe("high");
  });
  it("정의가 없으면 높음", () => {
    const r = one({ definition: "" });
    expect(finding(r, "def_missing").severity).toBe("high");
  });
  it("영구인데 폐기면 어긋남", () => {
    const r = one({ retention: "영구", disposal: "폐기" });
    expect(codes(r)).toContain("disposal_mismatch");
  });
  it("포괄어 이름을 잡는다", () => {
    const r = one({ name: "기타 업무" });
    expect(finding(r, "name_generic").severity).toBe("med");
  });
  it("2년 넘은 검토를 잡는다", () => {
    const r = one({ review: "2024-01" });
    expect(finding(r, "review_stale").severity).toBe("med");
    expect(finding(r, "review_stale").data.gap).toBe(35);
  });
  it("정책영역이 비면 잡는다", () => {
    const r = one({ domain: "" });
    expect(codes(r)).toContain("domain_missing");
  });
  it("같은 ID 두 행을 잡는다", () => {
    const r = analyze(`${HEAD}\n${line()}\n${line({ name: "민원 상담 기록" })}`);
    expect(finding(r, "dup_id").rows).toEqual([1, 2]);
  });
  it("같은 영역의 비슷한 두 과제를 잡는다", () => {
    const r = analyze(`${HEAD}\n${line()}\n${line({ id: "B-2", name: "민원 접수 처리 관리", review: "2026-06-30" })}`);
    expect(codes(r)).toContain("similar_tasks");
    expect(finding(r, "similar_tasks").rows).toEqual([2]);
  });
  it("영역이 다르면 유사로 잡지 않는다", () => {
    const r = analyze(`${HEAD}\n${line()}\n${line({ id: "B-2", name: "민원 접수 처리", domain: "인사" })}`);
    expect(codes(r)).not.toContain("similar_tasks");
  });
  it("결과가 미래면 잡는다", () => {
    const r = one({ review: "2027-03" });
    expect(codes(r)).toContain("review_future");
  });
});

describe("행 판정", () => {
  it("온전한 행은 clear", () => {
    const row = parseTable(`${HEAD}\n${line()}`).rows[0];
    expect(rowVerdict(row)).toBe("clear");
  });
  it("보존기간이 없으면 retention", () => {
    const row = parseTable(`${HEAD}\n${line({ retention: "" })}`).rows[0];
    expect(rowVerdict(row)).toBe("retention");
  });
  it("포괄어 이름이면 naming", () => {
    const row = parseTable(`${HEAD}\n${line({ name: "기타 업무" })}`).rows[0];
    expect(rowVerdict(row)).toBe("naming");
  });
  it("검토가 지났으면 review", () => {
    const row = parseTable(`${HEAD}\n${line({ review: "2023-01" })}`).rows[0];
    expect(rowVerdict(row)).toBe("review");
  });
  it("행 점수는 0~100", () => {
    const r = analyze(SAMPLE_BAD_KO);
    for (const row of r.rowScore) {
      expect(row.score).toBeGreaterThanOrEqual(0);
      expect(row.score).toBeLessThanOrEqual(100);
    }
  });
});

describe("내보내기·등급", () => {
  it("CSV 머리글과 행 수", () => {
    const r = analyze(SAMPLE_BAD_KO);
    const csv = toCsv(r, "ko").trim().split("\n");
    expect(csv[0]).toContain("단위과제ID");
    expect(csv.length).toBe(1 + 12);
  });
  it("영문 CSV 머리글", () => {
    const r = analyze(SAMPLE_BAD_EN);
    expect(toCsv(r, "en").split("\n")[0]).toContain("Unit task");
  });
  it("등급 경계", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(85)).toBe("A");
    expect(gradeOf(75)).toBe("B");
    expect(gradeOf(60)).toBe("C");
    expect(gradeOf(59.9)).toBe("D");
    expect(bandOf(90)).toBe("ready");
    expect(bandOf(70)).toBe("partial");
    expect(bandOf(69)).toBe("poor");
  });
  it("행의 성격을 한 번에 읽는다", () => {
    const row = parseTable(`${HEAD}\n${line()}`).rows[0];
    const c = classifyRow(row);
    expect(c.hasId).toBe(true);
    expect(c.retention.kind).toBe("years");
    expect(c.names.state).toBe("ok");
    expect(c.def).toBe("rich");
    expect(c.media).toBe("ok");
    expect(c.consistency).toBe("ok");
  });
});
