import type {
  DeadlineStatus,
  Qualification,
  RequiredDocument,
  ReviewResult,
  Verdict,
} from "@/lib/schema";

const verdictStyle: Record<Verdict, string> = {
  가능: "bg-emerald-800",
  불가: "bg-red-800",
  "확인 필요": "bg-amber-800",
};

const qualificationStyle: Record<Qualification["status"], string> = {
  충족: "text-emerald-800",
  미충족: "text-red-800",
  "확인 필요": "text-amber-800",
};

const deadlineStyle: Record<DeadlineStatus, string> = {
  마감됨: "text-slate-600",
  "마감 임박": "text-red-800",
  "진행 중": "text-emerald-800",
  "확인 필요": "text-amber-800",
};

const timings: RequiredDocument["timing"][] = [
  "입찰 시",
  "낙찰 후",
  "시점 확인 필요",
];

function Evidence({ children }: { children: string }) {
  return (
    <p className="mt-1 border-l-2 border-slate-300 pl-3 text-sm text-slate-600">
      <span className="sr-only">공고문 근거: </span>
      {children}
    </p>
  );
}

function AttachmentNotice({ label, names }: { label: string; names: string[] }) {
  if (names.length === 0) return null;
  return (
    <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-950">
      <strong>{label}</strong>: {names.join(", ")}
    </p>
  );
}

const headingClass = "text-lg font-bold";
const sectionClass = "space-y-3 border-t border-slate-300 pt-6";

export function ReviewResultView({ result }: { result: ReviewResult }) {
  const summaryRows = [
    ["공고명", result.summary.title],
    ["발주기관", result.summary.agency],
    ["예산", result.summary.budget],
    ["마감일", result.summary.deadline],
    ["참가 자격", result.summary.qualification],
  ];

  return (
    <div className="space-y-8">
      <div
        className={`rounded-lg p-6 text-white ${verdictStyle[result.verdict]}`}
      >
        <p className="text-sm font-semibold">참가 가능 여부</p>
        <p className="mt-1 text-4xl font-bold">{result.verdict}</p>
        <p className="mt-3">{result.verdictReason}</p>
      </div>

      {result.unreadPages.length > 0 && (
        <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-950">
          <strong>{result.unreadPages.join(", ")}쪽</strong>은 글자를 읽지
          못했습니다. 빈 쪽이 아니라면 원문을 확인하세요.
        </p>
      )}

      <section className="space-y-3">
        <h3 className={headingClass}>자격 조건별 판단</h3>
        <AttachmentNotice
          label="참가 자격이 적힌 첨부파일 확인 필요"
          names={result.qualificationAttachments}
        />
        <ul className="divide-y divide-slate-200">
          {result.qualifications.map((item, index) => (
            <li key={index} className="py-3">
              <div className="flex items-baseline justify-between gap-4">
                <p className="font-semibold">{item.condition}</p>
                <p
                  className={`shrink-0 text-sm font-bold ${qualificationStyle[item.status]}`}
                >
                  {item.status}
                </p>
              </div>
              <p className="mt-1 text-sm">{item.reason}</p>
              {item.evidence.map((sentence, i) => (
                <Evidence key={i}>{sentence}</Evidence>
              ))}
            </li>
          ))}
        </ul>
      </section>

      <section className={sectionClass}>
        <h3 className={headingClass}>공고 요약</h3>
        <p className="text-sm">
          공고번호 <strong>{result.noticeNumber}</strong>
          <span className="block text-amber-900">
            정정 공고 여부를 확인하세요
          </span>
        </p>
        <dl className="grid grid-cols-[5rem_1fr] gap-x-4 gap-y-3">
          {summaryRows.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-sm leading-6 text-slate-600">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={sectionClass}>
        <h3 className={headingClass}>마감일</h3>
        {result.deadlines.length === 0 && <p>공고문에서 확인할 수 없음</p>}
        <ul className="space-y-2">
          {result.deadlines.map((deadline, index) => (
            <li
              key={index}
              className={`flex items-center justify-between gap-4 rounded-md border px-4 py-3 ${
                deadline.isNearest
                  ? "border-blue-800 bg-blue-50"
                  : "border-slate-200"
              }`}
            >
              <div>
                {deadline.isNearest && (
                  <p className="text-xs font-bold text-blue-900">
                    가장 빠른 마감
                  </p>
                )}
                <p className="font-semibold">{deadline.label}</p>
                <p className="tabular-nums">{deadline.display}</p>
              </div>
              <p
                className={`shrink-0 text-sm font-bold ${deadlineStyle[deadline.status]}`}
              >
                {deadline.status}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className={sectionClass}>
        <h3 className={headingClass}>제출 서류</h3>
        <AttachmentNotice
          label="첨부파일 확인 필요"
          names={result.documentAttachments}
        />
        {result.unverifiedDocuments.length > 0 && (
          <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-950">
            <strong>
              원문 확인이 필요한 서류 {result.unverifiedDocuments.length}건
            </strong>
            : {result.unverifiedDocuments.join(", ")}
          </p>
        )}
        {result.documents.length +
          result.unverifiedDocuments.length +
          result.documentAttachments.length ===
          0 && <p>공고문에서 확인할 수 없음</p>}
        {timings.map((timing) => {
          const documents = result.documents.filter((d) => d.timing === timing);
          if (documents.length === 0) return null;
          return (
            <div key={timing}>
              <h4 className="mt-4 text-sm font-bold text-slate-700">
                {timing}
              </h4>
              <ul className="divide-y divide-slate-200">
                {documents.map((document, index) => (
                  <li key={index} className="py-3">
                    <div className="flex items-baseline justify-between gap-4">
                      <p className="font-semibold">{document.name}</p>
                      <p className="shrink-0 text-sm font-bold text-slate-700">
                        {document.required}
                      </p>
                    </div>
                    <Evidence>{document.evidence}</Evidence>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>

      <p className="border-t border-slate-300 pt-6 font-semibold">
        최종 판단 전 원문을 확인하세요
      </p>
    </div>
  );
}
