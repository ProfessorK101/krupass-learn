'use server';

import { createClient } from "@/lib/supabase/server";

export async function getBookmarks(userId) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("bookmarks")
    .select("lesson_id")
    .eq("user_id", userId);
  return new Set((data || []).map(r => r.lesson_id));
}

export async function toggleBookmark(userId, lessonId) {
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("bookmarks")
    .select("id")
    .eq("user_id", userId)
    .eq("lesson_id", lessonId)
    .single();
  if (existing) {
    await supabase.from("bookmarks").delete().eq("id", existing.id);
    return false;
  } else {
    await supabase.from("bookmarks").insert({ user_id: userId, lesson_id: lessonId });
    return true;
  }
}