'use server';

import { createClient } from "@/lib/supabase/server";

export async function getProgress(userId) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("progress")
    .select("lesson_id, completed")
    .eq("user_id", userId);
  if (error) return {};
  const map = {};
  data.forEach((row) => { map[row.lesson_id] = row.completed; });
  return map;
}

export async function toggleCompleted(userId, lessonId) {
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("progress")
    .select("completed")
    .eq("user_id", userId)
    .eq("lesson_id", lessonId)
    .single();
  if (existing) {
    const newVal = !existing.completed;
    await supabase.from("progress").update({ completed: newVal, updated_at: new Date().toISOString() }).eq("user_id", userId).eq("lesson_id", lessonId);
    return newVal;
  } else {
    await supabase.from("progress").insert({ user_id: userId, lesson_id: lessonId, completed: true, updated_at: new Date().toISOString() });
    return true;
  }
}

export async function getSubjectStats(userId, subjectId, chapterIds) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("progress")
    .select("lesson_id")
    .eq("user_id", userId)
    .eq("completed", true)
    .in("lesson_id", chapterIds);
  const completedIds = new Set((data || []).map(r => r.lesson_id));
  const total = chapterIds.length;
  const completed = chapterIds.filter(id => completedIds.has(id)).length;
  return { total, completed, percent: total === 0 ? 0 : Math.round((completed / total) * 100) };
}