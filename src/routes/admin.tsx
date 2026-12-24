import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { LogOut, Pencil, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AdminProductForm } from "@/components/AdminProductForm";
import { ThemeToggle } from "@/components/ThemeToggle";
import { supabase } from "@/integrations/supabase/client";
import { formatBRL } from "@/lib/festdecor";
import { type ProductItem, productsQueryOptions } from "@/lib/products";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Painel do Dono | FestDecor" },
      { name: "description", content: "Gerenciamento do catálogo FestDecor." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const queryClient = useQueryClient();
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [hasAdminUser, setHasAdminUser] = useState(true);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submittingAuth, setSubmittingAuth] = useState(false);
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);

  const [editing, setEditing] = useState<ProductItem | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<ProductItem | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  const refreshAuthState = useCallback(async () => {
    setLoadingAuth(true);
    try {
      const [{ data: userData }, { data: adminExists }] = await Promise.all([
        supabase.auth.getUser(),
        supabase.rpc("has_admin_user"),
      ]);
      const adminFlag = Boolean(adminExists);
      setHasAdminUser(adminFlag);
      if (adminFlag) setAuthMode("login");

      const user = userData.user;
      if (!user) {
        setUserEmail(null);
        setIsAdmin(false);
        return;
      }

      setUserEmail(user.email ?? null);
      const { data: roleCheck } = await supabase.rpc("has_role", {
        _user_id: user.id,
        _role: "admin",
      });
      setIsAdmin(Boolean(roleCheck));
    } finally {
      setLoadingAuth(false);
    }
  }, []);

  useEffect(() => {
    void refreshAuthState();
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        void refreshAuthState();
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [refreshAuthState]);

  const { data: products = [], isLoading: loadingProducts } = useQuery({
    ...productsQueryOptions,
    enabled: isAdmin,
  });

  async function handleAuthSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmittingAuth(true);
    try {
      if (authMode === "signup") {
        if (hasAdminUser) {
          toast.error("Cadastro bloqueado: já existe um administrador.");
          return;
        }
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: `${window.location.origin}/admin` },
        });
        if (error) throw new Error(error.message);
        if (!data.session) {
          setAwaitingConfirmation(true);
          toast.success("Conta criada! Confirme seu e-mail para entrar no painel.");
        } else {
          toast.success("Conta de administrador criada com sucesso!");
          await refreshAuthState();
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw new Error("E-mail ou senha inválidos.");
        toast.success("Login realizado!");
        await refreshAuthState();
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro na autenticação.");
    } finally {
      setSubmittingAuth(false);
    }
  }

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    setUserEmail(null);
    setIsAdmin(false);
    setEditing(null);
    toast.success("Você saiu do painel.");
  }

  async function confirmDelete() {
    if (!deletingProduct) return;
    setDeletingBusy(true);
    try {
      const { error } = await supabase.from("products").delete().eq("id", deletingProduct.id);
      if (error) throw new Error(error.message);
      if (deletingProduct.image_path) {
        await supabase.storage.from("product-images").remove([deletingProduct.image_path]);
      }
      if (editing?.id === deletingProduct.id) setEditing(null);
      toast.success("Produto excluído.");
      await queryClient.invalidateQueries({ queryKey: ["products"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao excluir produto.");
    } finally {
      setDeletingBusy(false);
      setDeletingProduct(null);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Link to="/" className="font-serif text-lg font-bold text-primary">
              FestDecor
            </Link>
            <span className="text-xs text-muted-foreground">Painel do Dono</span>
          </div>
          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            {isAdmin && (
              <Link
                to="/admin-agenda"
                className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold hover:bg-muted"
              >
                Agenda e reservas
              </Link>
            )}
            {userEmail && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium hover:bg-muted"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sair
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        {loadingAuth ? (
          <p className="py-12 text-center text-sm text-muted-foreground">Verificando acesso...</p>
        ) : !userEmail ? (
          <div className="card-asymmetric mx-auto max-w-md border border-border bg-card p-6 shadow-xs">
            <h1 className="text-2xl font-bold text-primary">
              {authMode === "signup" ? "Primeiro acesso (Admin)" : "Entrar no Painel"}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              {authMode === "signup"
                ? "O primeiro cadastro se torna administrador e bloqueia novos cadastros públicos."
                : "Acesso restrito ao administrador da FestDecor."}
            </p>

            {awaitingConfirmation ? (
              <p className="mt-5 rounded-lg bg-muted p-4 text-sm text-foreground">
                Enviamos um link de confirmação para o seu e-mail. Confirme sua conta e depois faça
                login aqui.
              </p>
            ) : (
              <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="admin-email" className="mb-1 block text-xs font-semibold">
                    E-mail
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="admin-password" className="mb-1 block text-xs font-semibold">
                    Senha
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingAuth}
                  className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {submittingAuth
                    ? "Aguarde..."
                    : authMode === "signup"
                      ? "Criar conta de administrador"
                      : "Entrar"}
                </button>
              </form>
            )}

            {!hasAdminUser && (
              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setAwaitingConfirmation(false);
                    setAuthMode(authMode === "login" ? "signup" : "login");
                  }}
                  className="text-xs font-medium text-primary underline"
                >
                  {authMode === "login"
                    ? "Primeiro acesso? Criar conta de administrador"
                    : "Já tenho conta, quero entrar"}
                </button>
              </div>
            )}
          </div>
        ) : !isAdmin ? (
          <div className="card-asymmetric mx-auto max-w-md border border-border bg-card p-6 text-center">
            <h1 className="text-xl font-bold text-primary">Acesso não autorizado</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              A conta {userEmail} não possui permissão de administrador.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            <AdminProductForm
              key={editing?.id ?? "new"}
              editing={editing}
              onCancelEdit={() => setEditing(null)}
              onSaved={() => {
                setEditing(null);
                void queryClient.invalidateQueries({ queryKey: ["products"] });
              }}
            />

            <section>
              <h2 className="mb-4 text-xl font-bold text-primary">
                Produtos cadastrados ({products.length})
              </h2>

              {loadingProducts ? (
                <p className="text-sm text-muted-foreground">Carregando produtos...</p>
              ) : products.length === 0 ? (
                <p className="rounded-xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
                  Nenhum produto cadastrado ainda.
                </p>
              ) : (
                <div className="space-y-3">
                  {products.map((product) => {
                    const formattedPrice = formatBRL(product.preco);
                    return (
                      <div
                        key={product.id}
                        className="card-asymmetric flex flex-col gap-3 border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
                            {product.image_url ? (
                              <img
                                src={product.image_url}
                                alt={product.nome}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <span className="text-2xl" aria-hidden="true">
                                🎈
                              </span>
                            )}
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-serif text-base font-semibold text-foreground">
                                {product.nome}
                              </h3>
                              {product.destaque && (
                                <span className="rounded-full bg-brand-gold/40 px-2 py-0.5 text-[11px] font-semibold">
                                  Destaque
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {product.categoria}
                              {formattedPrice ? ` · ${formattedPrice}` : ""}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditing(product);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold hover:bg-muted"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingProduct(product)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/40 bg-background px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Excluir
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      {deletingProduct && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4"
        >
          <div className="card-asymmetric w-full max-w-sm border border-border bg-card p-5 shadow-xl">
            <h3 className="text-lg font-bold text-primary">Excluir produto?</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Tem certeza que deseja excluir “{deletingProduct.nome}”? Esta ação não pode ser
              desfeita.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeletingProduct(null)}
                className="rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deletingBusy}
                onClick={confirmDelete}
                className="rounded-lg bg-destructive px-4 py-2 text-sm font-semibold text-destructive-foreground disabled:opacity-60"
              >
                {deletingBusy ? "Excluindo..." : "Confirmar exclusão"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
