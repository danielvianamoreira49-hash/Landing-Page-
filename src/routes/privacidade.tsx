import { createFileRoute, Link } from "@tanstack/react-router";
import { CustomerShell } from "@/components/CustomerShell";
import { WHATSAPP_URL, INSTAGRAM_URL } from "@/lib/festdecor";

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [
      { title: "Privacidade e dados | FestDecor" },
      {
        name: "description",
        content:
          "Entenda como a FestDecor usa os dados necessários para contas e pedidos de orçamento.",
      },
      { name: "robots", content: "index,follow" },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <CustomerShell
      title="Privacidade e dados"
      intro="Esta página explica quais dados usamos para manter sua conta e responder aos pedidos de orçamento."
    >
      <article className="mx-auto max-w-3xl space-y-8 text-sm leading-relaxed text-muted-foreground">
        <p>Última atualização: 24 de dezembro de 2026.</p>
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-primary">1. Quem trata os dados</h2>
          <p>
            Este site é operado pela Fest e Decor Viana’s – Empress (FestDecor), com atendimento em
            Tamoios, Cabo Frio/RJ. Para dúvidas sobre privacidade, use os canais oficiais indicados
            no final desta página.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-primary">2. Quais dados podem ser coletados</h2>
          <p>
            Ao criar uma conta, podemos receber seu nome, e-mail, telefone e informações necessárias
            para autenticar seu acesso. Ao pedir um orçamento, coletamos também o serviço ou kit
            escolhido, data e horários do evento, endereço ou local, quantidade estimada de
            convidados e observações que você decidir informar.
          </p>
          <p>
            O provedor de autenticação pode receber identificadores técnicos necessários para
            validar o login. Se você escolher Google ou Apple, o respectivo provedor participa do
            processo de autenticação. No login por telefone, o provedor de SMS participa do envio do
            código.
          </p>
          <p>
            Não envie senhas, documentos, informações financeiras ou dados sensíveis no campo de
            observações do orçamento.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-primary">3. Para que usamos os dados</h2>
          <p>
            Usamos as informações para criar e proteger sua conta, receber e avaliar pedidos de
            orçamento, verificar disponibilidade, conversar com você sobre o evento, atualizar o
            andamento da solicitação, prevenir abuso e cumprir obrigações legais aplicáveis.
          </p>
          <p>
            O pedido enviado pelo site fica pendente até a FestDecor analisar e confirmar. O site
            não processa pagamento de decoração nem confirma uma reserva automaticamente.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-primary">
            4. Com quem os dados podem ser compartilhados
          </h2>
          <p>
            Os dados necessários podem ser processados pela infraestrutura de hospedagem, banco de
            dados e autenticação usada pelo site, pelos provedores de login ou SMS que você escolher
            e pelos canais de atendimento quando você decidir continuar a conversa no WhatsApp ou
            Instagram.
          </p>
          <p>
            Links de produtos podem levar à Shopee. Compras feitas na Shopee são tratadas pela
            própria plataforma e pelo vendedor, conforme as políticas deles. A FestDecor não recebe
            os dados de pagamento da compra feita diretamente na Shopee por meio deste site.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-primary">5. Armazenamento e segurança</h2>
          <p>
            Os dados da conta e das solicitações ficam nos serviços de autenticação e banco de dados
            conectados ao site. Aplicamos controles de acesso para que clientes consultem suas
            próprias informações e a administração da FestDecor gerencie as solicitações. Nenhum
            sistema conectado à internet pode prometer segurança absoluta.
          </p>
          <p>
            Mantemos os dados pelo tempo necessário para atender às finalidades informadas,
            administrar solicitações e cumprir obrigações legais. Quando não forem mais necessários,
            poderão ser excluídos ou anonimizados, conforme aplicável.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-primary">6. Seus direitos e solicitações</h2>
          <p>
            Você pode solicitar informações sobre o tratamento, acesso, correção ou atualização de
            dados, bem como pedir exclusão quando ela for aplicável. Algumas informações podem
            precisar ser mantidas para cumprir obrigações legais ou resguardar direitos.
          </p>
          <p>
            Para fazer uma solicitação, entre em contato pelo WhatsApp ou Instagram oficiais. Por
            segurança, poderemos pedir informações suficientes para confirmar que você é titular da
            conta antes de tratar o pedido.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary underline"
            >
              Falar pelo WhatsApp
            </a>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary underline"
            >
              Instagram oficial
            </a>
          </div>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-primary">7. Alterações nesta página</h2>
          <p>
            Podemos atualizar este aviso quando as funcionalidades ou os serviços usados pelo site
            mudarem. A data no início da página indica a versão mais recente.
          </p>
        </section>
        <div className="border-t pt-5">
          <Link to="/termos" className="font-semibold text-primary underline">
            Ler termos de uso
          </Link>
        </div>
      </article>
    </CustomerShell>
  );
}
