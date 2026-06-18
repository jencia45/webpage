"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { uploadImage, removeImage } from "@/lib/storage";
import { str, nullable, num, bool } from "@/lib/form";

export async function saveBanner(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData.get("id"));
  const newImage = await uploadImage(formData.get("image"), "banners");

  const row = {
    title: str(formData.get("title")),
    subtitle: nullable(formData.get("subtitle")),
    cta_text: nullable(formData.get("cta_text")),
    cta_link: nullable(formData.get("cta_link")),
    video_url: nullable(formData.get("video_url")),
    is_active: bool(formData.get("is_active")),
    sort_order: num(formData.get("sort_order")),
  };

  if (id) {
    if (newImage) {
      const { data: prev } = await supabase.from("banners").select("image_path").eq("id", id).single();
      await removeImage(prev?.image_path);
    }
    await supabase.from("banners").update(newImage ? { ...row, image_path: newImage } : row).eq("id", id);
  } else {
    await supabase.from("banners").insert({ ...row, image_path: newImage });
  }

  revalidatePath("/");
  revalidatePath("/admin/banners");
  redirect("/admin/banners");
}

export async function deleteBanner(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData.get("id"));
  const { data: prev } = await supabase.from("banners").select("image_path").eq("id", id).single();
  await supabase.from("banners").delete().eq("id", id);
  await removeImage(prev?.image_path);

  revalidatePath("/");
  revalidatePath("/admin/banners");
}
