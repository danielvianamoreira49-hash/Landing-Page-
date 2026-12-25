import { describe, expect, it } from "vitest";
import {
  buildWhatsAppProductUrl,
  buildWhatsAppQuoteUrl,
  formatBRL,
  isSafeHttpUrl,
  isShopeeDomain,
  productFormSchema,
} from "@/lib/festdecor";

describe("FestDecor rules and security helpers", () => {
  it("allows only http and https URLs", () => {
    expect(isSafeHttpUrl("https://s.shopee.com.br/abc")).toBe(true);
    expect(isSafeHttpUrl("http://shopee.com.br/item")).toBe(true);
    expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpUrl("data:text/html,hi")).toBe(false);
    expect(isSafeHttpUrl("not-a-url")).toBe(false);
  });

  it("detects Shopee affiliate domains", () => {
    expect(isShopeeDomain("https://shopee.com.br/kit-festa")).toBe(true);
    expect(isShopeeDomain("https://s.shopee.com.br/12345")).toBe(true);
    expect(isShopeeDomain("https://shp.ee/abcde")).toBe(true);
    expect(isShopeeDomain("https://example.com/shopee")).toBe(false);
  });

  it("validates product form limits and https prefix", () => {
    const valid = productFormSchema.safeParse({
      nome: "Kit Pegue e Monte Safari",
      categoria: "Infantil",
      preco: "149.90",
      descricao: "Painel redondo e capas de cilindro",
      link: "https://s.shopee.com.br/safari",
      destaque: true,
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.preco).toBe(149.9);
    }

    const invalidLink = productFormSchema.safeParse({
      nome: "Kit",
      categoria: "Infantil",
      preco: "",
      descricao: "",
      link: "http://shopee.com.br/x",
      destaque: false,
    });
    expect(invalidLink.success).toBe(false);

    const negativePrice = productFormSchema.safeParse({
      nome: "Kit",
      categoria: "Infantil",
      preco: "-5",
      descricao: "",
      link: "https://shopee.com.br/x",
      destaque: false,
    });
    expect(negativePrice.success).toBe(false);
  });

  it("builds WhatsApp URLs with encoded Portuguese messages", () => {
    expect(buildWhatsAppProductUrl("Kit Jardim")).toBe(
      "https://wa.me/5522981347805?text=Ol%C3%A1!%20Tenho%20uma%20d%C3%BAvida%20sobre%3A%20Kit%20Jardim",
    );
    expect(buildWhatsAppQuoteUrl()).toBe(
      "https://wa.me/5522981347805?text=Ol%C3%A1!%20Vim%20pelo%20site%20e%20gostaria%20de%20um%20or%C3%A7amento%20de%20decora%C3%A7%C3%A3o.",
    );
  });

  it("formats BRL prices", () => {
    expect(formatBRL(null)).toBeNull();
    expect(formatBRL(89.9)).toContain("89,90");
  });
});
