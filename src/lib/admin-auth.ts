import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const sessionCookie = "ota-admin-session";
const sessionDurationSeconds = 60 * 60 * 8;

function getSessionSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("ADMIN_SESSION_SECRET must contain at least 32 characters.");
  }
  return secret;
}

function safeEqual(left: string, right: string) {
  const leftHash = createHmac("sha256", "ota-admin-compare").update(left).digest();
  const rightHash = createHmac("sha256", "ota-admin-compare").update(right).digest();
  return timingSafeEqual(leftHash, rightHash);
}

function signSession(expiresAt: string) {
  return createHmac("sha256", getSessionSecret())
    .update(expiresAt)
    .digest("hex");
}

export async function createAdminSession(email: string, password: string) {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
    throw new Error("ADMIN_EMAIL must be configured as a valid email address.");
  }
  if (!adminPassword || adminPassword.length < 12) {
    throw new Error("ADMIN_PASSWORD must contain at least 12 characters.");
  }

  const emailMatches = safeEqual(email.trim().toLowerCase(), adminEmail.trim().toLowerCase());
  const passwordMatches = safeEqual(password, adminPassword);
  if (!emailMatches || !passwordMatches) {
    return false;
  }

  const expiresAt = String(Math.floor(Date.now() / 1000) + sessionDurationSeconds);
  const cookieStore = await cookies();
  cookieStore.set(sessionCookie, `${expiresAt}.${signSession(expiresAt)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: sessionDurationSeconds,
  });
  return true;
}

export async function clearAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(sessionCookie);
}

export async function isAdminAuthenticated() {
  const value = (await cookies()).get(sessionCookie)?.value;
  if (!value) {
    return false;
  }

  const [expiresAt, signature, extra] = value.split(".");
  if (
    !expiresAt ||
    !signature ||
    extra ||
    !/^\d+$/.test(expiresAt) ||
    Number(expiresAt) <= Math.floor(Date.now() / 1000)
  ) {
    return false;
  }

  return safeEqual(signature, signSession(expiresAt));
}

export async function requireAdmin() {
  if (!(await isAdminAuthenticated())) {
    redirect("/login");
  }
}
