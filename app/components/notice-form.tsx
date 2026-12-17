import { fieldClass, labelClass } from "./styles";

export type NoticeMode = "pdf" | "text";

type Props = {
  mode: NoticeMode;
  text: string;
  onModeChange: (mode: NoticeMode) => void;
  onFileChange: (file: File | null) => void;
  onTextChange: (text: string) => void;
};

const modes: { value: NoticeMode; label: string }[] = [
  { value: "pdf", label: "PDF 올리기" },
  { value: "text", label: "내용 붙여넣기" },
];

export function NoticeForm({
  mode,
  text,
  onModeChange,
  onFileChange,
  onTextChange,
}: Props) {
  return (
    <section aria-labelledby="notice-heading" className="space-y-4">
      <h2 id="notice-heading" className="text-lg font-bold">
        검토할 공고문
      </h2>

      <fieldset>
        <legend className="sr-only">공고문을 넣는 방법</legend>
        <div className="grid grid-cols-2 rounded-md bg-slate-200 p-1">
          {modes.map(({ value, label }) => (
            <label
              key={value}
              className="flex min-h-11 cursor-pointer items-center justify-center rounded text-sm font-semibold text-slate-700 has-checked:bg-white has-checked:text-slate-950 has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-blue-800"
            >
              <input
                type="radio"
                name="notice-mode"
                className="sr-only"
                checked={mode === value}
                onChange={() => onModeChange(value)}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      {/* 방법을 바꿔도 고른 파일이 사라지지 않도록 숨기기만 한다 */}
      <div hidden={mode !== "pdf"}>
        <label className="block">
          <span className={labelClass}>공고문 PDF (1개, 4MB 이하)</span>
          <input
            type="file"
            accept="application/pdf,.pdf"
            onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
            className="block w-full rounded-md border border-slate-400 bg-white p-2 text-sm file:mr-3 file:min-h-9 file:rounded file:border-0 file:bg-slate-200 file:px-3 file:font-semibold"
          />
        </label>
        <p className="mt-2 text-sm text-slate-600">
          HWP 파일은 PDF로 저장하거나 내용을 복사해 붙여넣어 주세요.
        </p>
      </div>

      <label className="block" hidden={mode !== "text"}>
        <span className={labelClass}>공고문 내용</span>
        <textarea
          className={`${fieldClass} min-h-56 resize-y`}
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder="공고문 전체를 복사해 붙여넣으세요."
        />
      </label>
    </section>
  );
}
