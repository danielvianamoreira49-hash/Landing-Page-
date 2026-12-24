import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCustomer } from "./CustomerSession";
import { requestsOptions, displayDate } from "@/lib/bookings";
import { formatBrazilDateTime, profileSchema, statusLabels, passwordSchema } from "@/lib/customer";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
export function AccountPanel() {
  const { user, loading } = useCustomer();
  const navigate = useNavigate();
  const client = useQueryClient();
  const [error, setError] = useState("");
  const profile = useQuery({
    queryKey: ["profile", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user!.id)
        .single();
      if (error) throw error;
      return data;
    },
  });
  const requests = useQuery({ ...requestsOptions(user?.id ?? ""), enabled: Boolean(user) });
  const save = useMutation({
    mutationFn: async (input: ReturnType<typeof profileSchema.parse>) => {
      const { error } = await supabase
        .from("profiles")
        .update({ ...input, updated_at: new Date().toISOString() })
        .eq("id", user!.id);
      if (error) throw error;
    },
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["profile"] });
    },
  });
  const password = useMutation({
    mutationFn: async (value: string) => {
      const { error } = await supabase.auth.updateUser({ password: value });
      if (error) throw error;
    },
  });
  async function signOut() {
    await client.cancelQueries();
    client.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/entrar", replace: true });
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const parsed = profileSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Confira os dados.");
      return;
    }
    save.mutate(parsed.data);
  }
  if (loading) return <p role="status">Verificando conta...</p>;
  if (!user)
    return (
      <div>
        <p>Entre para acompanhar suas solicitações.</p>
        <Link to="/entrar" className="text-primary underline">
          Entrar na minha conta
        </Link>
      </div>
    );
  return (
    <div className="grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)]">
      <aside className="space-y-5">
        <section className="card-asymmetric border bg-card p-5">
          <h2 className="text-xl font-bold text-primary">Seus dados</h2>
          <p className="mt-2 break-all text-xs text-muted-foreground">{user.email ?? user.phone}</p>
          {profile.isPending ? (
            <p role="status">Carregando perfil...</p>
          ) : profile.isError ? (
            <div>
              <p role="alert">Não foi possível carregar seu perfil.</p>
              <Button variant="outline" onClick={() => void profile.refetch()}>
                Tentar novamente
              </Button>
            </div>
          ) : (
            <form key={profile.data.updated_at} onSubmit={submit} className="mt-5 space-y-4">
              <div>
                <Label htmlFor="profile-name">Nome</Label>
                <Input
                  id="profile-name"
                  name="display_name"
                  autoComplete="name"
                  maxLength={120}
                  defaultValue={profile.data.display_name}
                />
              </div>
              <div>
                <Label htmlFor="profile-phone">Telefone</Label>
                <Input
                  id="profile-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  defaultValue={profile.data.phone}
                />
              </div>
              {(error || save.error) && (
                <p role="alert">
                  {error ||
                    (save.error ? "Não foi possível salvar seu perfil. Tente novamente." : "")}
                </p>
              )}
              {save.isSuccess && (
                <p role="status" className="text-sm">
                  Perfil atualizado.
                </p>
              )}
              <Button disabled={save.isPending}>
                {save.isPending ? "Salvando..." : "Salvar perfil"}
              </Button>
            </form>
          )}
          <Button variant="outline" className="mt-4" onClick={() => void signOut()}>
            Sair da conta
          </Button>
        </section>
        <details className="card-asymmetric border bg-card p-5">
          <summary className="cursor-pointer font-medium">Alterar senha</summary>
          <form
            className="mt-4 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const value = String(f.get("password"));
              const confirm = String(f.get("confirm_password"));
              setError("");
              if (value !== confirm) {
                setError("As senhas não coincidem.");
                return;
              }
              if (!passwordSchema.safeParse(value).success) {
                setError("Use pelo menos 8 caracteres.");
                return;
              }
              password.mutate(value);
            }}
          >
            <p className="text-xs text-muted-foreground">A alteração exige uma sessão ativa.</p>
            <Label htmlFor="account-password">Nova senha</Label>
            <Input
              id="account-password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
            />
            <Label htmlFor="confirm-account-password">Confirmar nova senha</Label>
            <Input
              id="confirm-account-password"
              name="confirm_password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
            />
            {(error || password.error) && (
              <p role="alert">
                {error || "Não foi possível alterar a senha. Entre novamente e tente outra vez."}
              </p>
            )}
            {password.isSuccess && <p role="status">Senha alterada.</p>}
            <Button disabled={password.isPending}>Alterar senha</Button>
          </form>
        </details>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Identidades não são vinculadas por este site apenas por e-mail coincidente. Use sempre o
          método associado à sua conta.
        </p>
      </aside>
      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-primary">Minhas solicitações</h2>
          <Button asChild>
            <Link to="/reservar">Novo orçamento</Link>
          </Button>
        </div>
        {requests.isPending ? (
          <p role="status">Carregando solicitações...</p>
        ) : requests.isError ? (
          <div>
            <p role="alert">Não foi possível carregar suas solicitações.</p>
            <Button onClick={() => void requests.refetch()}>Tentar novamente</Button>
          </div>
        ) : !requests.data.length ? (
          <div className="card-asymmetric border bg-card p-6">
            <p>Você ainda não enviou solicitações.</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Sua próxima festa pode começar com um pedido de orçamento.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.data.map((r) => (
              <article key={r.id} className="card-asymmetric border bg-card p-5">
                <div className="flex flex-wrap justify-between gap-2">
                  <h3 className="text-lg font-bold">{r.services?.name ?? "Serviço FestDecor"}</h3>
                  <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold">
                    {statusLabels[r.status]}
                  </span>
                </div>
                <p className="mt-3 text-sm">
                  {displayDate(r.event_date)} · {r.start_time.slice(0, 5)}–{r.end_time.slice(0, 5)}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {r.location} · {r.guest_count} convidados
                </p>
                {r.status === "pending" && (
                  <p className="mt-3 text-xs text-muted-foreground">
                    Aguardando análise da FestDecor. Ainda não é uma reserva confirmada.
                  </p>
                )}
                <p className="mt-3 text-xs text-muted-foreground">
                  Atualizado em {formatBrazilDateTime(r.status_changed_at)}
                </p>
              </article>
            ))}
            {requests.data.length === 100 && (
              <p className="text-xs text-muted-foreground">
                Exibindo as 100 solicitações mais recentes. Para solicitações anteriores, fale com a
                FestDecor.
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
