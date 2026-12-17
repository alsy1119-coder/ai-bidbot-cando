"use client";

import { useEffect, useRef, useState } from "react";
import { MAX_PDF_BYTES } from "@/lib/limits";
import type { CompanyProfile, ReviewResult } from "@/lib/schema";
import { CompanyForm } from "./company-form";
import { LoadingNotice } from "./loading-notice";
import { NoticeForm, type NoticeMode } from "./notice-form";
import { ReviewResultView } from "./review-result";

const TIMEOUT_MS = 60_000;

const emptyCompany: CompanyProfile = {
  industry: "",
  region: "",
  records: [{ name: "", amount: "", completedAt: "" }],
  certifications: "",
};

type Status =
  | { type: "idle" }
  | { type: "loading" }
  | { type: "error"; message: string; canRetry: boolean }
  | { type: "done"; result: ReviewResult };

async function requestReview(form: FormData): Promise<Status> {
  try {
    const response = await fetch("/api/review", {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const body = await response.json().catch((error) => {
      if (error instanceof SyntaxError) return null;
      throw error;
    });
    if (response.ok && body) return { type: "done", result: body };
    return {
      type: "error",
      message:
        body?.message ??
        // Vercel 방화벽이 먼저 막으면 앱의 안내 문구 없이 429만 온다
        (response.status === 429
          ? "짧은 시간에 검토 요청이 많았습니다. 약 10분 뒤에 다시 시도해 주세요."
          : "예상하지 못한 문제가 생겼습니다. 잠시 후 다시 시도해 주세요."),
      // 400은 입력을 고쳐야 하는 경우라 다시 시도해도 결과가 같다
      canRetry: response.status !== 400,
    };
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return {
      type: "error",
      message: timedOut
        ? "60초 안에 응답이 오지 않아 중단했습니다. 다시 시도해 주세요."
        : "서버에 연결하지 못했습니다. 인터넷 연결을 확인하고 다시 시도해 주세요.",
      canRetry: true,
    };
  }
}

export function ReviewApp() {
  const [company, setCompany] = useState(emptyCompany);
  const [mode, setMode] = useState<NoticeMode>("pdf");
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [status, setStatus] = useState<Status>({ type: "idle" });
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const loading = status.type === "loading";

  // 휴대전화에서는 결과가 입력 칸 아래에 있으므로 결과 위치로 옮겨 준다
  useEffect(() => {
    if (status.type !== "idle") resultHeading.current?.focus();
  }, [status]);

  async function submit() {
    if (loading) return;
    if (mode === "pdf" && file && file.size > MAX_PDF_BYTES) {
      setStatus({
        type: "error",
        message:
          "PDF가 4MB보다 큽니다. 내용을 복사해 '내용 붙여넣기'에 넣어 주세요.",
        canRetry: false,
      });
      return;
    }

    const form = new FormData();
    form.set("company", JSON.stringify(company));
    if (mode === "text") form.set("text", text);
    else if (file) form.set("file", file);

    setStatus({ type: "loading" });
    setStatus(await requestReview(form));
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <form
        className="space-y-8"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <CompanyForm company={company} onChange={setCompany} />
        <NoticeForm
          mode={mode}
          text={text}
          onModeChange={setMode}
          onFileChange={setFile}
          onTextChange={setText}
        />
        <div>
          <p className="mb-3 text-sm text-slate-700">
            검토를 위해 회사 조건과 공고문이 외부 AI 서비스(OpenAI)로
            전송됩니다. 공개된 공고문만 넣고, 개인정보는 적지 마세요.
          </p>
          <button
            type="submit"
            disabled={loading}
            className="min-h-12 w-full rounded-md bg-blue-800 px-5 text-base font-bold text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 disabled:bg-slate-500"
          >
            {loading ? "검토 중" : "검토하기"}
          </button>
        </div>
      </form>

      <section
        aria-labelledby="result-heading"
        aria-busy={loading}
        className="rounded-lg border border-slate-300 bg-white p-5 sm:p-8"
      >
        <h2
          id="result-heading"
          ref={resultHeading}
          tabIndex={-1}
          className="mb-4 scroll-mt-4 text-lg font-bold outline-none"
        >
          검토 결과
        </h2>
        {status.type === "idle" && (
          <p className="text-slate-600">
            회사 조건과 공고문을 넣고 검토하기를 누르면, 참가 가능 여부와 제출
            서류, 마감일이 여기에 나옵니다.
          </p>
        )}
        {loading && <LoadingNotice limitSeconds={TIMEOUT_MS / 1000} />}
        {status.type === "error" && (
          <div role="alert" className="rounded-md bg-red-50 p-4 text-red-950">
            <p className="font-semibold">
              {status.canRetry ? "검토하지 못했습니다" : "입력을 확인해 주세요"}
            </p>
            <p className="mt-1">{status.message}</p>
            {status.canRetry && (
              <button
                type="button"
                onClick={() => void submit()}
                className="mt-3 min-h-11 rounded-md border border-red-900 px-4 text-sm font-bold hover:bg-red-100"
              >
                다시 시도
              </button>
            )}
          </div>
        )}
        {status.type === "done" && <ReviewResultView result={status.result} />}
      </section>
    </div>
  );
}
