"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { authClient } from "@/lib/auth-client";

import Dashboard from "./dashboard";

export default function DashboardPage() {
  const router = useRouter();

  const {
    data: session,
    isPending,
    error,
  } = authClient.useSession();

  useEffect(() => {
    if (!isPending && !error && !session?.user) {
      router.replace("/login");
    }
  }, [isPending, error, session, router]);

  if (isPending) {
    return <div>正在验证登录状态...</div>;
  }

  if (error) {
    return <div>登录状态验证失败，请刷新重试。</div>;
  }

  if (!session?.user) {
    return null;
  }

  return <Dashboard userId={session.user.id} />;
}