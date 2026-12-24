import { createFileRoute, Link } from "@tanstack/react-router";
import { CustomerShell } from "@/components/CustomerShell";
import { WHATSAPP_URL } from "@/lib/festdecor";

export const Route = createFileRoute("/termos")({
  head: () => ({
    meta: [
      { title: "Termos de uso | FestDecor" },
      {
        name: "description",
        content: "Regras para uso do site, produtos afiliados e pedidos de orçamento FestDecor.",
      },
      { name: "robots", content: "index,follow" },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <CustomerShell
      title="Termos de uso"
      intro="Regras simples para navegar no catálogo, criar uma conta e solicitar um orçamento."
    >
      <article className="mx-auto max-w-3xl space-y-8 text-sm leading-relaxed text-muted-foreground">
        <p>Última atualização: 24 de dezembro de 2026.</p>
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-primary">1. Sobre o site</h2>
          <p>
            A Fest e Decor Viana’s – Empress (FestDecor) apresenta serviços de decoração e opções de
            pegue e monte, além de reunir produtos de terceiros que podem ser acessados por links de
            afiliado. O site é informativo e facilita o contato e o pedido de orçamento.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-primary">2. Contas de clientes</h2>
          <p>
            Você deve informar dados corretos, manter a segurança dos seus métodos de acesso e
            utilizar a conta apenas para finalidades legítimas. A conta de cliente não concede
            acesso ao painel administrativo nem a dados de outras pessoas.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-primary">3. Pedidos de orçamento e reservas</h2>
          <p>
            Enviar o formulário representa um pedido de orçamento, não uma reserva confirmada,
            contrato fechado ou garantia de disponibilidade. A solicitação começa pendente e depende
            da análise e confirmação expressa da FestDecor.
          </p>
          <p>
            A FestDecor poderá entrar em contato para confirmar detalhes, horários, local,
            disponibilidade e condições do serviço. Não há cobrança nem pagamento online de
            decoração por meio deste site.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-primary">4. Produtos e links de afiliado</h2>
          <p>
            Alguns links levam à Shopee e podem gerar comissão para a FestDecor sem custo extra para
            você. A compra é concluída diretamente na plataforma externa. Preço, estoque, entrega,
            pagamento, troca e devolução seguem as informações e regras apresentadas pela Shopee e
            pelo vendedor no momento da compra.
          </p>
          <p>
            A FestDecor não controla páginas externas e recomenda que você confira o vendedor,
            preço, prazo e condições antes de concluir uma compra.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-primary">5. Uso adequado</h2>
          <p>
            Não tente acessar áreas administrativas, contas de terceiros ou dados que não pertencem
            a você. Não envie conteúdo ilegal, abusivo ou informações pessoais desnecessárias nos
            campos do site.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-primary">6. Atualizações e contato</h2>
          <p>
            Funcionalidades, catálogo e estes termos podem ser atualizados. Para esclarecer dúvidas
            sobre um orçamento ou o uso do site, fale com a FestDecor pelo WhatsApp.
          </p>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block font-semibold text-primary underline"
          >
            Falar com a FestDecor
          </a>
        </section>
        <div className="border-t pt-5">
          <Link to="/privacidade" className="font-semibold text-primary underline">
            Ler aviso de privacidade
          </Link>
        </div>
      </article>
    </CustomerShell>
  );
}
