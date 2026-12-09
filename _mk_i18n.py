#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""index.html 의 한국어 문자열과 영어판을 맞춰 data/i18n-pairs.json 과 i18n.js 를 만든다.

사용법: python3 _mk_i18n.py          (누락 키를 보고)
        python3 _mk_i18n.py --write  (파일 두 개를 쓴다)
"""
from __future__ import annotations

import json
import pathlib
import re
import sys
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent
HTML = (ROOT / "index.html").read_text(encoding="utf-8")

K = {
"Brmcheck — 이 단위과제, 보존기간을 걸 수 있는가": "Brmcheck — can this unit task carry a retention period?",
"단위과제 대장 넣기로 바로 가기": "Skip to the unit task ledger",
"Brmcheck 홈": "Brmcheck home",
"업무기능분류 단위과제 점검": "Unit task schedule check",
"주요 섹션": "Main sections",
"대장": "Ledger",
"판정": "Verdict",
"과제별": "By task",
"할 일": "To do",
"보고서": "Report",
"기준": "Rules",
"이 단위과제,": "This unit task —",
"보존기간을 걸 수 있는가": "can it carry a retention period?",
"업무기능분류(BRM) 단위과제 대장을 여덟 신호와 견줍니다. 정책영역과 기능, 단위과제의 이름과 정의, 법령 근거, 보존기간과 처분, 같은 기능에 두 번 만들어진 비슷한 과제, 마지막 검토일이 비어 있는 자리를 행 번호로 먼저 짚습니다. 단위과제는 한 사람이 한 번에 처리하는 업무의 단위이고, 기록물철과 건이 여기에 묶입니다. 기준표를 고시하기 전에, 또는 다음 해 기준표를 정비하기 전에 한 번 돌려 보세요. 대장은 저장되지도 전송되지도 않습니다.":
  "Brmcheck compares a business function classification (BRM) unit task ledger against eight signals. It first points, row by row, to what is blank — policy area and function, the task's name and definition, its legal basis, retention and disposition, look-alike jobs built twice in one function, and a last review date that has gone stale. A unit task is the smallest piece of work one person handles at a time, and the files and items of records hang from it. Run it before publishing the schedule, or before revising next year's. The ledger is neither stored nor sent.",
"바로 판정하기": "Try the sample",
"내 대장 넣기": "Check my own ledger",
"판정 기준": "How it judges",
"표본 단위과제": "sample unit tasks",
"판정 신호": "signals",
"표준 보존기간": "standard periods",
"전송": "sent",
"표본 업무기능분류 단위과제 대장 판정 요약": "Sample unit task ledger, verdict summary",
"표본 · 한빛시청 2026년 단위과제 대장": "Sample · Hanbit City Hall, 2026 unit task ledger",
"12행 · 11열": "12 rows · 11 columns",
"지적 13건": "13 findings",
"정책영역별 단위과제 수 — 재정 3 · 민원서비스 2 · 인사 2 · 기록관리 2 · 홍보 1 · 미지정 2": "Unit tasks by policy area — finance 3, civil service 2, personnel 2, records 2, communications 1, unassigned 2",
"민원서비스": "Civil service",
"인사": "Personnel",
"재정": "Finance",
"홍보": "Communications",
"기록관리": "Records",
"미지정": "Unassigned",
"단위과제": "Unit task",
"보존": "Retention",
"기타 업무": "Other tasks",
"명명": "Naming",
"시설 점검": "Facility inspection",
"정의 없음": "No definition",
"이관": "Transfer",
"보존기간 없음": "No retention",
"유사·중복": "Duplication",
"검토 지남": "Review overdue",
"01 — 대장": "01 — Ledger",
"단위과제마다 한 줄이면 됩니다": "One line per unit task is enough",
"머리글 한 줄과 단위과제 한 건당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 보존기간은":
  "One header line and one line per unit task. Commas and tabs are both read, and a spreadsheet table can be pasted in. Write retention as",
"1년": "1 year",
"3년": "3 years",
"5년": "5 years",
"10년": "10 years",
"30년": "30 years",
"영구": "permanent",
"준영구": "semi-permanent",
", 처분은": ", disposition as",
"폐기": "destroy",
"존안": "retain",
", 검토일은": ", and the review date as",
"처럼 적으세요. 정의가": ". A definition must run over",
"20자": "20 characters",
"를 넘고 업무 범위를 담아야 하며, 같은 정책영역의 이름이": " and cover the work scope; where two names in one policy area share",
"2글자 조각": "two-character fragments",
"으로 크게 겹치면 유사·중복으로 잡습니다. 대장은 브라우저 안에서만 읽습니다.": " heavily, they are flagged as duplicates. The ledger is read only inside the browser.",
"업무기능분류(BRM) 단위과제·보존기간 대장": "Business function classification (BRM) unit task and retention ledger",
"업무기능분류 단위과제·보존기간 대장": "Business function classification unit task and retention ledger",
"대장 파일 고르기": "Choose a ledger file",
"표본 — 보존기간을 걸지 못한 대장": "Sample — a ledger without retention",
"표본 — 고시할 수 있는 대장": "Sample — a schedule ready to publish",
"판정하기": "Judge",
"비우기": "Clear",
"머리글 예 — 단위과제ID, 단위과제명, 정책영역, 담당부서, 정의, 근거, 보존기간, 처분, 기록유형, 검토일, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.":
  "Header example — Task ID, Unit task, Function, Unit, Definition, Basis, Retention, Disposition, Record type, Reviewed, Note. Column names may differ, and missing columns are skipped.",
"02 — 판정": "02 — Verdict",
"이 기준표로 처분을 고시할 수 있는가": "Can this schedule be published for disposition?",
"여덟 신호는 각각 다른 질문을 합니다. 구조는 어느 기능 아래에 붙은 과제인지, 명명은 이름만 보고 업무를 알 수 있는지, 정의는 범위와 기록 유형을 담았는지, 근거는 법령·지침을 가리키는지, 보존기간은 표준 값으로 정해졌는지, 처분은 보존기간과 어긋나지 않는지, 유사·중복은 같은 일을 두 번 만들지 않았는지, 검토는 2년 안에 다시 보았는지입니다. 각 신호는 그 신호에 걸린 행의 비율만큼 점수를 잃습니다.":
  "Each of the eight signals asks a different question. Structure: which function does the task hang from? Naming: can the work be told from the name? Definition: does it cover scope and record type? Basis: does it point to a law or guidance? Retention: is it a standard period? Disposition: does it conflict with retention? Duplication: was the same job built twice? Review: has it been looked at within two years? Each signal loses points in proportion to the rows it catches.",
"대장 점수": "Ledger score",
"높음": "High",
"보통": "Medium",
"낮음": "Low",
"여덟 신호": "Eight signals",
"발견한 것": "What was found",
"심각도 필터": "Severity filter",
"전체": "All",
"03 — 과제별": "03 — By task",
"어느 과제부터 손볼까": "Which task gets fixed first",
"막대 하나가 단위과제 한 건이고, 길이는 그 행에 구조·명명·정의·근거·보존기간·처분·검토가 얼마나 붙었는지입니다. 점수가 낮은 행은 “아직 보존기간을 걸 수 없는 과제”입니다. 보존기간이 빈 과제부터 채우면 기준표를 고시할 수 있습니다.":
  "Each bar is one unit task, and its length is how much structure, naming, definition, basis, retention, disposition and review that row carries. A low row is a task that cannot yet carry a retention period. Fill the rows without retention first, and the schedule can be published.",
"행별 완성도": "Row completeness",
"90점 이상": "90 or above",
"75–90점": "75–90",
"75점 미만": "Below 75",
"보존기간 있음": "With retention",
"단위과제·보존·검토·명명": "Task, retention, review, naming",
"문제 유형 필터": "Issue filter",
"구조": "Structure",
"명명·정의": "Naming",
"보존·처분": "Retention",
"중복·검토": "Duplicate or review",
"보존기간": "Retention period",
"검토일": "Reviewed",
"04 — 할 일": "04 — To do",
"이번에 바꿀 세 가지": "Three things to change",
"점수를 가장 많이 잃은 신호부터 정합니다. 보존기간이 빈 과제는 처분 심의에 올리고, 정의가 짧은 과제는 범위와 기록 유형을 채우며, 비슷한 두 과제는 하나로 합치거나 경계를 정의로 나눕니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 수가 어떻게 움직이는지 남기면, 다음 기준표 정비에서 같은 자리를 반복하지 않습니다.":
  "Start with the signal that lost the most. Send tasks without retention to the disposition review, fill scope and record type into short definitions, and merge the two look-alike tasks or split their boundary in the definitions. After fixing, run the same ledger again and record how the score and the count of findings moved, so the next revision does not repeat the same gap.",
"확인 목록": "Checklist",
"05 — 보고서": "05 — Report",
"숫자에 조건을 붙여": "Numbers with their conditions",
"몇 건 가운데 몇 건인지, 어떤 기준으로 보았는지를 함께 적습니다. 이 보고서는 담당자의 업무를 평가하지 않고, 기준표를 고시하기 전에 다시 볼 자리를 정리할 뿐입니다.":
  "Write how many out of how many, and against what rules. This report does not appraise the staff; it lists what to look at again before publishing the schedule.",
"문장 복사": "Copy sentences",
"Markdown 저장": "Save Markdown",
"CSV 저장": "Save CSV",
"인쇄 · PDF": "Print · PDF",
"06 — 기준": "06 — Rules",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, what is not",
"단위과제가 왜 단위인가": "Why the unit task is the unit",
"「공공기록물 관리에 관한 법률」은 기록물을 업무와 관련하여 생산하거나 접수한 모든 형태의 기록정보 자료로 정의하고(제3조제2호), 기록물의 분류와 보존기간 책정을 기록관리의 첫 단계로 둡니다(제19조①). 기록관리기준표는 기관의 업무를 업무기능분류(BRM)로 나누고, 단위과제마다 보존기간과 처분을 붙여 고시합니다. 단위과제는 한 사람이 한 번에 처리하는 업무의 단위이고, 기록물철과 건이 여기에 묶이므로, 이름과 정의가 흔들리면 그 아래 모든 기록물의 처분이 흔들립니다.":
  "The Public Records Management Act defines a record as any form of record information produced or received in the course of work (art. 3(2)), and places classification and retention appraisal at the first step of records management (art. 19(1)). The records management baseline divides the institution's work by business function classification and publishes a retention period and disposition for each unit task. A unit task is the piece of work one person handles at a time, and the files and items hang from it, so if its name and definition drift, the disposition of every record beneath drifts with them.",
"명명과 정의를 어떻게 보는가": "How naming and definitions are read",
"이름은": "A name made only of ",
"기타": "other",
"일반": "general",
"업무": "tasks",
"같은 포괄어만으로 된 것을 명명 실패로, 2~3글자짜리 이름을 너무 짧은 이름으로 봅니다. 정의는 20자를 넘고 업무 범위나 기록 유형(문서·전자·웹·시설·계약 등)을 담아야 하며, 그렇지 않으면 짧거나 범위가 없는 정의로 남깁니다. 이 판정은 이름과 정의의 글자만 보며, 그 업무가 실제로 어떻게 처리되는지는 보지 않습니다.":
  " is a naming failure, and a two- or three-character name is too short. A definition must run over 20 characters and name the work scope or record type (document, electronic, web, facility, contract); otherwise it is left as short or without scope. This judgement reads only the text of names and definitions, not how the work is actually done.",
"보존기간·처분·중복·검토": "Retention, disposition, duplication, review",
"보존기간은 1·3·5·10·30년과 영구·준영구를 표준으로 보고, 그 밖의 값은 기관이 정한 값일 수 있으므로 낮음으로만 표시합니다. 영구·준영구인데 처분이 폐기로만 적혀 있으면 어긋남으로 잡습니다. 같은 정책영역 안에서 이름의 두 글자 조각이 70% 넘게 겹치는 두 과제는 유사·중복으로 봅니다. 마지막 검토일이 2년을 넘으면 검토 지남으로 남깁니다. 실제 보존기간과 처분은 기록물평가심의회 등 기관 절차를 거쳐야 하며, 이 도구는 그 판단을 대신하지 않습니다.":
  "Retention is read against 1, 3, 5, 10 and 30 years, permanent and semi-permanent; any other value may be an institutional decision, so it is marked low only. A permanent record marked for destruction only is a conflict. Within one policy area, two tasks whose names share more than 70% of their two-character fragments are treated as duplicates. A last review more than two years old is left as overdue. Actual retention and disposition must go through the institution's own procedure, such as the records appraisal committee; this tool does not replace that judgment.",
"낮은 점수는 “이 기준표로 처분을 고시해도 되는지 다시 보라”는 뜻입니다. 기관마다 기능 분류의 깊이와 단위과제를 만드는 방식이 달라 해당하지 않는 열이 있을 수 있습니다. 그때는 그 열을 빼고 기관의 기준으로 다시 보아야 합니다. 이 페이지는 감사나 인사 평가가 아닙니다.":
  "A low score means “look again at whether this schedule can carry a disposition decision”. Institutions differ in how deep their function classification goes and how they build unit tasks, so some columns may not apply; drop those and judge by the institution's own rules. This page is not an audit or a staff appraisal.",
"업무기능분류(BRM) 단위과제 대장을 여덟 신호와 견주어, 계층·명명·정의·근거·보존기간·처분·중복·검토의 빈 자리를 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.":
  "A static page that compares a business function classification unit task ledger against eight signals and points, row by row, to blanks in hierarchy, naming, definition, basis, retention, disposition, duplication and review. The ledger is neither stored nor sent anywhere.",
"바닥글 링크": "Footer links",
"GitHub 저장소": "GitHub repository",
"사용 안내": "Guide",
"MIT 라이선스": "MIT licence",
"만든 사람": "Made by",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data",
"버전": "Version",
"· 외부 CDN 0 · 정적 페이지": "· zero external CDN · static page",
}

TITLE_EN = "Brmcheck — can this unit task carry a retention period?"
META_EN = {
    "og:locale": "en_US",
    "og:title": "Can this unit task carry a retention period?",
    "og:description": "Hierarchy, naming, definitions, retention, disposition, duplicates, review. A unit task ledger's blanks, row by row. Never sent.",
    "twitter:title": "Brmcheck — can this unit task carry a retention period?",
    "twitter:description": "Catch-all names, tasks without retention, the same job built twice. Judge the schedule before it is published.",
    "og:image:alt": "Brmcheck screen — eight signals on a unit task schedule",
}


class P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.skip = 0
        self.nodes: list[str] = []

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "noscript"):
            self.skip += 1
        for k, v in attrs:
            if k in ("aria-label", "title", "alt", "placeholder") and v and re.search(r"[\uac00-\ud7af]", v):
                self.nodes.append(re.sub(r"\s+", " ", v).strip())

    def handle_endtag(self, tag):
        if tag in ("script", "style", "noscript") and self.skip:
            self.skip -= 1

    def handle_data(self, d):
        if self.skip:
            return
        s = re.sub(r"\s+", " ", d).strip()
        if s and re.search(r"[\uac00-\ud7af]", s):
            self.nodes.append(s)


def main() -> int:
    p = P()
    p.feed(HTML)
    nodes = list(dict.fromkeys(p.nodes))
    missing = [n for n in nodes if n not in K]
    if missing:
        print(f"누락 {len(missing)}개")
        for n in missing:
            print("  -", n)
        return 1

    pairs = {n: K[n] for n in nodes}
    if "--write" not in sys.argv:
        print(f"OK — {len(pairs)} 키")
        return 0

    (ROOT / "data/i18n-pairs.json").write_text(
        json.dumps({"title": TITLE_EN, "meta": META_EN, "dict": pairs}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    body = json.dumps(pairs, ensure_ascii=False, indent=0)
    runtime_src = pathlib.Path("/workspace/_azgroup/yearplan/i18n.js").read_text(encoding="utf-8")
    tail = runtime_src.split('  var SITE_CSS = "";', 1)[1]
    head = """/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = """ + body + """;
  var RULES = [];
  var TITLE_EN = """ + json.dumps(TITLE_EN, ensure_ascii=False) + """;
  var META_EN = """ + json.dumps(META_EN, ensure_ascii=False) + """;
  var SITE_CSS = "";""" + tail
    (ROOT / "i18n.js").write_text(head, encoding="utf-8")
    print(f"wrote i18n.js ({len(pairs)} keys) and data/i18n-pairs.json")
    return 0


if __name__ == "__main__":
    sys.exit(main())
