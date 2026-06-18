"use client";

import { useFormState, useFormStatus } from "react-dom";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { signIn, type AuthState } from "@/app/admin/actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-lg bg-indigo-600 py-2.5 font-medium text-white transition hover:bg-indigo-700 disabled:opacity-60"
    >
      {pending ? "로그인 중…" : "로그인"}
    </button>
  );
}

export default function LoginForm() {
  const [state, formAction] = useFormState<AuthState, FormData>(signIn, {});
  const params = useSearchParams();
  const guardError = params.get("error") === "not_allowed" ? "허용되지 않은 계정입니다." : null;

  return (
    <div className="w-full max-w-sm rounded-2xl border border-black/5 bg-white p-8 shadow-sm">
      <Link href="/" className="mb-6 flex items-center justify-center gap-2 font-bold">
        <span className="text-2xl">🐧</span> 펭수 콘텐츠 어드민
      </Link>

      <form action={formAction} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">이메일</label>
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500"
            placeholder="admin@example.com"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">비밀번호</label>
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500"
          />
        </div>

        {(state.error || guardError) && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">
            {state.error ?? guardError}
          </p>
        )}

        <SubmitButton />
      </form>

      <p className="mt-6 text-center text-xs text-gray-400">
        Supabase Auth로 가입된 관리자 계정만 접근할 수 있습니다.
      </p>
    </div>
  );
}
