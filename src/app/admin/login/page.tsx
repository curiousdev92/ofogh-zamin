"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, CardBody, Input, Label } from "@/components/ui";

export default function AdminLogin() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/cms/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: form.get("username"), password: form.get("password") }),
    });
    if (!response.ok) {
      setError((await response.json()).error || "ورود انجام نشد");
      setLoading(false);
      return;
    }
    router.push("/admin");
  }

  return (
    <main className="grid min-h-screen place-items-center bg-surface-muted p-6">
      <form onSubmit={submit} className="w-full max-w-sm">
        <Card>
          <CardBody>
            <h1 className="text-2xl font-semibold text-navy-900">مدیریت افق زمین</h1>
            <p className="mt-2 text-sm text-muted-foreground">ورود به سامانه مدیریت محتوا</p>
            <Label className="mt-6">نام کاربری</Label>
            <Input name="username" required autoComplete="username" />
            <Label className="mt-4">رمز عبور</Label>
            <Input name="password" type="password" required autoComplete="current-password" />
            {error && <p className="mt-4 text-sm text-danger">{error}</p>}
            <Button type="submit" disabled={loading} variant="accent" className="mt-6 w-full">
              {loading ? "در حال ورود…" : "ورود"}
            </Button>
          </CardBody>
        </Card>
      </form>
    </main>
  );
}
