import { createClient } from "@/lib/supabase/server";

const BUCKET = "public-assets";

// formData의 이미지 파일을 Storage에 업로드하고 저장 경로를 반환.
// 파일이 없으면(또는 빈 파일) null을 반환해 기존 값을 유지하도록 한다.
export async function uploadImage(file: FormDataEntryValue | null, folder: string): Promise<string | null> {
  if (!file || typeof file === "string") return null;
  if (file.size === 0) return null;

  const supabase = await createClient();
  const ext = file.name.includes(".") ? file.name.split(".").pop() : "bin";
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: file.type || undefined, upsert: false });

  if (error) throw new Error(`이미지 업로드 실패: ${error.message}`);
  return path;
}

// Storage 객체 삭제 (이미지 교체/삭제 시). 경로가 없거나 절대 URL이면 무시.
export async function removeImage(path: string | null | undefined) {
  if (!path || /^https?:\/\//i.test(path)) return;
  const supabase = await createClient();
  await supabase.storage.from(BUCKET).remove([path]);
}
