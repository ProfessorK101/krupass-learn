import { createClient } from "@/lib/supabase/server";

export async function getSubjects() {
  const supabase = await createClient();
  const { data: subjects } = await supabase.from("subjects").select("*").order("sort_order");
  return subjects || [];
}

export async function getSubjectById(id) {
  const supabase = await createClient();
  const { data } = await supabase.from("subjects").select("*").eq("id", id).single();
  return data || null;
}

export async function getChapters(subjectId) {
  const supabase = await createClient();
  const { data } = await supabase.from("chapters").select("*").eq("subject_id", subjectId).order("sort_order");
  return data || [];
}

export async function getLessons(chapterId) {
  const supabase = await createClient();
  const { data } = await supabase.from("lessons").select("*").eq("chapter_id", chapterId).order("sort_order");
  return data || [];
}

export async function getLessonById(id) {
  const supabase = await createClient();
  const { data } = await supabase.from("lessons").select("*, chapters(subject_id, subjects(id, label, full_title))").eq("id", id).single();
  return data || null;
}

export async function getAllLessonsFlat() {
  const supabase = await createClient();
  const { data } = await supabase.from("lessons").select("id, title, quick, easy, chapters(id, title, subject_id, subjects(label))");
  return (data || []).map(lesson => {
    const chapter = lesson.chapters || {};
    const subject = chapter.subjects || {};
    return {
      sectionId: chapter.subject_id || "",
      sectionLabel: subject.label || "",
      topicId: chapter.id || "",
      topicTitle: chapter.title || "",
      subId: lesson.id,
      subTitle: lesson.title,
      searchText: ${subject.label || ""}    ,
    };
  });
}