/* 표본 — 가상 기관(한빛시청 기록관)의 가상 업무기능분류(BRM) 단위과제·보존기간 대장입니다.
   단위과제명·담당자는 표본을 위해 지어낸 값이며 실존 기관·인물과 관계가 없습니다.
   기준일은 2026-12-10입니다. */

const BAD_KO = `단위과제ID,단위과제명,정책영역,담당부서,정의,근거,보존기간,처분,기록유형,검토일,비고
B-01,민원 접수 처리,민원서비스,민원과,민원을 접수하고 접수 결과를 문서로 통보하는 업무,민원 처리에 관한 법률,5년,폐기,문서,2026-05-31,
B-02,민원 상담,민원서비스,민원과,상담,,,폐기,문서,2024-01-10,
B-03,기타 업무,,총무과,,,,폐기,문서,,
B-04,인사 기록 관리,인사,총무과,공무원의 임용과 징계에 관한 문서를 관리하는 업무,지방공무원법,영구,폐기,문서,2026-06-30,
B-05,급여 지급,인사,총무과,보수를 산정해 지급하는 업무,지방공무원 보수규정,,이관,전자,,
B-06,계약 관리,재정,재무과,계약 업무,지방자치단체 계약법,,이관,문서,2026-02-28,
B-07,물품 구매,재정,재무과,물품 구매 요청과 검수 결과를 관리하는 업무,지방계약법,5년,폐기,문서,2026-04-30,
B-08,물품 구매 관리,재정,재무과,물품 구매 요청과 검수 결과를 관리하는 업무,지방계약법,,폐기,문서,2026-01-31,
B-09,시설 점검,,시설과,,,,폐기,문서,,
B-10,게시물,홍보,홍보과,홈페이지 운영,정보공개법,,이관,웹,2026-08-31,
B-11,이관,기록관리,,기록물 이관,공공기록물법,,,문서,2025-11-30,
B-12,단위과제 정비,기록관리,,, ,,폐기,문서,,
`;

const CLEAN_KO = `단위과제ID,단위과제명,정책영역,담당부서,정의,근거,보존기간,처분,기록유형,검토일,비고
B-01,민원 접수 처리,민원서비스,민원과,민원을 접수하고 접수 결과를 문서로 통보하는 업무,민원 처리에 관한 법률,5년,폐기,문서,2026-05-31,
B-02,민원 상담 기록,민원서비스,민원과,민원 상담의 내용과 처리 결과를 기록한 상담 이력 관리 업무,민원 처리에 관한 법률,5년,폐기,문서,2026-05-31,
B-03,민원 서식 관리,민원서비스,민원과,민원 서식의 제정과 개정 이력을 관리하는 업무,민원 처리에 관한 법률,5년,폐기,문서,2026-07-31,
B-04,인사 임용 기록,인사,총무과,공무원의 임용과 전보에 관한 문서를 관리하는 업무,지방공무원법,영구,이관,문서,2026-06-30,
B-05,인사 징계 기록,인사,총무과,공무원 징계의 의결과 집행에 관한 문서를 관리하는 업무,지방공무원법,10년,이관,문서,2026-06-30,
B-06,급여 지급,인사,총무과,보수와 수당을 산정해 지급한 내역을 관리하는 업무,지방공무원 보수규정,10년,이관,전자,2026-03-31,
B-07,계약 체결 관리,재정,재무과,물품과 용역 계약의 체결 과정을 관리하는 업무,지방자치단체 계약법,10년,이관,문서,2026-02-28,
B-08,계약 검사 관리,재정,재무과,계약 이행의 검사와 대금 지급을 관리하는 업무,지방자치단체 계약법,10년,이관,문서,2026-02-28,
B-09,예산 편성 관리,재정,재무과,본예산과 추경 예산의 편성 자료를 관리하는 업무,지방재정법,10년,이관,문서,2026-11-30,
B-10,물품 구매,재정,재무과,물품 구매 요청과 검수 결과를 관리하는 업무,지방계약법,5년,폐기,문서,2026-04-30,
B-11,시설 안전 점검,시설,시설과,시설물 안전 점검 결과와 보수 이력을 관리하는 업무,시설물안전법,3년,폐기,문서,2026-07-31,
B-12,시설 공사 관리,시설,시설과,시설 공사의 발주와 준공 검사를 관리하는 업무,건설기술진흥법,10년,이관,문서,2026-09-30,
B-13,홈페이지 게시물,홍보,홍보과,홈페이지 게시물의 등록과 삭제 이력을 관리하는 업무,정보공개법,5년,이관,웹,2026-08-31,
B-14,보도자료 배포,홍보,홍보과,보도자료의 작성과 배포 결과를 관리하는 업무,공공기관 정보공개법,3년,폐기,문서,2026-08-31,
B-15,기록물 이관,기록관리,기록관,기록물을 기록관으로 이관하고 검수하는 업무,공공기록물법,영구,이관,문서,2026-11-15,
B-16,단위과제 정비,기록관리,기록관,업무기능분류와 보존기간을 정비하는 업무,공공기록물법,준영구,이관,문서,2026-12-01,
`;

const BAD_EN = `Task ID,Unit task,Function,Unit,Definition,Basis,Retention,Disposition,Record type,Reviewed,Note
B-01,Civil service intake,Civil service,Civil affairs,Receiving civil applications and notifying the result in writing,Civil Service Act,5 years,Destroy,Document,2026-05-31,
B-02,Civil consultation,Civil service,Civil affairs,Consultation,,,Destroy,Document,2024-01-10,
B-03,Other tasks,,General affairs,,,,Destroy,Document,,
B-04,Personnel records,Personnel,General affairs,Managing documents on appointment and discipline of officials,Local Public Officials Act,Permanent,Destroy,Document,2026-06-30,
B-05,Payroll,Personnel,General affairs,Pay work,Local Public Officials Remuneration Rules,,Transfer,Electronic,,
B-06,Contract management,Finance,Finance,Contract work,Local Contract Act,,Transfer,Document,2026-02-28,
B-07,Goods purchase,Finance,Finance,Managing purchase requests and inspection results,Local Contract Act,5 years,Destroy,Document,2026-04-30,
B-08,Goods purchase management,Finance,Finance,Managing purchase requests and inspection results,Local Contract Act,,Destroy,Document,2026-01-31,
B-09,Facility inspection,,Facilities,,,,Destroy,Document,,
B-10,Web,Communications,Communications,Website operation,Information Disclosure Act,,Transfer,Web,2026-08-31,
B-11,Move,Records,,Records transfer,Public Records Act,,,Document,2025-11-30,
B-12,Unit task maintenance,Records,,, ,,Destroy,Document,,
`;

const CLEAN_EN = `Task ID,Unit task,Function,Unit,Definition,Basis,Retention,Disposition,Record type,Reviewed,Note
B-01,Civil service intake,Civil service,Civil affairs,Receiving civil applications and notifying the result in writing,Civil Service Act,5 years,Destroy,Document,2026-05-31,
B-02,Civil consultation records,Civil service,Civil affairs,Consultation content and outcomes kept as consultation history,Civil Service Act,5 years,Destroy,Document,2026-05-31,
B-03,Civil service forms,Civil service,Civil affairs,Enactment and revision history of civil service forms,Civil Service Act,5 years,Destroy,Document,2026-07-31,
B-04,Personnel appointment records,Personnel,General affairs,Documents on appointment and transfer of officials,Local Public Officials Act,Permanent,Transfer,Document,2026-06-30,
B-05,Personnel discipline records,Personnel,General affairs,Documents on decisions and enforcement of discipline,Local Public Officials Act,10 years,Transfer,Document,2026-06-30,
B-06,Payroll,Personnel,General affairs,Remuneration and allowances paid with payment records,Local Public Officials Remuneration Rules,10 years,Transfer,Electronic,2026-03-31,
B-07,Contract award management,Finance,Finance,Award process of goods and service contracts,Local Contract Act,10 years,Transfer,Document,2026-02-28,
B-08,Contract inspection management,Finance,Finance,Inspection of contract performance and payment,Local Contract Act,10 years,Transfer,Document,2026-02-28,
B-09,Budget formulation management,Finance,Finance,Formulation papers for the main and supplementary budgets,Local Finance Act,10 years,Transfer,Document,2026-11-30,
B-10,Goods purchase,Finance,Finance,Purchase requests and inspection results for goods,Local Contract Act,5 years,Destroy,Document,2026-04-30,
B-11,Facility safety inspection,Facilities,Facilities,Safety inspection results and repair history of facilities,Facility Safety Act,3 years,Destroy,Document,2026-07-31,
B-12,Facility construction management,Facilities,Facilities,Ordering and completion inspection of facility works,Construction Technology Act,10 years,Transfer,Document,2026-09-30,
B-13,Website posts,Communications,Communications,Registration and deletion history of website posts,Information Disclosure Act,5 years,Transfer,Web,2026-08-31,
B-14,Press release distribution,Communications,Communications,Writing and distributing press releases,Public Information Act,3 years,Destroy,Document,2026-08-31,
B-15,Records transfer,Records,Records,Transferring and inspecting records to the archives,Public Records Act,Permanent,Transfer,Document,2026-11-15,
B-16,Unit task maintenance,Records,Records,Maintaining the business function classification and retention,Public Records Act,Semi-permanent,Transfer,Document,2026-12-01,
`;

export const SAMPLE_BAD_KO = BAD_KO;
export const SAMPLE_CLEAN_KO = CLEAN_KO;
export const SAMPLE_BAD_EN = BAD_EN;
export const SAMPLE_CLEAN_EN = CLEAN_EN;

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? CLEAN_EN : CLEAN_KO;
  return en ? BAD_EN : BAD_KO;
}
