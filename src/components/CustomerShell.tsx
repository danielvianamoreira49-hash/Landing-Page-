import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ThemeToggle } from "./ThemeToggle";
import { useCustomer } from "./CustomerSession";
export function AccountLink() {
  const { user, loading } = useCustomer();
  return (
    <Link
      to={user ? "/minha-conta" : "/entrar"}
      className="inline-flex min-h-11 items-center text-sm font-medium text-primary"
    >
      {loading ? "Conta" : user ? "Minha conta" : "Entrar"}
    </Link>
  );
}
export function CustomerShell({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="font-serif text-xl font-bold text-primary">
            FestDecor
          </Link>
          <nav aria-label="Navegação da conta" className="flex items-center gap-4">
            <Link to="/reservar" className="text-sm">
              Orçamento
            </Link>
            <AccountLink />
            <ThemeToggle />
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-10">
        <p className="mb-2 text-xs tracking-widest text-muted-foreground uppercase">
          Fest e Decor Viana’s – Empress
        </p>
        <h1 className="text-3xl font-bold text-primary sm:text-4xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">{intro}</p>
        <div className="mt-8">{children}</div>
      </main>
    </div>
  );
}
