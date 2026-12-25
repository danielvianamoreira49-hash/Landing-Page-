import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AccountLink } from "@/components/CustomerShell";
import {
  ChevronDown,
  ExternalLink,
  Instagram,
  MessageCircle,
  Search,
  ShoppingBag,
} from "lucide-react";
import { useMemo, useState } from "react";
import { BalloonGarland } from "@/components/BalloonGarland";
import { ProductDetailModal } from "@/components/ProductDetailModal";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  buildWhatsAppQuoteUrl,
  FAQ_ITEMS,
  formatBRL,
  HOW_TO_BUY_STEPS,
  INSTAGRAM_URL,
  isSafeHttpUrl,
  WHATSAPP_CATALOG_URL,
  WHATSAPP_URL,
} from "@/lib/festdecor";
import { type ProductItem, productsQueryOptions } from "@/lib/products";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Fest e Decor Viana’s – Empress | FestDecor" },
      {
        name: "description",
        content:
          "Decoração e pegue e monte em Tamoios, Cabo Frio/RJ. Kits festa e itens de decoração selecionados na Shopee.",
      },
      { property: "og:title", content: "Fest e Decor Viana’s – Empress | FestDecor" },
      {
        property: "og:description",
        content:
          "Decoração e pegue e monte em Tamoios, Cabo Frio/RJ. Kits festa e itens de decoração selecionados na Shopee.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { data: products = [], isLoading } = useQuery(productsQueryOptions);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todas");
  const [activeProduct, setActiveProduct] = useState<ProductItem | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.categoria))).sort((a, b) =>
      a.localeCompare(b, "pt-BR"),
    );
    return ["Todas", ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCategory = selectedCategory === "Todas" || p.categoria === selectedCategory;
      if (!matchesCategory) return false;
      if (!term) return true;
      return (
        p.nome.toLowerCase().includes(term) ||
        p.categoria.toLowerCase().includes(term) ||
        p.descricao.toLowerCase().includes(term)
      );
    });
  }, [products, search, selectedCategory]);

  const quoteUrl = buildWhatsAppQuoteUrl();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <a href="#topo" className="flex items-center gap-2.5">
            {/* Espaço reservado para o logo da marca */}
            <div className="flex flex-col leading-tight">
              <span className="font-serif text-base font-bold text-primary sm:text-lg">
                FestDecor
              </span>
              <span className="hidden text-[11px] text-muted-foreground sm:block">
                Fest e Decor Viana’s – Empress
              </span>
            </div>
          </a>

          <nav
            aria-label="Navegação principal"
            className="flex flex-wrap items-center gap-3 sm:gap-6"
          >
            <a
              href="#produtos"
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              Produtos
            </a>
            <a href="#sobre" className="text-sm font-medium transition-colors hover:text-primary">
              Sobre
            </a>
            <a href="#contato" className="text-sm font-medium transition-colors hover:text-primary">
              Contato
            </a>
            <ThemeToggle />
            <AccountLink />
          </nav>
        </div>
      </header>

      <main id="topo">
        <BalloonGarland />

        <section className="mx-auto max-w-4xl px-4 pt-6 pb-12 text-center sm:pt-10 sm:pb-16">
          <p className="mb-3 text-xs font-semibold tracking-widest text-brand-sage uppercase">
            Tamoios · Cabo Frio/RJ
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-primary sm:text-6xl">
            Fest e Decor Viana’s – Empress
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Você sonha, nós materializamos com amor. Decoração e pegue e monte em Tamoios, Cabo
            Frio/RJ.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/reservar"
              className="inline-flex items-center rounded-full bg-primary px-7 py-3 text-sm font-semibold text-primary-foreground"
            >
              Pedir orçamento de festa
            </Link>
            <a
              href="#produtos"
              className="inline-flex items-center gap-2 rounded-full border border-primary px-7 py-3 text-sm font-semibold text-primary transition-opacity hover:opacity-90"
            >
              Ver produtos
            </a>
          </div>
        </section>

        <section id="produtos" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-10">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-primary">Produtos</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Links de afiliado: podemos receber comissão se você comprar pela Shopee, sem custo
              extra para você.
            </p>
          </div>

          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por nome, categoria ou descrição..."
                aria-label="Buscar produtos"
                className="w-full rounded-xl border border-input bg-card py-2.5 pr-4 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-ring focus:outline-none"
              />
            </div>
          </div>

          {categories.length > 1 && (
            <div
              className="mb-7 flex flex-wrap gap-2"
              role="group"
              aria-label="Filtrar por categoria"
            >
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-card text-foreground hover:bg-muted"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}

          {isLoading ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              Carregando catálogo...
            </p>
          ) : filteredProducts.length === 0 ? (
            <div className="card-asymmetric border border-border bg-card px-6 py-14 text-center">
              <p className="text-3xl" aria-hidden="true">
                🎈
              </p>
              <p className="mt-3 text-base font-medium text-foreground">
                {products.length === 0
                  ? "Novos produtos chegando em breve."
                  : "Nenhum produto encontrado para essa busca."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => {
                const formattedPrice = formatBRL(product.preco);
                const safeLink = isSafeHttpUrl(product.link);
                return (
                  <article
                    key={product.id}
                    className="card-asymmetric flex flex-col overflow-hidden border border-border bg-card shadow-xs transition-shadow hover:shadow-md"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveProduct(product)}
                      className="relative flex aspect-4/3 w-full items-center justify-center overflow-hidden bg-muted text-left focus:outline-none"
                    >
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.nome}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                        />
                      ) : (
                        <span className="text-5xl" aria-hidden="true">
                          🎈
                        </span>
                      )}
                      {product.destaque && (
                        <span className="absolute top-3 left-3 rounded-full bg-brand-gold px-2.5 py-0.5 text-xs font-semibold text-foreground shadow-xs">
                          Destaque
                        </span>
                      )}
                    </button>

                    <div className="flex flex-1 flex-col p-4">
                      <span className="w-fit rounded-full bg-secondary/40 px-2.5 py-0.5 text-xs font-medium text-foreground">
                        {product.categoria}
                      </span>

                      <button
                        type="button"
                        onClick={() => setActiveProduct(product)}
                        className="mt-2 text-left font-serif text-lg font-semibold text-primary hover:underline"
                      >
                        {product.nome}
                      </button>

                      {formattedPrice && (
                        <p className="mt-1 text-base font-bold text-foreground">{formattedPrice}</p>
                      )}

                      <div className="mt-auto pt-4">
                        {safeLink ? (
                          <a
                            href={product.link}
                            target="_blank"
                            rel="sponsored nofollow noopener noreferrer"
                            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                          >
                            Ver na Shopee
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        ) : (
                          <span
                            aria-disabled="true"
                            className="inline-flex w-full cursor-not-allowed items-center justify-center rounded-lg bg-muted px-4 py-2.5 text-sm font-semibold text-muted-foreground"
                          >
                            Link indisponível
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="border-y border-border bg-muted/45 py-12">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-center text-3xl font-bold text-primary">Como comprar</h2>
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
              {HOW_TO_BUY_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="card-asymmetric border border-border bg-card p-5 text-center"
                >
                  <span className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-pink/40 font-serif text-lg font-bold text-primary">
                    {item.step}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-4 py-14 text-center">
          <h2 className="text-3xl font-bold text-primary">Decoração para a sua festa</h2>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
            A FestDecor também trabalha com decoração e pegue e monte. Conte o tema, a data e o
            número de convidados e peça um orçamento.
          </p>
          <div className="mt-6">
            <a
              href={quoteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
            >
              <MessageCircle className="h-4 w-4" />
              Pedir orçamento no WhatsApp
            </a>
          </div>
        </section>

        <section className="border-t border-border bg-muted/35 py-12">
          <div className="mx-auto max-w-3xl px-4">
            <h2 className="text-center text-3xl font-bold text-primary">Dúvidas frequentes</h2>
            <div className="mt-7 space-y-3">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.question}
                    className="card-asymmetric overflow-hidden border border-border bg-card"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-foreground sm:text-base"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-primary transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-border px-5 py-3.5 text-sm leading-relaxed text-muted-foreground">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="sobre" className="mx-auto max-w-4xl scroll-mt-20 px-4 py-14 text-center">
          <h2 className="text-3xl font-bold text-primary">Sobre nós</h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            Somos a Fest e Decor Viana’s – Empress, a FestDecor de Tamoios, em Cabo Frio/RJ.
            Trabalhamos com decoração de festas e pegue e monte. Aqui reunimos kits e itens de
            decoração selecionados na Shopee para você montar a sua festa com facilidade. Escolha o
            produto, clique e finalize a compra direto na Shopee. Jesus, sócio majoritário!
          </p>
        </section>

        <section id="contato" className="border-t border-border bg-muted/45 scroll-mt-20 py-12">
          <div className="mx-auto max-w-4xl px-4 text-center">
            <h2 className="text-3xl font-bold text-primary">Contato</h2>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
              <a
                href={WHATSAPP_CATALOG_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
              >
                <ShoppingBag className="h-4 w-4 text-brand-sage" />
                Ver catálogo no WhatsApp
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
              >
                <Instagram className="h-4 w-4 text-primary" />
                Instagram
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card px-4 py-8 text-center text-xs leading-relaxed text-muted-foreground">
        <div className="mx-auto max-w-4xl space-y-3">
          <p>
            Alguns links levam à Shopee e podem gerar comissão para a Fest e Decor Viana’s –
            Empress, sem custo extra para você. Preços, estoque e prazos são definidos pela Shopee e
            podem mudar.
          </p>
          <p className="font-medium text-foreground/80">
            Fest e Decor Viana’s – Empress (FestDecor) · Tamoios, Cabo Frio/RJ
          </p>
          <nav
            aria-label="Informações legais"
            className="flex flex-wrap justify-center gap-x-5 gap-y-2 pt-1"
          >
            <Link to="/privacidade" className="underline underline-offset-4 hover:text-primary">
              Privacidade e dados
            </Link>
            <Link to="/termos" className="underline underline-offset-4 hover:text-primary">
              Termos de uso
            </Link>
            <Link to="/reservar" className="underline underline-offset-4 hover:text-primary">
              Pedir orçamento
            </Link>
          </nav>
        </div>
      </footer>

      <ProductDetailModal product={activeProduct} onClose={() => setActiveProduct(null)} />
    </div>
  );
}
