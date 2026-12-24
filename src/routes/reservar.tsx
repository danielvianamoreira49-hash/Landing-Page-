import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { servicesOptions } from "@/lib/bookings";
import { CustomerShell } from "@/components/CustomerShell";
import { BookingForm } from "@/components/BookingForm";
import { buildWhatsAppQuoteUrl } from "@/lib/festdecor";
export const Route = createFileRoute("/reservar")({
  loader: ({ context }) => context.queryClient.ensureQueryData(servicesOptions),
  head: () => ({
    meta: [
      { title: "Orçamento e reserva | FestDecor" },
      {
        name: "description",
        content: "Solicite decoração e pegue e monte em Tamoios, Cabo Frio/RJ.",
      },
      { property: "og:title", content: "Orçamento e reserva | FestDecor" },
      { property: "og:description", content: "Conte como será sua festa e peça um orçamento." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  pendingComponent: () => (
    <p role="status" className="p-8">
      Carregando serviços...
    </p>
  ),
  errorComponent: BookingError,
  notFoundComponent: () => <p>Serviço não encontrado.</p>,
  component: ReservePage,
});
function BookingError() {
  const router = useRouter();
  return (
    <CustomerShell title="Orçamento" intro="Não conseguimos carregar os serviços.">
      <button onClick={() => void router.invalidate()} className="text-primary underline">
        Tentar novamente
      </button>
    </CustomerShell>
  );
}
function ReservePage() {
  const { data } = useSuspenseQuery(servicesOptions);
  return (
    <CustomerShell
      title="Vamos planejar sua festa?"
      intro="Solicite um orçamento de decoração ou pegue e monte. O pedido fica pendente até a confirmação da FestDecor."
    >
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <BookingForm services={data} />
        <aside className="space-y-5">
          <div className="card-asymmetric border bg-card p-5">
            <h2 className="text-xl font-bold text-primary">Com amor, em cada detalhe</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Conte o tema, a data e o número de convidados. Sem cobrança online e sem confirmação
              automática.
            </p>
            <a
              href={buildWhatsAppQuoteUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline"
            >
              Prefiro conversar no WhatsApp
            </a>
          </div>
          {data.map((s) => (
            <article key={s.id} className="card-asymmetric border bg-card p-5">
              <p className="text-xs text-muted-foreground">
                {s.kind === "kit" ? "Pegue e monte" : "Decoração"}
              </p>
              <h2 className="mt-2 text-lg font-bold text-primary">{s.name}</h2>
              <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">
                {s.description}
              </p>
            </article>
          ))}
        </aside>
      </div>
    </CustomerShell>
  );
}
