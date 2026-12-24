import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { passwordSchema, authError } from "@/lib/customer";
import { CustomerShell } from "@/components/CustomerShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Redefinir senha | FestDecor" },
      { name: "description", content: "Redefina sua senha com um link seguro." },
      { property: "og:title", content: "Redefinir senha | FestDecor" },
      { property: "og:description", content: "Recuperação segura da sua conta." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPage,
});
function ResetPage() {
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const url = new URL(window.location.href);
        const hash = new URLSearchParams(url.hash.slice(1));
        const recovery = hash.get("type") === "recovery";
        const code = url.searchParams.get("code");
        if (code) {
          const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
          if (exchangeError) throw exchangeError;
        }
        const { data, error: userError } = await supabase.auth.getUser();
        if (userError) throw userError;
        if (active) {
          setReady(Boolean(data.user && (recovery || code)));
          setChecking(false);
        }
      } catch (err) {
        if (active) {
          setError(authError(err as { message: string; code?: string | undefined }));
          setReady(false);
          setChecking(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("As senhas não coincidem.");
      return;
    }
    const parsed = passwordSchema.safeParse(password);
    if (!parsed.success) {
      setError("Use pelo menos 8 caracteres.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) setError(authError(error));
    else setMessage("Senha atualizada. Você pode acessar sua conta.");
  }
  return (
    <CustomerShell title="Redefinir senha" intro="Escolha uma nova senha para sua conta.">
      <div className="card-asymmetric mx-auto max-w-md border bg-card p-6">
        {checking ? (
          <p role="status">Verificando link...</p>
        ) : message ? (
          <>
            <p role="status">{message}</p>
            <Link to="/minha-conta" className="text-primary underline">
              Minha conta
            </Link>
          </>
        ) : ready ? (
          <form onSubmit={submit} className="space-y-4">
            <Label htmlFor="new-password">Nova senha</Label>
            <Input
              id="new-password"
              autoComplete="new-password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Label htmlFor="confirm-password">Confirmar nova senha</Label>
            <Input
              id="confirm-password"
              autoComplete="new-password"
              type="password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
            {error && <p role="alert">{error}</p>}
            <Button disabled={busy}>{busy ? "Salvando..." : "Salvar nova senha"}</Button>
          </form>
        ) : (
          <>
            <p role="alert">
              {error || "Link inválido ou expirado. Solicite um novo link de recuperação."}
            </p>
            <Link to="/entrar" className="text-primary underline">
              Recuperar acesso
            </Link>
          </>
        )}
      </div>
    </CustomerShell>
  );
}
