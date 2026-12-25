import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { supabase, neonAuth } from "@/integrations/neon/client";
import { authError, passwordSchema } from "@/lib/customer";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

type Mode = "login" | "signup" | "magic" | "reset";

export function AuthForm({
  returnTo = "/minha-conta",
}: {
  returnTo?: "/minha-conta" | "/reservar";
}) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (!cooldown) return;
    const timer = window.setTimeout(() => setCooldown((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (mode === "signup" && !acceptedTerms) {
      setError("Aceite os Termos de uso e o Aviso de privacidade para continuar.");
      setMessage("");
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");
    try {
      const callback = `${window.location.origin}/auth/callback?next=${encodeURIComponent(returnTo)}`;

      if (mode === "signup") {
        passwordSchema.parse(password);
        const { data, error: authFailure } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: callback },
        });
        if (authFailure) throw authFailure;
        if (data.user?.identities?.length === 0) {
          setMessage(
            "Se você já possui conta, entre ou recupere sua senha. Caso contrário, verifique seu e-mail.",
          );
        } else if (!data.session) {
          setMessage("Cadastro iniciado. Confira seu e-mail para concluir a confirmação.");
        } else {
          await navigate({ to: returnTo });
        }
        setCooldown(60);
      } else if (mode === "magic") {
        if (cooldown) return;
        const { error: authFailure } = await supabase.auth.signInWithOtp({
          email: email.trim(),
          options: { emailRedirectTo: callback, shouldCreateUser: false },
        });
        if (authFailure) throw authFailure;
        setCooldown(60);
        setMessage("Confira seu e-mail: enviamos um link seguro para entrar.");
      } else if (mode === "reset") {
        if (!resetSent) {
          if (cooldown) return;
          const { error: authFailure } = await neonAuth.forgetPassword.emailOtp({
            email: email.trim(),
          });
          if (authFailure) throw authFailure;
          setResetSent(true);
          setCooldown(60);
          setMessage("Enviamos um código de recuperação. Digite-o abaixo com sua nova senha.");
        } else {
          if (!/^\d{6}$/.test(otp)) {
            setError("Digite o código de 6 dígitos recebido por e-mail.");
            return;
          }
          if (password !== confirmPassword) {
            setError("As senhas não coincidem.");
            return;
          }
          passwordSchema.parse(password);
          const { error: authFailure } = await neonAuth.emailOtp.resetPassword({
            email: email.trim(),
            otp,
            password,
          });
          if (authFailure) throw authFailure;
          setMode("login");
          setResetSent(false);
          setOtp("");
          setPassword("");
          setConfirmPassword("");
          setMessage("Senha redefinida. Entre com sua nova senha.");
        }
      } else {
        const { error: authFailure } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (authFailure) throw authFailure;
        await navigate({ to: returnTo });
      }
    } catch (err) {
      const validation = err instanceof Error && err.name === "ZodError";
      setError(
        validation
          ? "Use uma senha com pelo menos 8 caracteres e confira os campos."
          : authError(err as { message: string; code?: string }),
      );
    } finally {
      setBusy(false);
    }
  }

  async function signInWithGoogle() {
    if (!acceptedTerms) {
      setError("Aceite os Termos de uso e o Aviso de privacidade para continuar.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(returnTo)}`;
      const { error: authFailure } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo },
      });
      if (authFailure) throw authFailure;
    } catch (err) {
      setError(authError(err as { message: string; code?: string }, "Google"));
    } finally {
      setBusy(false);
    }
  }

  function changeMode(nextMode: Mode) {
    setMode(nextMode);
    setMessage("");
    setError("");
    setResetSent(false);
    setOtp("");
    setPassword("");
    setConfirmPassword("");
    setCooldown(0);
  }

  return (
    <div className="card-asymmetric mx-auto max-w-md border bg-card p-5 sm:p-7">
      <div className="mb-3 rounded-lg bg-muted/60 p-3">
        <label className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(event) => {
              setAcceptedTerms(event.target.checked);
              setError("");
            }}
            name="accept_terms"
            aria-label="Aceitar Termos de uso e Aviso de privacidade"
            className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
          />
          <span>
            Para criar uma conta ou continuar com Google, li e aceito os{" "}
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

      <Button
        type="button"
        variant="outline"
        className="h-11 w-full"
        disabled={busy || !acceptedTerms}
        onClick={() => void signInWithGoogle()}
      >
        <span aria-hidden="true" className="mr-2 font-bold">
          G
        </span>
        Continuar com Google
      </Button>
      <p className="mt-2 text-xs text-muted-foreground">
        O login Google está em configuração de testes; a ativação pública exige credenciais
        próprias.
      </p>

      <div className="my-5 border-t" />
      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Método de acesso">
        {(
          [
            ["login", "E-mail e senha"],
            ["signup", "Criar conta"],
            ["magic", "Link por e-mail"],
            ["reset", "Recuperar senha"],
          ] as const
        ).map(([key, label]) => (
          <Button
            type="button"
            key={key}
            variant={mode === key ? "default" : "outline"}
            aria-pressed={mode === key}
            disabled={busy}
            onClick={() => changeMode(key)}
          >
            {label}
          </Button>
        ))}
      </div>

      <form onSubmit={submit} className="space-y-4">
        <div>
          <Label htmlFor="customer-email">E-mail</Label>
          <Input
            id="customer-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>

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
              onChange={(event) => setPassword(event.target.value)}
            />
            {mode === "signup" && (
              <p className="mt-1 text-xs text-muted-foreground">
                No mínimo 8 caracteres. Sua conta é de cliente, não de administrador.
              </p>
            )}
          </div>
        )}

        {mode === "reset" && resetSent && (
          <>
            <div>
              <Label htmlFor="reset-otp">Código enviado por e-mail</Label>
              <Input
                id="reset-otp"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={otp}
                onChange={(event) => setOtp(event.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="reset-new-password">Nova senha</Label>
              <Input
                id="reset-new-password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="reset-confirm-password">Confirmar nova senha</Label>
              <Input
                id="reset-confirm-password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
              />
            </div>
          </>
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
            (mode === "signup" && !acceptedTerms) ||
            (cooldown > 0 &&
              (mode === "magic" || mode === "signup" || (mode === "reset" && !resetSent)))
          }
        >
          {busy
            ? "Aguarde..."
            : mode === "signup"
              ? "Cadastrar cliente"
              : mode === "magic"
                ? "Enviar link de acesso"
                : mode === "reset"
                  ? resetSent
                    ? "Redefinir senha"
                    : "Enviar código de recuperação"
                  : "Entrar"}
        </Button>
        {cooldown > 0 && mode === "magic" && (
          <p role="status" className="text-xs text-muted-foreground">
            Novo envio em {cooldown}s.
          </p>
        )}
      </form>
    </div>
  );
}
