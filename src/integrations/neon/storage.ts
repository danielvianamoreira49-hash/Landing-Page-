import { neonAuth } from "./client";

const FUNCTION_URL =
  import.meta.env["VITE_NEON_STORAGE_FUNCTION_URL"] ||
  "https://br-dry-grass-bl6ova1a-festdecorimages.compute.c-17.us-east-1.aws.neon.tech";

const PUBLIC_STORAGE_URL =
  "https://br-dry-grass-bl6ova1a.storage.c-17.us-east-1.aws.neon.tech/product-images";

async function getAccessToken(): Promise<string> {
  const { data, error } = await neonAuth.getSession();
  if (error) throw new Error(error.message);
  const token = data?.session?.token;
  if (!token) throw new Error("Entre novamente para gerenciar as imagens.");
  return token;
}

async function requestSignedUrl(input: {
  action: "upload" | "delete";
  contentType?: string;
  key?: string;
}): Promise<{ url: string; method: string; headers: Record<string, string>; key: string }> {
  const token = await getAccessToken();
  const response = await fetch(`${FUNCTION_URL.replace(/\/$/, "")}/images/presign`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(input),
  });
  const result = (await response.json()) as {
    url?: string;
    method?: string;
    headers?: Record<string, string>;
    key?: string;
    error?: string;
  };
  if (!response.ok || !result.url || !result.method || !result.key) {
    throw new Error(result.error || "Não foi possível autorizar a operação de imagem.");
  }
  return {
    url: result.url,
    method: result.method,
    headers: result.headers ?? {},
    key: result.key,
  };
}

export async function uploadProductImage(file: Blob, contentType: string): Promise<string> {
  const signed = await requestSignedUrl({ action: "upload", contentType });
  const response = await fetch(signed.url, {
    method: signed.method,
    headers: { ...signed.headers, "content-type": contentType },
    body: file,
  });
  if (!response.ok) throw new Error("Não foi possível enviar a imagem ao armazenamento.");
  return signed.key;
}

export async function deleteProductImage(key: string): Promise<void> {
  if (!key) return;
  const signed = await requestSignedUrl({ action: "delete", key });
  const response = await fetch(signed.url, {
    method: signed.method,
    headers: signed.headers,
  });
  if (!response.ok) throw new Error("Não foi possível remover a imagem antiga.");
}

export function getProductImageUrl(key: string | null): string | null {
  if (!key) return null;
  const safeKey = key.split("/").map(encodeURIComponent).join("/");
  return `${PUBLIC_STORAGE_URL}/${safeKey}`;
}
