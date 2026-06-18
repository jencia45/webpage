"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { uploadImage, removeImage } from "@/lib/storage";
import { str, nullable, bool } from "@/lib/form";

export async function saveContent(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData.get("id"));
  const newImage = await uploadImage(formData.get("image"), "contents");

  const status = str(formData.get("status")) === "published" ? "published" : "draft";
  const publishedAtRaw = nullable(formData.get("published_at"));

  const row = {
    type: str(formData.get("type")) === "video" ? "video" : "article",
    title: str(formData.get("title")),
    summary: nullable(formData.get("summary")),
    body: nullable(formData.get("body")),
    video_url: nullable(formData.get("video_url")),
    is_pinned: bool(formData.get("is_pinned")),
    status,
    // 발행 상태인데 발행일이 비어있으면 현재 시각으로
    published_at: status === "published" ? publishedAtRaw ?? new Date().toISOString() : publishedAtRaw,
  };

  if (id) {
    if (newImage) {
      const { data: prev } = await supabase.from("contents").select("thumbnail_path").eq("id", id).single();
      await removeImage(prev?.thumbnail_path);
    }
    await supabase.from("contents").update(newImage ? { ...row, thumbnail_path: newImage } : row).eq("id", id);
    revalidatePath(`/contents/${id}`);
  } else {
    await supabase.from("contents").insert({ ...row, thumbnail_path: newImage });
  }

  revalidatePath("/");
  revalidatePath("/admin/contents");
  redirect("/admin/contents");
}

export async function deleteContent(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData.get("id"));
  const { data: prev } = await supabase.from("contents").select("thumbnail_path").eq("id", id).single();
  await supabase.from("contents").delete().eq("id", id);
  await removeImage(prev?.thumbnail_path);

  revalidatePath("/");
  revalidatePath("/admin/contents");
  revalidatePath(`/contents/${id}`);
}
