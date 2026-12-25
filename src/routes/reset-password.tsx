import { createFileRoute, Link } from "@tanstack/react-router";
import { CustomerShell } from "@/components/CustomerShell";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Redefinir senha | FestDecor" },
      { name: "description", content: "Recupere o acesso à sua conta FestDecor." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPage,
});

function ResetPage() {
  return (
    <CustomerShell
      title="Redefinir senha"
      intro="A recuperação de senha é feita por um código temporário enviado ao seu e-mail."
    >
      <div className="card-asymmetric mx-auto max-w-md border bg-card p-6">
        <p className="text-sm leading-relaxed text-muted-foreground">
          Abra a tela de acesso, escolha “Recuperar senha”, informe seu e-mail e siga as instruções
          para validar o código e criar uma nova senha.
        </p>
        <Button asChild className="mt-5">
          <Link to="/entrar">Ir para a recuperação de acesso</Link>
        </Button>
      </div>
    </CustomerShell>
  );
}
