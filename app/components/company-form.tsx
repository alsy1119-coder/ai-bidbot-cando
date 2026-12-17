import type { CompanyProfile, CompanyRecord } from "@/lib/schema";
import { fieldClass, labelClass, quietButtonClass } from "./styles";

type Props = {
  company: CompanyProfile;
  onChange: (company: CompanyProfile) => void;
};

const emptyRecord: CompanyRecord = { name: "", amount: "", completedAt: "" };

export function CompanyForm({ company, onChange }: Props) {
  const updateRecord = (index: number, patch: Partial<CompanyRecord>) =>
    onChange({
      ...company,
      records: company.records.map((record, i) =>
        i === index ? { ...record, ...patch } : record,
      ),
    });

  return (
    <section aria-labelledby="company-heading" className="space-y-5">
      <h2 id="company-heading" className="text-lg font-bold">
        우리 회사 조건
      </h2>

      <label className="block">
        <span className={labelClass}>업종</span>
        <input
          className={fieldClass}
          value={company.industry}
          onChange={(e) => onChange({ ...company, industry: e.target.value })}
          placeholder="예: 사무용 가구 판매, 소프트웨어 개발"
        />
      </label>

      <label className="block">
        <span className={labelClass}>지역 (본점 소재지)</span>
        <input
          className={fieldClass}
          value={company.region}
          onChange={(e) => onChange({ ...company, region: e.target.value })}
          placeholder="예: 경기도 성남시"
        />
      </label>

      <fieldset>
        <legend className={labelClass}>최근 5년 실적</legend>
        <div className="space-y-3">
          {company.records.map((record, index) => (
            <div
              key={index}
              className="grid grid-cols-2 gap-2 border-l-2 border-slate-300 pl-3"
            >
              <input
                className={`${fieldClass} col-span-2`}
                aria-label={`실적 ${index + 1} 사업명`}
                value={record.name}
                onChange={(e) => updateRecord(index, { name: e.target.value })}
                placeholder="사업명"
              />
              <input
                className={fieldClass}
                aria-label={`실적 ${index + 1} 금액(원)`}
                inputMode="numeric"
                value={record.amount}
                onChange={(e) =>
                  updateRecord(index, { amount: e.target.value })
                }
                placeholder="금액(원)"
              />
              <input
                className={fieldClass}
                aria-label={`실적 ${index + 1} 완료일`}
                type="date"
                value={record.completedAt}
                onChange={(e) =>
                  updateRecord(index, { completedAt: e.target.value })
                }
              />
              {company.records.length > 1 && (
                <button
                  type="button"
                  className={`${quietButtonClass} col-span-2 justify-self-start`}
                  onClick={() =>
                    onChange({
                      ...company,
                      records: company.records.filter((_, i) => i !== index),
                    })
                  }
                >
                  실적 {index + 1} 삭제
                </button>
              )}
            </div>
          ))}
        </div>
        <button
          type="button"
          className={`${quietButtonClass} mt-2`}
          onClick={() =>
            onChange({ ...company, records: [...company.records, emptyRecord] })
          }
        >
          실적 추가
        </button>
      </fieldset>

      <label className="block">
        <span className={labelClass}>보유 인증</span>
        <input
          className={fieldClass}
          value={company.certifications}
          onChange={(e) =>
            onChange({ ...company, certifications: e.target.value })
          }
          placeholder="예: 중소기업확인서, 여성기업확인서"
        />
      </label>
    </section>
  );
}
