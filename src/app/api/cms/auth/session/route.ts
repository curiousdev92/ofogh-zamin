import { requireApiSession } from "@/lib/cms/auth";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const username = await requireApiSession(request);
  return username
    ? NextResponse.json({ authenticated: true, username })
    : NextResponse.json({ authenticated: false }, { status: 401 });
}
