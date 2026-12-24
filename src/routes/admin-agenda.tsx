import { createFileRoute, Link } from "@tanstack/react-router";
import { AdminAgendaPanel } from "@/components/AdminAgendaPanel";
import { ThemeToggle } from "@/components/ThemeToggle";

export const Route = createFileRoute("/admin-agenda")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Agenda e reservas | FestDecor" },
      {
        name: "description",
        content: "Gerenciamento administrativo dos serviços e solicitações FestDecor.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminAgendaPage,
});

function AdminAgendaPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <Link to="/" className="font-serif text-lg font-bold text-primary">
              FestDecor
            </Link>
            <span className="text-xs text-muted-foreground">Agenda administrativa</span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/admin"
              className="rounded-lg border border-border px-3 py-2 text-xs font-semibold hover:bg-muted"
            >
              Catálogo
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <AdminAgendaPanel />
      </main>
    </div>
  );
}
