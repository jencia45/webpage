// 어드민 폼용 프레젠테이션 필드 (서버 렌더 가능)
import { storageUrl } from "@/lib/media";

const inputCls =
  "w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500";

export function Text({
  label,
  name,
  defaultValue,
  type = "text",
  required,
  placeholder,
}: {
  label: string;
  name: string;
  defaultValue?: string | number | null;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-gray-700">{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        defaultValue={defaultValue ?? undefined}
        className={inputCls}
      />
    </label>
  );
}

export function Textarea({
  label,
  name,
  defaultValue,
  rows = 5,
  placeholder,
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
  rows?: number;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-gray-700">{label}</span>
      <textarea
        name={name}
        rows={rows}
        placeholder={placeholder}
        defaultValue={defaultValue ?? undefined}
        className={inputCls}
      />
    </label>
  );
}

export function Select({
  label,
  name,
  defaultValue,
  options,
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-gray-700">{label}</span>
      <select name={name} defaultValue={defaultValue ?? options[0]?.value} className={inputCls}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Checkbox({
  label,
  name,
  defaultChecked,
}: {
  label: string;
  name: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex items-center gap-2">
      <input name={name} type="checkbox" defaultChecked={defaultChecked} className="h-4 w-4" />
      <span className="text-sm font-medium text-gray-700">{label}</span>
    </label>
  );
}

export function ImageField({
  label,
  name,
  current,
}: {
  label: string;
  name: string;
  current?: string | null;
}) {
  const url = storageUrl(current);
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-gray-700">{label}</span>
      {url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="현재 이미지" className="mb-2 h-24 w-auto rounded-lg border" />
      )}
      <input name={name} type="file" accept="image/*" className="block w-full text-sm" />
      <span className="mt-1 block text-xs text-gray-400">
        선택하지 않으면 기존 이미지가 유지됩니다.
      </span>
    </label>
  );
}
