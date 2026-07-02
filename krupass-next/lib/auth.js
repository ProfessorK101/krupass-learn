'use server';

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";

const isDemoMode = !process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL === "https://placeholder.supabase.co";

const DEMO_ADMIN = { email: "admin@krupass.learn", password: "krupass123" };

export async function login(formData) {
  const email = formData.get("email");
  const password = formData.get("password");

  if (isDemoMode) {
    if (email === DEMO_ADMIN.email && password === DEMO_ADMIN.password) {
      const cookieStore = await cookies();
      cookieStore.set("demo_user", JSON.stringify({ id: "demo-admin", email, role: "admin" }), {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7,
      });
      revalidatePath("/", "layout");
      redirect("/dashboard");
    }
    return { error: "Demo mode: ใช้ admin@krupass.learn / krupass123" };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };

  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    const { data: existing } = await supabase.from("profiles").select("id").eq("id", user.id).single();
    if (!existing) {
      await supabase.from("profiles").insert({ id: user.id, email: user.email, display_name: user.email });
    }
  }
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function register(formData) {
  const email = formData.get("email");
  const password = formData.get("password");

  if (isDemoMode) {
    return { error: "Demo mode: ไม่รองรับการสมัครใหม่ กรุณาใช้ admin@krupass.learn / krupass123" };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) return { error: error.message };
  if (data?.user) {
    await supabase.from("profiles").insert({ id: data.user.id, email: data.user.email, display_name: data.user.email });
  }
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function logout() {
  if (isDemoMode) {
    const cookieStore = await cookies();
    cookieStore.delete("demo_user");
    revalidatePath("/", "layout");
    redirect("/login");
  }
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}

export async function getCurrentUser() {
  if (isDemoMode) {
    const cookieStore = await cookies();
    const demoUser = cookieStore.get("demo_user");
    if (demoUser) {
      try { return JSON.parse(demoUser.value); } catch { return null; }
    }
    return null;
  }
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}