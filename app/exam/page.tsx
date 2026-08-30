import { Suspense } from "react";
import ExamClient from "./ExamClient";

function ExamFallback() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background">
      <p className="text-muted-foreground">Chargement des questions…</p>
    </main>
  );
}

export default function ExamPage() {
  return (
    <Suspense fallback={<ExamFallback />}>
      <ExamClient />
    </Suspense>
  );
}
