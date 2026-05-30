"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";

const difficultyOptions = [
  { value: "all", label: "Toutes" },
  { value: "easy", label: "Facile" },
  { value: "medium", label: "Moyen" },
  { value: "hard", label: "Difficile" },
];

export default function HomeForm({
  categories,
  totalQuestions,
}: {
  categories: string[];
  totalQuestions: number;
}) {
  const router = useRouter();
  const [category, setCategory] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const [search, setSearch] = useState("");

  const visibleCategories = useMemo(() => {
    const q = search.trim().toLocaleLowerCase("fr");
    return q
      ? categories.filter((c) => c.toLocaleLowerCase("fr").includes(q))
      : categories;
  }, [categories, search]);

  const startExam = () => {
    const params = new URLSearchParams();
    if (category !== "all") params.set("category", category);
    if (difficulty !== "all") params.set("difficulty", difficulty);
    router.push(`/exam?${params.toString()}`);
  };

  return (
    <section className="grid flex-1 gap-6 py-8 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="flex flex-col gap-6">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-subtle sm:p-8">
          <p className="text-sm font-medium text-muted-foreground">Plateforme</p>
          <h2 className="mt-3 text-4xl font-semibold text-foreground">
            Lancez un examen depuis la base de données.
          </h2>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            Le score est calculé côté serveur et stocké dans votre historique.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Stat label="Questions disponibles" value={totalQuestions} />
            <Stat label="Catégories" value={categories.length} />
            <Stat label="Questions par session" value={40} />
          </div>

          <button
            type="button"
            onClick={startExam}
            className="mt-8 inline-flex h-11 items-center gap-2 rounded-lg bg-foreground px-5 text-sm font-medium text-background"
          >
            Commencer un examen
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-subtle sm:p-8">
          <h3 className="text-xl font-semibold text-foreground">Filtres</h3>

          <div className="mt-6 space-y-6">
            <div>
              <label className="text-sm font-medium" htmlFor="search">
                Recherche par catégorie
              </label>
              <div className="relative mt-2">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="PaaS, Conteneurs..."
                  className="h-11 w-full rounded-lg border border-border bg-background pl-10 pr-4 text-sm outline-none focus:border-accent"
                />
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <label className="text-sm font-medium" htmlFor="category">
                  Catégorie
                </label>
                <select
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-4 text-sm outline-none focus:border-accent"
                >
                  <option value="all">Toutes</option>
                  {visibleCategories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="text-sm font-medium">Difficulté</span>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {difficultyOptions.map((o) => (
                    <button
                      key={o.value}
                      type="button"
                      onClick={() => setDifficulty(o.value)}
                      className={`rounded-lg border px-4 py-2.5 text-sm font-medium ${
                        difficulty === o.value
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border bg-background"
                      }`}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <aside className="rounded-2xl border border-border bg-card p-6 shadow-subtle sm:p-8">
        <h3 className="text-xl font-semibold">Architecture 3-tiers</h3>
        <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
          <li>✓ Tier 1 — React / Next.js</li>
          <li>✓ Tier 2 — Route handlers + score serveur</li>
          <li>✓ Tier 3 — PostgreSQL sur Neon</li>
        </ul>
      </aside>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border bg-background p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-foreground">{value}</p>
    </div>
  );
}