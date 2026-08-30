import Link from "next/link";
import { redirect } from "next/navigation";
import { History, LogOut } from "lucide-react";
import { auth, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import HomeForm from "./HomeForm";

export default async function HomePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  // Server-side : on récupère catégories + comptes par difficulté
  const categories = await prisma.question.findMany({
    select: { category: true },
    distinct: ["category"],
    orderBy: { category: "asc" },
  });
  const totalQuestions = await prisma.question.count();

  async function logoutAction() {
    "use server";
    await signOut({ redirectTo: "/login" });
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between gap-4 border-b border-border pb-5">
          <div className="flex items-center gap-3">
            <Logo size={44} />
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Connecté en tant que {session.user.email}
              </p>
              <h1 className="mt-1 text-2xl font-semibold text-foreground">QCM Studio</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/history"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-medium"
            >
              <History className="h-4 w-4" />
              Historique
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-medium"
              >
                <LogOut className="h-4 w-4" />
                Déconnexion
              </button>
            </form>
            <ThemeToggle />
          </div>
        </header>

        <HomeForm
          categories={categories.map((c) => c.category)}
          totalQuestions={totalQuestions}
        />
      </div>
    </main>
  );
}