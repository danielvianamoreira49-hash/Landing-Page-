import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { authError, passwordSchema, phoneSchema, smsOtpSchema } from "@/lib/customer";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

type Mode = "login" | "signup" | "magic" | "phone" | "reset";
export function AuthForm({
  returnTo = "/minha-conta",
}: {
  returnTo?: "/minha-conta" | "/reservar";
}) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [phoneSent, setPhoneSent] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [cooldown, setCooldown] = useState(0);
  useEffect(() => {
    if (!cooldown) return;
    const timer = window.setTimeout(() => setCooldown((v) => Math.max(0, v - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const callback = `${window.location.origin}/auth/callback?next=${encodeURIComponent(returnTo)}`;
      if (mode === "phone") {
        const parsed = phoneSchema.parse(phone);
        if (phoneSent) {
          if (!smsOtpSchema.safeParse(otp).success) {
            setError("Digite o código de 6 dígitos recebido por SMS.");
            return;
          }
          const { error } = await supabase.auth.verifyOtp({
            phone: parsed,
            token: otp,
            type: "sms",
          });
          if (error) throw error;
          await navigate({ to: returnTo });
        } else {
          if (cooldown) return;
          const { error } = await supabase.auth.signInWithOtp({ phone: parsed });
          if (error) throw error;
          setPhoneSent(true);
          setCooldown(60);
          setMessage("Código enviado. Digite o código recebido por SMS.");
        }
      } else if (mode === "signup") {
        passwordSchema.parse(password);
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: callback },
        });
        if (error) throw error;
        if (data.user?.identities?.length === 0) {
          setMessage(
            "Se você já possui conta, entre ou recupere sua senha. Caso contrário, verifique seu e-mail.",
          );
        } else if (!data.session)
          setMessage("Confira seu e-mail para confirmar a conta. Verifique também o spam.");
        else await navigate({ to: returnTo });
        setCooldown(60);
      } else if (mode === "magic") {
        if (cooldown) return;
        const { error } = await supabase.auth.signInWithOtp({
          email: email.trim(),
          options: { emailRedirectTo: callback, shouldCreateUser: false },
        });
        if (error) throw error;
        setCooldown(60);
        setMessage("Confira seu e-mail: enviamos um link seguro para entrar.");
      } else if (mode === "reset") {
        if (cooldown) return;
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setCooldown(60);
        setMessage(
          "Se houver uma conta com este e-mail, você receberá um link para redefinir a senha.",
        );
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        await navigate({ to: returnTo });
      }
    } catch (err) {
      setError(
        err instanceof Error && err.name === "ZodError"
          ? "Confira os campos. Senha: no mínimo 8 caracteres. Telefone: inclua DDD e código do país."
          : authError(
              err as { message: string; code?: string },
              mode === "phone" ? "SMS" : undefined,
            ),
      );
    } finally {
      setBusy(false);
    }
  }
  async function social(provider: "google" | "apple") {
    if (!acceptedTerms) {
      setError("Aceite os Termos de uso e o Aviso de privacidade para continuar.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(returnTo)}`;
      const authMode = String(import.meta.env["VITE_AUTH_MODE"] ?? "lovable").toLowerCase();

      if (authMode === "supabase") {
        const { error } = await supabase.auth.signInWithOAuth({
          provider,
          options: { redirectTo },
        });
        if (error) throw error;
        return;
      }

      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: redirectTo });
      if (result.error) throw result.error;
      if (!result.redirected) {
        const { data } = await supabase.auth.getUser();
        if (data.user) await navigate({ to: returnTo });
      }
    } catch (err) {
      setError(authError(err as { message: string }, provider === "apple" ? "Apple" : "Google"));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="card-asymmetric mx-auto max-w-md border bg-card p-5 sm:p-7">
      <div className="mb-3 rounded-lg bg-muted/60 p-3">
        <label className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(event) => setAcceptedTerms(event.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
          />
          <span>
            Para continuar com Google ou Apple, concordo com os{" "}
            <a
              href="/termos"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary underline"
            >
              Termos de uso
            </a>{" "}
            e li o{" "}
            <a
              href="/privacidade"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary underline"
            >
              Aviso de privacidade
            </a>
            .
          </span>
        </label>
      </div>
      <div className="grid gap-3">
        <Button
          type="button"
          variant="outline"
          className="h-11"
          disabled={busy || !acceptedTerms}
          onClick={() => void social("google")}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
            />
          </svg>
          Continuar com Google
        </Button>
        <Button
          type="button"
          variant="outline"
          className="apple-signin h-11"
          disabled={busy || !acceptedTerms}
          onClick={() => void social("apple")}
        >
          Continuar com Apple
        </Button>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Apple: requer configuração do responsável. SMS: configuração ainda não verificada. Use
          e-mail se não estiverem disponíveis.
        </p>
      </div>
      <div className="my-5 border-t" />
      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Método de acesso">
        {(
          [
            ["login", "E-mail e senha"],
            ["signup", "Criar conta"],
            ["magic", "Link por e-mail"],
            ["phone", "SMS"],
          ] as const
        ).map(([key, label]) => (
          <Button
            type="button"
            key={key}
            variant={mode === key ? "default" : "outline"}
            aria-pressed={mode === key}
            disabled={busy}
            onClick={() => {
              setMode(key);
              if (key !== "phone") {
                setPhoneSent(false);
                setOtp("");
              }
              setMessage("");
              setError("");
            }}
          >
            {label}
          </Button>
        ))}
      </div>
      <form onSubmit={submit} className="space-y-4">
        {mode === "phone" ? (
          <>
            <div>
              <Label htmlFor="customer-phone">Telefone com DDD</Label>
              <Input
                id="customer-phone"
                type="tel"
                autoComplete="tel"
                placeholder="(22) 99999-9999"
                required
                value={phone}
                disabled={phoneSent}
                onChange={(e) => setPhone(e.target.value)}
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Brasil: adicionamos +55. Outros países: informe + e código.
              </p>
            </div>
            {phoneSent && (
              <div>
                <Label htmlFor="customer-otp">Código SMS</Label>
                <Input
                  id="customer-otp"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />
              </div>
            )}
          </>
        ) : (
          <div>
            <Label htmlFor="customer-email">E-mail</Label>
            <Input
              id="customer-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        )}
        {(mode === "login" || mode === "signup") && (
          <div>
            <Label htmlFor="customer-password">Senha</Label>
            <Input
              id="customer-password"
              type="password"
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              minLength={mode === "signup" ? 8 : 1}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {mode === "signup" && (
              <p className="mt-1 text-xs text-muted-foreground">
                No mínimo 8 caracteres. Sua conta é de cliente, não de administrador.
              </p>
            )}
            {(mode === "signup" || (mode === "phone" && !phoneSent)) && (
              <label className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                <input
                  type="checkbox"
                  name="accept_terms"
                  required
                  className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
                />
                <span>
                  Li e aceito os{" "}
                  <a
                    href="/termos"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-primary underline"
                  >
                    Termos de uso
                  </a>{" "}
                  e o{" "}
                  <a
                    href="/privacidade"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-primary underline"
                  >
                    Aviso de privacidade
                  </a>
                  .
                </span>
              </label>
            )}
          </div>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="rounded-lg bg-muted p-3 text-sm">
            {message}
          </p>
        )}
        <Button
          className="h-11 w-full"
          disabled={
            busy ||
            (cooldown > 0 &&
              (mode === "magic" ||
                mode === "reset" ||
                mode === "signup" ||
                (mode === "phone" && !phoneSent)))
          }
        >
          {busy
            ? "Aguarde..."
            : mode === "signup"
              ? "Cadastrar cliente"
              : mode === "magic"
                ? "Enviar link de acesso"
                : mode === "reset"
                  ? "Enviar link de recuperação"
                  : mode === "phone"
                    ? phoneSent
                      ? "Verificar código"
                      : "Enviar código SMS"
                    : "Entrar"}
        </Button>
        {cooldown > 0 && (
          <p role="status" className="text-xs text-muted-foreground">
            Novo envio em {cooldown}s.
          </p>
        )}
        {mode === "phone" && phoneSent && (
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={busy || cooldown > 0}
              onClick={() => {
                setPhoneSent(false);
                setOtp("");
              }}
            >
              Solicitar novo código
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setPhoneSent(false);
                setOtp("");
              }}
            >
              Alterar telefone
            </Button>
          </div>
        )}
      </form>
      <Button
        type="button"
        variant="link"
        className="mt-2"
        onClick={() => {
          setMode("reset");
          setMessage("");
          setError("");
        }}
      >
        Esqueci minha senha
      </Button>
    </div>
  );
}
