import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "ofogh_cms_session";
const SESSION_MAX_AGE = 60 * 60 * 8;

function secret() {
  if (process.env.CMS_AUTH_SECRET) return process.env.CMS_AUTH_SECRET;
  if (process.env.NODE_ENV === "production") throw new Error("CMS_AUTH_SECRET must be configured in production");
  return process.env.CMS_ADMIN_PASSWORD || "ofogh-cms-development-secret";
}

export function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("hex");
}

export function createSession(username: string) {
  const payload = `${username}:${Math.floor(Date.now() / 1000)}`;
  return `${Buffer.from(payload).toString("base64url")}.${sign(payload)}`;
}

export function verifySession(session: string | undefined) {
  if (!session) return null;
  const [payloadPart, signature, ...extra] = session.split(".");
  if (!payloadPart || !signature || extra.length) return null;
  let payload: string;
  try {
    payload = Buffer.from(payloadPart, "base64url").toString("utf8");
  } catch {
    return null;
  }
  const expected = sign(payload);
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (actualBuffer.length !== expectedBuffer.length) return null;
  if (!timingSafeEqual(actualBuffer, expectedBuffer)) return null;
  const separator = payload.lastIndexOf(":");
  if (separator < 1) return null;
  const issuedAt = Number(payload.slice(separator + 1));
  if (!Number.isFinite(issuedAt) || Date.now() / 1000 - issuedAt > SESSION_MAX_AGE) return null;
  return payload.slice(0, separator);
}

export function verifyCredentials(username: string, password: string) {
  if (!process.env.CMS_ADMIN_USERNAME || !process.env.CMS_ADMIN_PASSWORD) {
    return false;
  }
  const expectedUser = process.env.CMS_ADMIN_USERNAME;
  const expectedPassword = process.env.CMS_ADMIN_PASSWORD;
  const userBuffer = Buffer.from(username);
  const expectedUserBuffer = Buffer.from(expectedUser);
  const passwordBuffer = Buffer.from(password);
  const expectedPasswordBuffer = Buffer.from(expectedPassword);
  return (
    userBuffer.length === expectedUserBuffer.length &&
    passwordBuffer.length === expectedPasswordBuffer.length &&
    timingSafeEqual(userBuffer, expectedUserBuffer) &&
    timingSafeEqual(passwordBuffer, expectedPasswordBuffer)
  );
}

export async function requireSession() {
  const session = (await cookies()).get(SESSION_COOKIE)?.value;
  return verifySession(session);
}

export async function requireApiSession(request: Request) {
  const cookieHeader = request.headers.get("cookie") || "";
  const session = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE}=`)
    )?.slice(SESSION_COOKIE.length + 1);
  return verifySession(session ? decodeURIComponent(session) : undefined);
}
