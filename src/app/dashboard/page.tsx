import { redirect } from "next/navigation";
import { Suspense } from "react";
import ContractReviewer from "../_components/ContractReviewer";
import { getCurrentUser } from "@/lib/auth";

// 每次請求讀 cookie：沒登入就導到登入頁
async function App() {
  if (!(await getCurrentUser())) redirect("/login");
  return <ContractReviewer />;
}

export default function Dashboard() {
  return (
    <div className="flex flex-1 flex-col">
      <Suspense fallback={<div className="p-16 text-center text-sm text-muted">載入中…</div>}>
        <App />
      </Suspense>
    </div>
  );
}
