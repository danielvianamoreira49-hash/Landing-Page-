import { createFileRoute } from "@tanstack/react-router";
import { CustomerShell } from "@/components/CustomerShell";
import { AccountPanel } from "@/components/AccountPanel";
export const Route = createFileRoute("/minha-conta")({
  head: () => ({
    meta: [
      { title: "Minha conta | FestDecor" },
      {
        name: "description",
        content: "Acompanhe suas solicitações e atualize seu perfil FestDecor.",
      },
      { property: "og:title", content: "Minha conta | FestDecor" },
      { property: "og:description", content: "Sua conta e solicitações FestDecor." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => (
    <CustomerShell title="Minha conta" intro="Seus dados e pedidos de orçamento, em um só lugar.">
      <AccountPanel />
    </CustomerShell>
  ),
});
