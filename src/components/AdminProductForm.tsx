import { useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/neon/client";
import { deleteProductImage, uploadProductImage } from "@/integrations/neon/storage";
import {
  isShopeeDomain,
  processProductImage,
  productFormSchema,
  SUGGESTED_CATEGORIES,
  type ParsedProductForm,
} from "@/lib/festdecor";
import type { ProductItem } from "@/lib/products";

interface AdminProductFormProps {
  editing: ProductItem | null;
  onSaved: () => void;
  onCancelEdit: () => void;
}

export function AdminProductForm({ editing, onSaved, onCancelEdit }: AdminProductFormProps) {
  const [nome, setNome] = useState(editing?.nome ?? "");
  const [categoria, setCategoria] = useState(editing?.categoria ?? "");
  const [preco, setPreco] = useState(
    editing?.preco !== null && editing?.preco !== undefined ? String(editing.preco) : "",
  );
  const [link, setLink] = useState(editing?.link ?? "");
  const [descricao, setDescricao] = useState(editing?.descricao ?? "");
  const [destaque, setDestaque] = useState(editing?.destaque ?? false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [pendingNonShopee, setPendingNonShopee] = useState<ParsedProductForm | null>(null);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setImageFile(null);
      return;
    }
    if (file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg")) {
      toast.error("Arquivos SVG não são permitidos.");
      e.target.value = "";
      setImageFile(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("A imagem deve ter no máximo 5 MB.");
      e.target.value = "";
      setImageFile(null);
      return;
    }
    setImageFile(file);
  }

  async function persistProduct(parsed: ParsedProductForm) {
    setSaving(true);
    let uploadedKey: string | null = null;
    const previousImagePath = editing?.image_path ?? null;

    try {
      let imagePath = previousImagePath;

      if (imageFile) {
        const jpegBlob = await processProductImage(imageFile);
        uploadedKey = await uploadProductImage(jpegBlob, "image/jpeg");
        imagePath = uploadedKey;
      }

      const payload = {
        nome: parsed.nome,
        categoria: parsed.categoria,
        preco: parsed.preco,
        descricao: parsed.descricao,
        link: parsed.link,
        destaque: parsed.destaque,
        image_path: imagePath,
      };

      if (editing) {
        const { error } = await supabase.from("products").update(payload).eq("id", editing.id);
        if (error) throw new Error(error.message);
      } else {
        const { error } = await supabase.from("products").insert(payload);
        if (error) throw new Error(error.message);
      }

      if (uploadedKey && previousImagePath && previousImagePath !== uploadedKey) {
        try {
          await deleteProductImage(previousImagePath);
        } catch (cleanupError) {
          console.warn("[FestDecor] Could not remove the previous product image:", cleanupError);
        }
      }

      toast.success(
        editing ? "Produto atualizado com sucesso!" : "Produto cadastrado com sucesso!",
      );
      onSaved();
    } catch (err) {
      if (uploadedKey) {
        try {
          await deleteProductImage(uploadedKey);
        } catch (cleanupError) {
          console.warn("[FestDecor] Could not remove an unused product image:", cleanupError);
        }
      }
      toast.error(err instanceof Error ? err.message : "Erro ao salvar produto.");
    } finally {
      setSaving(false);
      setPendingNonShopee(null);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const result = productFormSchema.safeParse({
      nome,
      categoria,
      preco,
      descricao,
      link,
      destaque,
    });

    if (!result.success) {
      const firstError = result.error.issues[0]?.message ?? "Verifique os campos do formulário.";
      toast.error(firstError);
      return;
    }

    if (!isShopeeDomain(result.data.link)) {
      setPendingNonShopee(result.data);
      return;
    }

    await persistProduct(result.data);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="card-asymmetric space-y-4 border border-border bg-card p-5 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl font-bold text-primary">
          {editing ? "Editar produto" : "Novo produto"}
        </h2>
        {editing && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="text-xs font-medium text-muted-foreground underline hover:text-foreground"
          >
            Cancelar edição
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="prod-nome" className="mb-1 block text-xs font-semibold">
            Nome * (máx. 120)
          </label>
          <input
            id="prod-nome"
            type="text"
            required
            maxLength={120}
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="prod-categoria" className="mb-1 block text-xs font-semibold">
            Categoria * (máx. 40)
          </label>
          <input
            id="prod-categoria"
            list="festdecor-categories"
            type="text"
            required
            maxLength={40}
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            placeholder="Escolha ou digite outra..."
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
          />
          <datalist id="festdecor-categories">
            {SUGGESTED_CATEGORIES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>

        <div>
          <label htmlFor="prod-preco" className="mb-1 block text-xs font-semibold">
            Preço em R$ (opcional)
          </label>
          <input
            id="prod-preco"
            type="number"
            step="0.01"
            min="0"
            max="999999"
            value={preco}
            onChange={(e) => setPreco(e.target.value)}
            placeholder="Ex: 89.90"
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="prod-link" className="mb-1 block text-xs font-semibold">
            Link de afiliado Shopee * (https://...)
          </label>
          <input
            id="prod-link"
            type="url"
            required
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="https://s.shopee.com.br/..."
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="prod-descricao" className="mb-1 block text-xs font-semibold">
          Descrição — o que acompanha o kit (máx. 600)
        </label>
        <textarea
          id="prod-descricao"
          rows={4}
          maxLength={600}
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          placeholder="Descreva os itens do kit, medidas ou detalhes importantes..."
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-center">
        <div>
          <label htmlFor="prod-foto" className="mb-1 block text-xs font-semibold">
            Foto (JPG, PNG ou WebP · máx. 5 MB)
          </label>
          <input
            id="prod-foto"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="w-full text-xs text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-secondary-foreground"
          />
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={destaque}
            onChange={(e) => setDestaque(e.target.checked)}
            className="h-4 w-4 rounded border-input accent-primary"
          />
          Marcar como produto em Destaque
        </label>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {saving ? "Salvando..." : editing ? "Salvar alterações" : "Adicionar produto"}
      </button>

      {pendingNonShopee && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4"
        >
          <div className="card-asymmetric w-full max-w-md border border-border bg-card p-5 shadow-xl">
            <h3 className="text-lg font-bold text-primary">Link fora da Shopee</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              O endereço informado não parece ser um domínio oficial da Shopee (shopee.* ou shp.ee).
              Deseja salvar mesmo assim?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingNonShopee(null)}
                className="rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium"
              >
                Voltar e corrigir
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => persistProduct(pendingNonShopee)}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
              >
                Salvar mesmo assim
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
