"use client";

import { useEffect, useRef, useState } from "react";
import { exampleResult } from "@/lib/example-result";
import type { CompanyProfile, ReviewResult } from "@/lib/schema";
import { CompanyForm } from "./company-form";
import { NoticeForm, type NoticeMode } from "./notice-form";
import { ReviewResultView } from "./review-result";

const emptyCompany: CompanyProfile = {
  industry: "",
  region: "",
  records: [{ name: "", amount: "", completedAt: "" }],
  certifications: "",
};

export function ReviewApp() {
  const [company, setCompany] = useState(emptyCompany);
  const [mode, setMode] = useState<NoticeMode>("pdf");
  const [, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [result, setResult] = useState<ReviewResult | null>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);

  // 휴대전화에서는 결과가 입력 칸 아래에 있으므로 결과 위치로 옮겨 준다
  useEffect(() => {
    if (result) resultHeading.current?.focus();
  }, [result]);

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <form
        className="space-y-8"
        onSubmit={(e) => {
          e.preventDefault();
          // 작업 6에서 실제 검토 요청으로 바꾼다
          setResult({ ...exampleResult });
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
            검토를 위해 회사 조건과 공고문이 외부 AI 서비스(Claude)로
            전송됩니다. 공개된 공고문만 넣고, 개인정보는 적지 마세요.
          </p>
          <button
            type="submit"
            className="min-h-12 w-full rounded-md bg-blue-800 px-5 text-base font-bold text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
          >
            검토하기
          </button>
        </div>
      </form>

      <section
        aria-labelledby="result-heading"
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
        {result ? (
          <>
            <p className="mb-4 rounded-md bg-slate-100 p-3 text-sm">
              화면 확인용 예시입니다. 입력한 내용과 관계없이 같은 결과가
              나옵니다.
            </p>
            <ReviewResultView result={result} />
          </>
        ) : (
          <p className="text-slate-600">
            회사 조건과 공고문을 넣고 검토하기를 누르면, 참가 가능 여부와 제출
            서류, 마감일이 여기에 나옵니다.
          </p>
        )}
      </section>
    </div>
  );
}
