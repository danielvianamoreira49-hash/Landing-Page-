import { ExternalLink, MessageCircle, X } from "lucide-react";
import { useEffect } from "react";
import { buildWhatsAppProductUrl, formatBRL, isSafeHttpUrl } from "@/lib/festdecor";
import type { ProductItem } from "@/lib/products";

interface ProductDetailModalProps {
  product: ProductItem | null;
  onClose: () => void;
}

export function ProductDetailModal({ product, onClose }: ProductDetailModalProps) {
  useEffect(() => {
    if (!product) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const formattedPrice = formatBRL(product.preco);
  const safeShopeeLink = isSafeHttpUrl(product.link);
  const whatsappUrl = buildWhatsAppProductUrl(product.nome);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="card-asymmetric relative max-h-[90vh] w-full max-w-lg overflow-y-auto border border-border bg-card p-5 text-card-foreground shadow-xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar detalhes do produto"
          className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background/90 text-foreground transition-colors hover:bg-muted"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-4 flex aspect-4/3 w-full items-center justify-center overflow-hidden rounded-xl bg-muted">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.nome}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-6xl" aria-hidden="true">
              🎈
            </span>
          )}
        </div>

        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-secondary/40 px-2.5 py-0.5 text-xs font-medium text-foreground">
            {product.categoria}
          </span>
          {product.destaque && (
            <span className="rounded-full bg-brand-gold/30 px-2.5 py-0.5 text-xs font-semibold text-foreground">
              Destaque
            </span>
          )}
        </div>

        <h3 id="product-modal-title" className="text-2xl font-semibold text-primary">
          {product.nome}
        </h3>

        {formattedPrice && (
          <p className="mt-1 text-xl font-bold text-foreground">{formattedPrice}</p>
        )}

        {product.descricao.trim().length > 0 && (
          <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-foreground/90">
            {product.descricao}
          </div>
        )}

        <p className="mt-4 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
          Preço de referência. O valor final é o da Shopee na hora da compra.
        </p>

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          {safeShopeeLink ? (
            <a
              href={product.link}
              target="_blank"
              rel="sponsored nofollow noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Ver na Shopee
              <ExternalLink className="h-4 w-4" />
            </a>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex flex-1 cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-muted px-4 py-2.5 text-sm font-semibold text-muted-foreground"
            >
              Link indisponível
            </span>
          )}

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
          >
            <MessageCircle className="h-4 w-4 text-brand-sage" />
            Tirar dúvida
          </a>
        </div>
      </div>
    </div>
  );
}
