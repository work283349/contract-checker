import { redirect } from "next/navigation";
import { Suspense } from "react";
import AuthForm from "../_components/AuthForm";
import { getCurrentUser } from "@/lib/auth";

// 已經登入就直接進工作台
async function Guard() {
  if (await getCurrentUser()) redirect("/dashboard");
  return <AuthForm mode="register" />;
}

export default function Page() {
  return (
    <Suspense fallback={<AuthForm mode="register" />}>
      <Guard />
    </Suspense>
  );
}
