import Link from "next/link";
import { Logo } from "@/components/Logo";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { signIn, auth } from "@/auth";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}) {
  const session = await auth();
  if (session?.user) redirect("/");

  const { error, callbackUrl } = await searchParams;

  async function loginAction(formData: FormData) {
    "use server";
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    try {
      await signIn("credentials", {
        email,
        password,
        redirectTo: callbackUrl || "/",
      });
    } catch (e) {
      // Seule une AuthError signale des identifiants invalides. Toute autre
      // erreur (notamment le NEXT_REDIRECT emis par un signIn reussi) doit
      // etre relancee, sinon la redirection de connexion est avalee.
      if (e instanceof AuthError) {
        redirect(
          `/login?error=invalid${callbackUrl ? `&callbackUrl=${encodeURIComponent(callbackUrl)}` : ""}`
        );
      }
      throw e;
    }
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
        <div className="rounded-2xl border border-border bg-card p-8 shadow-subtle">
          <Logo size={48} />
          <h1 className="mt-5 text-2xl font-semibold text-foreground">Connexion</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Connectez-vous pour accéder aux examens.
          </p>

          {(error === "invalid" || error === "CredentialsSignin") && (
            <div className="mt-4 rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-foreground">
              Email ou mot de passe invalide.
            </div>
          )}

          <form action={loginAction} className="mt-6 space-y-4">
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
                Mot de passe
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
              Se connecter
            </button>
          </form>

          <p className="mt-6 text-sm text-muted-foreground">
            Pas encore de compte ?{" "}
            <Link href="/register" className="font-medium text-foreground underline">
              Créer un compte
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}