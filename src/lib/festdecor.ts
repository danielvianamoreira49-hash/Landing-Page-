import { z } from "zod";

export const WHATSAPP_NUMBER = "5522981347805";
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;
export const WHATSAPP_CATALOG_URL = `https://wa.me/c/${WHATSAPP_NUMBER}`;
export const INSTAGRAM_URL = "https://instagram.com/anevianaecia";

export const SUGGESTED_CATEGORIES = [
  "Infantil",
  "Chá de bebê",
  "Chá revelação",
  "Aniversário adulto",
  "Formatura",
  "Fim de ano",
  "Balões e arcos",
  "Painéis",
  "Descartáveis",
] as const;

export const HOW_TO_BUY_STEPS = [
  {
    step: "1",
    title: "Escolha o produto",
    description: "Navegue pelos kits e itens selecionados para a sua festa.",
  },
  {
    step: "2",
    title: "Clique em “Ver na Shopee”",
    description: "Você será levado direto para o anúncio oficial na Shopee.",
  },
  {
    step: "3",
    title: "Finalize na Shopee",
    description: "Pagamento, entrega e suporte são feitos pela Shopee.",
  },
] as const;

export const FAQ_ITEMS = [
  {
    question: "Como faço para comprar?",
    answer:
      "Clique em “Ver na Shopee” no produto desejado. Você será direcionado ao anúncio na Shopee para finalizar a compra diretamente por lá.",
  },
  {
    question: "O preço do site é o preço final?",
    answer:
      "Não, o valor exibido aqui é apenas de referência e pode mudar. O preço válido é sempre o que aparece na Shopee na hora da compra.",
  },
  {
    question: "Quem cuida da entrega, troca e devolução?",
    answer:
      "A Shopee e o vendedor do anúncio, seguindo todas as regras e garantias da Shopee.",
  },
  {
    question: "Pago mais por comprar pelo seu site?",
    answer:
      "Não! Podemos receber uma comissão da Shopee pelas indicações, sem nenhum custo extra para você.",
  },
] as const;

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function isShopeeDomain(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    const host = parsed.hostname.toLowerCase();
    return /(^|\.)shopee\.[a-z.]+$/.test(host) || /(^|\.)shp\.ee$/.test(host);
  } catch {
    return false;
  }
}

export function formatBRL(price: number | null): string | null {
  if (price === null || Number.isNaN(price)) return null;
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(price);
}

export function buildWhatsAppProductUrl(productName: string): string {
  const message = `Olá! Tenho uma dúvida sobre: ${productName}`;
  return `${WHATSAPP_URL}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppQuoteUrl(): string {
  const message = "Olá! Vim pelo site e gostaria de um orçamento de decoração.";
  return `${WHATSAPP_URL}?text=${encodeURIComponent(message)}`;
}

export const productFormSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(1, "Informe o nome do produto.")
    .max(120, "O nome pode ter no máximo 120 caracteres."),
  categoria: z
    .string()
    .trim()
    .min(1, "Informe a categoria.")
    .max(40, "A categoria pode ter no máximo 40 caracteres."),
  preco: z
    .union([
      z.literal(""),
      z.coerce
        .number({ invalid_type_error: "Informe um preço válido." })
        .min(0, "O preço não pode ser negativo.")
        .max(999999, "O preço máximo é R$ 999.999,00."),
    ])
    .transform((val) => (val === "" ? null : val)),
  descricao: z
    .string()
    .max(600, "A descrição pode ter no máximo 600 caracteres."),
  link: z
    .string()
    .trim()
    .min(1, "Informe o link de afiliado.")
    .refine((val) => val.startsWith("https://"), {
      message: "O link deve começar com https://",
    })
    .refine((val) => isSafeHttpUrl(val), {
      message: "Informe uma URL válida.",
    }),
  destaque: z.boolean(),
});

export type ProductFormValues = z.input<typeof productFormSchema>;
export type ParsedProductForm = z.output<typeof productFormSchema>;

export async function processProductImage(file: File): Promise<Blob> {
  const lowerName = file.name.toLowerCase();
  if (file.type === "image/svg+xml" || lowerName.endsWith(".svg")) {
    throw new Error("Arquivos SVG não são permitidos. Envie JPG, PNG ou WebP.");
  }
  if (!file.type.startsWith("image/")) {
    throw new Error("Selecione um arquivo de imagem válido (JPG, PNG ou WebP).");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("A imagem deve ter no máximo 5 MB.");
  }

  const imageBitmap = await createImageBitmap(file);
  const maxSide = 800;
  const scale = Math.min(1, maxSide / Math.max(imageBitmap.width, imageBitmap.height));
  const width = Math.max(1, Math.round(imageBitmap.width * scale));
  const height = Math.max(1, Math.round(imageBitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    imageBitmap.close();
    throw new Error("Não foi possível processar a imagem neste navegador.");
  }

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(imageBitmap, 0, 0, width, height);
  imageBitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/jpeg", 0.85);
  });
  if (!blob) {
    throw new Error("Falha ao converter a imagem para JPEG.");
  }
  return blob;
}