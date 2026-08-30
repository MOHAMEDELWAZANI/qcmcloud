import Link from "next/link";
import { Logo } from "@/components/Logo";
import { redirect } from "next/navigation";
import { signIn, auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { registerSchema } from "@/lib/validators";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await auth();
  if (session?.user) redirect("/");
  const { error } = await searchParams;

  async function registerAction(formData: FormData) {
    "use server";
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    const name = String(formData.get("name") ?? "") || undefined;

    const parsed = registerSchema.safeParse({ email, password, name });
    if (!parsed.success) redirect("/register?error=invalid");

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) redirect("/register?error=exists");

    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.user.create({
      data: { email, passwordHash, name },
    });

    await signIn("credentials", { email, password, redirectTo: "/" });
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
        <div className="rounded-2xl border border-border bg-card p-8 shadow-subtle">
          <Logo size={48} />
          <h1 className="mt-5 text-2xl font-semibold text-foreground">Créer un compte</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Vos résultats seront sauvegardés dans votre historique personnel.
          </p>

          {error === "exists" && (
            <div className="mt-4 rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-sm">
              Un compte existe déjà avec cet email.
            </div>
          )}
          {error === "invalid" && (
            <div className="mt-4 rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-sm">
              Données invalides (mot de passe : 8 caractères minimum).
            </div>
          )}

          <form action={registerAction} className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground" htmlFor="name">
                Nom (facultatif)
              </label>
              <input
                id="name"
                name="name"
                type="text"
                className="mt-1 h-11 w-full rounded-lg border border-border bg-background px-4 text-sm text-foreground outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                className="mt-1 h-11 w-full rounded-lg border border-border bg-background px-4 text-sm text-foreground outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground" htmlFor="password">
                Mot de passe (8+ caractères)
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                minLength={8}
                className="mt-1 h-11 w-full rounded-lg border border-border bg-background px-4 text-sm text-foreground outline-none focus:border-accent"
              />
            </div>
            <button
              type="submit"
              className="h-11 w-full rounded-lg bg-foreground text-sm font-medium text-background"
            >
              Créer mon compte
            </button>
          </form>

          <p className="mt-6 text-sm text-muted-foreground">
            Déjà inscrit ?{" "}
            <Link href="/login" className="font-medium text-foreground underline">
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}