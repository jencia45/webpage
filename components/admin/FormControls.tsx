"use client";

import { useFormStatus } from "react-dom";

export function SubmitButton({ label = "저장" }: { label?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-indigo-600 px-5 py-2 font-medium text-white transition hover:bg-indigo-700 disabled:opacity-60"
    >
      {pending ? "저장 중…" : label}
    </button>
  );
}

export function DeleteButton({ label = "삭제" }: { label?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(e) => {
        if (!confirm("정말 삭제하시겠습니까?")) e.preventDefault();
      }}
      className="rounded-lg border border-rose-300 px-3 py-1.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50 disabled:opacity-60"
    >
      {pending ? "삭제 중…" : label}
    </button>
  );
}
