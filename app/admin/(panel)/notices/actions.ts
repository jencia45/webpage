"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { str, nullable } from "@/lib/form";

export async function saveNotice(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData.get("id"));

  const row = {
    title: str(formData.get("title")),
    body: nullable(formData.get("body")),
    status: str(formData.get("status")) === "published" ? "published" : "draft",
    starts_at: nullable(formData.get("starts_at")),
    ends_at: nullable(formData.get("ends_at")),
  };

  if (id) {
    await supabase.from("notices").update(row).eq("id", id);
  } else {
    await supabase.from("notices").insert(row);
  }

  revalidatePath("/");
  revalidatePath("/admin/notices");
  redirect("/admin/notices");
}

export async function deleteNotice(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData.get("id"));
  await supabase.from("notices").delete().eq("id", id);

  revalidatePath("/");
  revalidatePath("/admin/notices");
}
