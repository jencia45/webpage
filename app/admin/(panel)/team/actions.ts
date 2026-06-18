"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { uploadImage, removeImage } from "@/lib/storage";
import { str, nullable, num } from "@/lib/form";

export async function saveMember(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData.get("id"));
  const newImage = await uploadImage(formData.get("image"), "team");

  const row = {
    name: str(formData.get("name")),
    role: nullable(formData.get("role")),
    description: nullable(formData.get("description")),
    sort_order: num(formData.get("sort_order")),
    updated_at: new Date().toISOString(),
  };

  if (id) {
    if (newImage) {
      const { data: prev } = await supabase.from("team_members").select("image_path").eq("id", id).single();
      await removeImage(prev?.image_path);
    }
    await supabase.from("team_members").update(newImage ? { ...row, image_path: newImage } : row).eq("id", id);
  } else {
    await supabase.from("team_members").insert({ ...row, image_path: newImage });
  }

  revalidatePath("/");
  revalidatePath("/admin/team");
  redirect("/admin/team");
}

export async function deleteMember(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData.get("id"));
  const { data: prev } = await supabase.from("team_members").select("image_path").eq("id", id).single();
  await supabase.from("team_members").delete().eq("id", id);
  await removeImage(prev?.image_path);

  revalidatePath("/");
  revalidatePath("/admin/team");
}
