/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = {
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
"업무기능분류(BRM) 단위과제 대장을 여덟 신호와 견줍니다. 정책영역과 기능, 단위과제의 이름과 정의, 법령 근거, 보존기간과 처분, 같은 기능에 두 번 만들어진 비슷한 과제, 마지막 검토일이 비어 있는 자리를 행 번호로 먼저 짚습니다. 단위과제는 한 사람이 한 번에 처리하는 업무의 단위이고, 기록물철과 건이 여기에 묶입니다. 기준표를 고시하기 전에, 또는 다음 해 기준표를 정비하기 전에 한 번 돌려 보세요. 대장은 저장되지도 전송되지도 않습니다.": "Brmcheck compares a business function classification (BRM) unit task ledger against eight signals. It first points, row by row, to what is blank — policy area and function, the task's name and definition, its legal basis, retention and disposition, look-alike jobs built twice in one function, and a last review date that has gone stale. A unit task is the smallest piece of work one person handles at a time, and the files and items of records hang from it. Run it before publishing the schedule, or before revising next year's. The ledger is neither stored nor sent.",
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
"머리글 한 줄과 단위과제 한 건당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 보존기간은": "One header line and one line per unit task. Commas and tabs are both read, and a spreadsheet table can be pasted in. Write retention as",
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
"대장 파일 고르기": "Choose a ledger file",
"표본 — 보존기간을 걸지 못한 대장": "Sample — a ledger without retention",
"표본 — 고시할 수 있는 대장": "Sample — a schedule ready to publish",
"판정하기": "Judge",
"비우기": "Clear",
"업무기능분류 단위과제·보존기간 대장": "Business function classification unit task and retention ledger",
"머리글 예 — 단위과제ID, 단위과제명, 정책영역, 담당부서, 정의, 근거, 보존기간, 처분, 기록유형, 검토일, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — Task ID, Unit task, Function, Unit, Definition, Basis, Retention, Disposition, Record type, Reviewed, Note. Column names may differ, and missing columns are skipped.",
"02 — 판정": "02 — Verdict",
"이 기준표로 처분을 고시할 수 있는가": "Can this schedule be published for disposition?",
"여덟 신호는 각각 다른 질문을 합니다. 구조는 어느 기능 아래에 붙은 과제인지, 명명은 이름만 보고 업무를 알 수 있는지, 정의는 범위와 기록 유형을 담았는지, 근거는 법령·지침을 가리키는지, 보존기간은 표준 값으로 정해졌는지, 처분은 보존기간과 어긋나지 않는지, 유사·중복은 같은 일을 두 번 만들지 않았는지, 검토는 2년 안에 다시 보았는지입니다. 각 신호는 그 신호에 걸린 행의 비율만큼 점수를 잃습니다.": "Each of the eight signals asks a different question. Structure: which function does the task hang from? Naming: can the work be told from the name? Definition: does it cover scope and record type? Basis: does it point to a law or guidance? Retention: is it a standard period? Disposition: does it conflict with retention? Duplication: was the same job built twice? Review: has it been looked at within two years? Each signal loses points in proportion to the rows it catches.",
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
"막대 하나가 단위과제 한 건이고, 길이는 그 행에 구조·명명·정의·근거·보존기간·처분·검토가 얼마나 붙었는지입니다. 점수가 낮은 행은 “아직 보존기간을 걸 수 없는 과제”입니다. 보존기간이 빈 과제부터 채우면 기준표를 고시할 수 있습니다.": "Each bar is one unit task, and its length is how much structure, naming, definition, basis, retention, disposition and review that row carries. A low row is a task that cannot yet carry a retention period. Fill the rows without retention first, and the schedule can be published.",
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
"점수를 가장 많이 잃은 신호부터 정합니다. 보존기간이 빈 과제는 처분 심의에 올리고, 정의가 짧은 과제는 범위와 기록 유형을 채우며, 비슷한 두 과제는 하나로 합치거나 경계를 정의로 나눕니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 수가 어떻게 움직이는지 남기면, 다음 기준표 정비에서 같은 자리를 반복하지 않습니다.": "Start with the signal that lost the most. Send tasks without retention to the disposition review, fill scope and record type into short definitions, and merge the two look-alike tasks or split their boundary in the definitions. After fixing, run the same ledger again and record how the score and the count of findings moved, so the next revision does not repeat the same gap.",
"확인 목록": "Checklist",
"05 — 보고서": "05 — Report",
"숫자에 조건을 붙여": "Numbers with their conditions",
"몇 건 가운데 몇 건인지, 어떤 기준으로 보았는지를 함께 적습니다. 이 보고서는 담당자의 업무를 평가하지 않고, 기준표를 고시하기 전에 다시 볼 자리를 정리할 뿐입니다.": "Write how many out of how many, and against what rules. This report does not appraise the staff; it lists what to look at again before publishing the schedule.",
"문장 복사": "Copy sentences",
"Markdown 저장": "Save Markdown",
"CSV 저장": "Save CSV",
"인쇄 · PDF": "Print · PDF",
"06 — 기준": "06 — Rules",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, what is not",
"단위과제가 왜 단위인가": "Why the unit task is the unit",
"「공공기록물 관리에 관한 법률」은 기록물을 업무와 관련하여 생산하거나 접수한 모든 형태의 기록정보 자료로 정의하고(제3조제2호), 기록물의 분류와 보존기간 책정을 기록관리의 첫 단계로 둡니다(제19조①). 기록관리기준표는 기관의 업무를 업무기능분류(BRM)로 나누고, 단위과제마다 보존기간과 처분을 붙여 고시합니다. 단위과제는 한 사람이 한 번에 처리하는 업무의 단위이고, 기록물철과 건이 여기에 묶이므로, 이름과 정의가 흔들리면 그 아래 모든 기록물의 처분이 흔들립니다.": "The Public Records Management Act defines a record as any form of record information produced or received in the course of work (art. 3(2)), and places classification and retention appraisal at the first step of records management (art. 19(1)). The records management baseline divides the institution's work by business function classification and publishes a retention period and disposition for each unit task. A unit task is the piece of work one person handles at a time, and the files and items hang from it, so if its name and definition drift, the disposition of every record beneath drifts with them.",
"명명과 정의를 어떻게 보는가": "How naming and definitions are read",
"이름은": "A name made only of ",
"기타": "other",
"일반": "general",
"업무": "tasks",
"같은 포괄어만으로 된 것을 명명 실패로, 2~3글자짜리 이름을 너무 짧은 이름으로 봅니다. 정의는 20자를 넘고 업무 범위나 기록 유형(문서·전자·웹·시설·계약 등)을 담아야 하며, 그렇지 않으면 짧거나 범위가 없는 정의로 남깁니다. 이 판정은 이름과 정의의 글자만 보며, 그 업무가 실제로 어떻게 처리되는지는 보지 않습니다.": " is a naming failure, and a two- or three-character name is too short. A definition must run over 20 characters and name the work scope or record type (document, electronic, web, facility, contract); otherwise it is left as short or without scope. This judgement reads only the text of names and definitions, not how the work is actually done.",
"보존기간·처분·중복·검토": "Retention, disposition, duplication, review",
"보존기간은 1·3·5·10·30년과 영구·준영구를 표준으로 보고, 그 밖의 값은 기관이 정한 값일 수 있으므로 낮음으로만 표시합니다. 영구·준영구인데 처분이 폐기로만 적혀 있으면 어긋남으로 잡습니다. 같은 정책영역 안에서 이름의 두 글자 조각이 70% 넘게 겹치는 두 과제는 유사·중복으로 봅니다. 마지막 검토일이 2년을 넘으면 검토 지남으로 남깁니다. 실제 보존기간과 처분은 기록물평가심의회 등 기관 절차를 거쳐야 하며, 이 도구는 그 판단을 대신하지 않습니다.": "Retention is read against 1, 3, 5, 10 and 30 years, permanent and semi-permanent; any other value may be an institutional decision, so it is marked low only. A permanent record marked for destruction only is a conflict. Within one policy area, two tasks whose names share more than 70% of their two-character fragments are treated as duplicates. A last review more than two years old is left as overdue. Actual retention and disposition must go through the institution's own procedure, such as the records appraisal committee; this tool does not replace that judgment.",
"낮은 점수는 “이 기준표로 처분을 고시해도 되는지 다시 보라”는 뜻입니다. 기관마다 기능 분류의 깊이와 단위과제를 만드는 방식이 달라 해당하지 않는 열이 있을 수 있습니다. 그때는 그 열을 빼고 기관의 기준으로 다시 보아야 합니다. 이 페이지는 감사나 인사 평가가 아닙니다.": "A low score means “look again at whether this schedule can carry a disposition decision”. Institutions differ in how deep their function classification goes and how they build unit tasks, so some columns may not apply; drop those and judge by the institution's own rules. This page is not an audit or a staff appraisal.",
"업무기능분류(BRM) 단위과제 대장을 여덟 신호와 견주어, 계층·명명·정의·근거·보존기간·처분·중복·검토의 빈 자리를 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that compares a business function classification unit task ledger against eight signals and points, row by row, to blanks in hierarchy, naming, definition, basis, retention, disposition, duplication and review. The ledger is neither stored nor sent anywhere.",
"바닥글 링크": "Footer links",
"GitHub 저장소": "GitHub repository",
"사용 안내": "Guide",
"MIT 라이선스": "MIT licence",
"만든 사람": "Made by",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data",
"버전": "Version",
"· 외부 CDN 0 · 정적 페이지": "· zero external CDN · static page"
};
  var RULES = [];
  var TITLE_EN = "Brmcheck — can this unit task carry a retention period?";
  var META_EN = {"og:locale": "en_US", "og:title": "Can this unit task carry a retention period?", "og:description": "Hierarchy, naming, definitions, retention, disposition, duplicates, review. A unit task ledger's blanks, row by row. Never sent.", "twitter:title": "Brmcheck — can this unit task carry a retention period?", "twitter:description": "Catch-all names, tasks without retention, the same job built twice. Judge the schedule before it is published.", "og:image:alt": "Brmcheck screen — eight signals on a unit task schedule"};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
