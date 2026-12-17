import { AiError, extractNotice } from "@/lib/openai";
import { summarizeDeadline, todayInKorea, viewDeadlines } from "@/lib/deadline";
import { checkEvidence, maskAll } from "@/lib/evidence";
import { judge } from "@/lib/judge";
import { NoticeError, readPastedText, readPdf } from "@/lib/notice-text";
import { createLimiter } from "@/lib/rate-limit";
import { companySchema, type ReviewResult } from "@/lib/schema";

export const maxDuration = 60;

const NOT_FOUND = "공고문에서 확인할 수 없음";

const takeTurn = createLimiter();

class LimitError extends Error {
  constructor(readonly waitMs: number) {
    super("호출 횟수 제한");
  }
}

// Vercel은 이 값을 실제 접속 주소로 덮어쓰므로 방문자가 꾸며낼 수 없다
function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "알 수 없음"
  );
}

async function review(form: FormData, ip: string): Promise<ReviewResult> {
  const company = companySchema.parse(JSON.parse(String(form.get("company"))));
  const hasCompany =
    [company.industry, company.region, company.certifications].some((v) =>
      v.trim(),
    ) || company.records.some((r) => r.name.trim());
  if (!hasCompany) {
    throw new NoticeError("회사 조건이 비어 있습니다. 업종과 지역부터 적어 주세요.");
  }

  const file = form.get("file");
  const text = form.get("text");
  if (!(file instanceof File) && typeof text !== "string") {
    throw new NoticeError("공고문 PDF를 선택해 주세요.");
  }
  const notice =
    file instanceof File ? await readPdf(file) : readPastedText(String(text));

  const now = new Date();
  // 요금이 드는 AI를 부르기 직전에 센다. 입력을 잘못한 경우는 세지 않는다
  const waitMs = takeTurn(ip, now.getTime());
  if (waitMs > 0) throw new LimitError(waitMs);

  const found = await extractNotice(notice.text, company, todayInKorea(now));
  if (!found.isNotice) {
    throw new NoticeError(
      "입찰 공고문이 아닌 것 같습니다. 공고문 전체를 다시 넣어 주세요.",
    );
  }

  const checked = checkEvidence(found, notice.text);
  const deadlines = viewDeadlines(found.deadlines, now);
  const result: ReviewResult = {
    ...judge(
      checked.qualifications,
      found.qualificationAttachments,
      notice.unreadPages,
    ),
    noticeNumber: found.noticeNumber ?? NOT_FOUND,
    summary: {
      title: found.title ?? NOT_FOUND,
      agency: found.agency ?? NOT_FOUND,
      budget: found.budget ?? NOT_FOUND,
      deadline: summarizeDeadline(deadlines),
      qualification: found.qualificationSummary ?? NOT_FOUND,
    },
    qualifications: checked.qualifications,
    qualificationAttachments: found.qualificationAttachments,
    deadlines,
    documents: checked.documents,
    unverifiedDocuments: checked.unverifiedDocuments,
    documentAttachments: found.documentAttachments,
    unreadPages: notice.unreadPages,
  };
  return maskAll(result, found.contactNames);
}

export async function POST(request: Request) {
  try {
    return Response.json(
      await review(await request.formData(), clientIp(request)),
    );
  } catch (error) {
    if (error instanceof NoticeError) {
      return Response.json({ message: error.message }, { status: 400 });
    }
    if (error instanceof LimitError) {
      return Response.json(
        {
          message: `짧은 시간에 검토 요청이 많았습니다. 약 ${Math.ceil(error.waitMs / 60_000)}분 뒤에 다시 시도해 주세요.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(Math.ceil(error.waitMs / 1000)) },
        },
      );
    }
    if (error instanceof AiError) {
      return Response.json({ message: error.message }, { status: 502 });
    }
    // 공고문이나 회사 정보가 로그에 남지 않도록 오류 종류만 적는다
    console.error("검토 실패:", error instanceof Error ? error.name : "알 수 없음");
    return Response.json(
      { message: "예상하지 못한 문제가 생겼습니다. 잠시 후 다시 시도해 주세요." },
      { status: 500 },
    );
  }
}
