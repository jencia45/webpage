// Supabase 초기 셋업 자동화
//  1) supabase/migrations/0001_init.sql + supabase/seed.sql 적용 (Postgres 직접 연결)
//  2) 관리자 Auth 계정 생성 (Admin API)
//
// 필요한 환경변수 (.env.local + .env.setup.local 에서 로드):
//   NEXT_PUBLIC_SUPABASE_URL        프로젝트 URL
//   SUPABASE_SERVICE_ROLE_KEY       service_role 키 (Auth 계정 생성용)
//   SUPABASE_DB_URL                 Postgres 연결 문자열 (Settings > Database > Connection string > URI)
//   ADMIN_EMAIL / ADMIN_PASSWORD    생성할 관리자 계정 (admins 허용목록과 동일 이메일)
//
// 실행: node scripts/setup-supabase.mjs

import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import pg from "pg";

// ── .env 파일 로드 (간단 파서) ───────────────────────────────
function loadEnv(file) {
  if (!existsSync(file)) return;
  const text = readFileSync(file, "utf8");
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (!m) continue;
    const key = m[1];
    let val = m[2].replace(/^["']|["']$/g, "");
    if (process.env[key] === undefined) process.env[key] = val;
  }
}
loadEnv(resolve(".env.local"));
loadEnv(resolve(".env.setup.local"));

const {
  NEXT_PUBLIC_SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  SUPABASE_DB_URL,
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
} = process.env;

function need(name, val) {
  if (!val || /YOUR-|change-me/.test(val)) {
    console.error(`✗ 환경변수 ${name} 가 비어있거나 플레이스홀더입니다.`);
    process.exit(1);
  }
}
need("NEXT_PUBLIC_SUPABASE_URL", NEXT_PUBLIC_SUPABASE_URL);
need("SUPABASE_SERVICE_ROLE_KEY", SUPABASE_SERVICE_ROLE_KEY);
need("SUPABASE_DB_URL", SUPABASE_DB_URL);
need("ADMIN_EMAIL", ADMIN_EMAIL);
need("ADMIN_PASSWORD", ADMIN_PASSWORD);

// ── 1) SQL 적용 ──────────────────────────────────────────────
async function applySql() {
  const client = new pg.Client({
    connectionString: SUPABASE_DB_URL,
    ssl: { rejectUnauthorized: false },
  });
  await client.connect();
  console.log("→ Postgres 연결 성공");

  for (const file of ["supabase/migrations/0001_init.sql", "supabase/seed.sql"]) {
    const sql = readFileSync(resolve(file), "utf8");
    try {
      await client.query(sql);
      console.log(`✓ 적용: ${file}`);
    } catch (e) {
      // 이미 존재하는 정책/객체는 무시하고 진행
      if (/already exists|duplicate/i.test(e.message)) {
        console.log(`• 이미 적용됨(건너뜀): ${file} — ${e.message}`);
      } else {
        await client.end();
        throw new Error(`SQL 적용 실패 (${file}): ${e.message}`);
      }
    }
  }
  await client.end();
}

// ── 2) 관리자 Auth 계정 생성 ─────────────────────────────────
async function createAdminUser() {
  const url = `${NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, "")}/auth/v1/admin/users`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      email_confirm: true,
    }),
  });

  if (res.ok) {
    console.log(`✓ 관리자 계정 생성: ${ADMIN_EMAIL}`);
    return;
  }
  const body = await res.json().catch(() => ({}));
  const msg = JSON.stringify(body);
  if (res.status === 422 || /already.*registered|already been registered|email_exists/i.test(msg)) {
    console.log(`• 관리자 계정 이미 존재(건너뜀): ${ADMIN_EMAIL}`);
    return;
  }
  throw new Error(`관리자 계정 생성 실패 (${res.status}): ${msg}`);
}

// ── 실행 ─────────────────────────────────────────────────────
try {
  await applySql();
  await createAdminUser();
  console.log("\n✅ Supabase 셋업 완료. `npm run dev` 후 /admin/login 에서 로그인하세요.");
} catch (e) {
  console.error(`\n✗ ${e.message}`);
  process.exit(1);
}
