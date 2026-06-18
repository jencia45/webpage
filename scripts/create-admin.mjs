// 관리자 Auth 계정만 생성 (SQL은 건드리지 않음 — seed 중복 방지)
//   .env.local + .env.setup.local 에서 값 로드
//   실행: node scripts/create-admin.mjs

import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

function loadEnv(file) {
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (!m) continue;
    const val = m[2].replace(/^["']|["']$/g, "").trim();
    if (process.env[m[1]] === undefined) process.env[m[1]] = val;
  }
}
loadEnv(resolve(".env.local"));
loadEnv(resolve(".env.setup.local"));

const { NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

for (const [k, v] of Object.entries({ NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ADMIN_EMAIL, ADMIN_PASSWORD })) {
  if (!v || /YOUR-|change-me|^$/.test(v)) {
    console.error(`✗ ${k} 가 비어있거나 플레이스홀더입니다.`);
    process.exit(1);
  }
}

const url = `${NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, "")}/auth/v1/admin/users`;
const res = await fetch(url, {
  method: "POST",
  headers: {
    apikey: SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD, email_confirm: true }),
});

if (res.ok) {
  console.log(`✓ 관리자 계정 생성 완료: ${ADMIN_EMAIL}`);
} else {
  const body = await res.json().catch(() => ({}));
  const msg = JSON.stringify(body);
  if (res.status === 422 || /already.*registered|already been registered|email_exists/i.test(msg)) {
    console.log(`• 이미 존재하는 계정입니다(건너뜀): ${ADMIN_EMAIL} — 기존 비밀번호로 로그인하세요.`);
  } else {
    console.error(`✗ 생성 실패 (${res.status}): ${msg}`);
    process.exit(1);
  }
}
