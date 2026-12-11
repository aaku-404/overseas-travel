"use server";

import { redirect } from "next/navigation";
import { createAdminSession } from "@/lib/admin-auth";

export type LoginState = {
  error: string;
};

export async function login(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!email || email.length > 254 || !password || password.length > 256) {
    return { error: "Enter your admin email and password." };
  }

  try {
    if (!(await createAdminSession(email, password))) {
      return { error: "Invalid email or password. Please try again." };
    }
  } catch (error) {
    console.error("Admin sign-in is not configured:", error);
    return {
      error: "Admin sign-in is not configured. Contact the site administrator.",
    };
  }

  redirect("/admin");
}
