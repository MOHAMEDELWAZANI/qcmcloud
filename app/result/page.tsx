import { Suspense } from "react";
import ResultClient from "./ResultClient";

function ResultFallback() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background">
      <p className="text-muted-foreground">Chargement du résultat…</p>
    </main>
  );
}

export default function ResultPage() {
  return (
    <Suspense fallback={<ResultFallback />}>
      <ResultClient />
    </Suspense>
  );
}
