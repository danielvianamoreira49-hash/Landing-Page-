import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/neon/client";
import { getProductImageUrl } from "@/integrations/neon/storage";

export interface ProductItem {
  id: string;
  nome: string;
  categoria: string;
  preco: number | null;
  descricao: string;
  link: string;
  image_path: string | null;
  image_url: string | null;
  destaque: boolean;
  created_at: string;
}

export async function fetchProducts(): Promise<ProductItem[]> {
  const { data, error } = await supabase
    .from("products")
    .select("id, nome, categoria, preco, descricao, link, image_path, destaque, created_at")
    .order("destaque", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => ({
    id: row.id,
    nome: row.nome,
    categoria: row.categoria,
    preco: row.preco !== null ? Number(row.preco) : null,
    descricao: row.descricao,
    link: row.link,
    image_path: row.image_path,
    image_url: getProductImageUrl(row.image_path),
    destaque: row.destaque,
    created_at: row.created_at,
  }));
}

export const productsQueryOptions = queryOptions({
  queryKey: ["products"],
  queryFn: fetchProducts,
  staleTime: 30_000,
});
