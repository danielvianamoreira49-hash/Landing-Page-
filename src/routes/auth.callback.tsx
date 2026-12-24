import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { safeReturnPath, authError } from "@/lib/customer";
import { CustomerShell } from "@/components/CustomerShell";
export const Route = createFileRoute("/auth/callback")({
  head: () => ({
    meta: [
      { title: "Confirmar acesso | FestDecor" },
      { name: "description", content: "Confirmação segura do acesso FestDecor." },
      { property: "og:title", content: "Confirmar acesso | FestDecor" },
      { property: "og:description", content: "Confirmação segura do acesso." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CallbackPage,
});
function CallbackPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    async function finish() {
      try {
        const url = new URL(window.location.href);
        const hash = new URLSearchParams(url.hash.slice(1));
        if (url.searchParams.get("error") || hash.get("error"))
          throw new Error("Link expired or provider access denied");
        const code = url.searchParams.get("code");
        if (code) {
          const result = await supabase.auth.exchangeCodeForSession(code);
          if (result.error) throw result.error;
        }
        const { data, error } = await supabase.auth.getUser();
        if (error || !data.user) throw error ?? new Error("Link expired");
        if (active)
          await navigate({ to: safeReturnPath(url.searchParams.get("next")), replace: true });
      } catch (err) {
        if (active) setError(authError(err as { message: string }));
      }
    }
    void finish();
    return () => {
      active = false;
    };
  }, [navigate]);
  return (
    <CustomerShell title="Confirmando seu acesso" intro="Estamos verificando seu link seguro.">
      {error ? (
        <div>
          <p role="alert">{error}</p>
          <Link to="/entrar" className="text-primary underline">
            Voltar ao acesso
          </Link>
        </div>
      ) : (
        <p role="status">Verificando...</p>
      )}
    </CustomerShell>
  );
}
