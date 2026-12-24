import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthForm } from "@/components/AuthForm";
import { CustomerShell } from "@/components/CustomerShell";
import { useCustomer } from "@/components/CustomerSession";
import { safeReturnPath } from "@/lib/customer";
export const Route = createFileRoute("/entrar")({
  validateSearch: (s: Record<string, unknown>): { next?: string } =>
    typeof s["next"] === "string" ? { next: safeReturnPath(s["next"]) } : {},
  head: () => ({
    meta: [
      { title: "Entrar | FestDecor" },
      { name: "description", content: "Entre na sua conta para solicitar um orçamento FestDecor." },
      { property: "og:title", content: "Entrar | FestDecor" },
      { property: "og:description", content: "Sua festa começa com um pedido de orçamento." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: LoginPage,
});
function LoginPage() {
  const { user, loading } = useCustomer();
  const { next } = Route.useSearch();
  return (
    <CustomerShell
      title="Sua festa começa aqui"
      intro="Acesse sua conta para pedir um orçamento e acompanhar suas solicitações."
    >
      {loading ? (
        <p role="status">Verificando sua conta...</p>
      ) : user ? (
        <div className="card-asymmetric border bg-card p-6">
          <p>Você já está conectado.</p>
          <Link to={safeReturnPath(next)} className="mt-4 inline-block text-primary underline">
            Continuar
          </Link>
        </div>
      ) : (
        <AuthForm returnTo={safeReturnPath(next)} />
      )}
    </CustomerShell>
  );
}
