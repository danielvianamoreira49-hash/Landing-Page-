import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { displayDate } from "@/lib/bookings";
import { brazilToday, formatBrazilDateTime, statusLabels } from "@/lib/customer";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

type BookingRow = Tables<"booking_requests"> & {
  services: { name: string } | null;
};

const requestStatuses = ["pending", "confirmed", "cancelled", "completed"] as const;
const friendlyDatabaseError = (message: string) => {
  if (/blocked|data bloqueada/i.test(message))
    return "Essa data está bloqueada. Desbloqueie-a ou escolha outra data.";
  if (/horário indisponível|no overlap|exclusion/i.test(message))
    return "Esse horário já está confirmado para outro evento.";
  if (/service unavailable|serviço indisponível/i.test(message))
    return "Esse serviço não está mais disponível.";
  if (/row-level security|permission denied|not authorized|administrador/i.test(message))
    return "A ação não foi autorizada. Atualize a página e confira seu acesso.";
  return "Não foi possível salvar. Confira os dados e tente novamente.";
};

export function AdminAgendaPanel() {
  const queryClient = useQueryClient();
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userLabel, setUserLabel] = useState("");
  const [accessError, setAccessError] = useState("");
  const [formError, setFormError] = useState("");
  const [editingService, setEditingService] = useState<Tables<"services"> | null>(null);

  const refreshAccess = useCallback(async () => {
    setChecking(true);
    setAccessError("");
    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!userData.user) {
        setIsAdmin(false);
        setUserLabel("");
        return;
      }
      setUserLabel(userData.user.email ?? userData.user.phone ?? "Administrador");
      const { data, error } = await supabase.rpc("has_role", {
        _user_id: userData.user.id,
        _role: "admin",
      });
      if (error) throw error;
      setIsAdmin(Boolean(data));
    } catch {
      setIsAdmin(false);
      setAccessError("Não foi possível verificar sua permissão administrativa.");
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    void refreshAccess();
    const { data } = supabase.auth.onAuthStateChange(() => {
      void refreshAccess();
      void queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [queryClient, refreshAccess]);

  const services = useQuery({
    queryKey: ["admin-services"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .order("active", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return data;
    },
  });

  const bookings = useQuery({
    queryKey: ["admin-bookings"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("booking_requests")
        .select("*, services(name)")
        .order("event_date", { ascending: true })
        .order("start_time", { ascending: true })
        .limit(100);
      if (error) throw error;
      return (data ?? []) as BookingRow[];
    },
  });

  const blocks = useQuery({
    queryKey: ["admin-date-blocks"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("date_blocks")
        .select("*")
        .gte("event_date", brazilToday())
        .order("event_date", { ascending: true })
        .limit(180);
      if (error) throw error;
      return data;
    },
  });

  const addService = useMutation({
    mutationFn: async (input: { name: string; description: string; kind: "service" | "kit" }) => {
      const { error } = await supabase.from("services").insert({ ...input, active: true });
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-services"] });
      setFormError("");
    },
    onError: (error) => setFormError(friendlyDatabaseError(error.message)),
  });

  const updateService = useMutation({
    mutationFn: async (input: {
      id: string;
      name: string;
      description: string;
      kind: "service" | "kit";
    }) => {
      const { error } = await supabase
        .from("services")
        .update({ name: input.name, description: input.description, kind: input.kind })
        .eq("id", input.id);
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-services"] });
      setEditingService(null);
      setFormError("");
    },
    onError: (error) => setFormError(friendlyDatabaseError(error.message)),
  });

  const toggleService = useMutation({
    mutationFn: async (input: { id: string; active: boolean }) => {
      const { error } = await supabase
        .from("services")
        .update({ active: input.active })
        .eq("id", input.id);
      if (error) throw error;
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["admin-services"] }),
  });

  const addBlock = useMutation({
    mutationFn: async (input: { event_date: string; reason: string }) => {
      const { error } = await supabase.from("date_blocks").insert(input);
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-date-blocks"] });
      void queryClient.invalidateQueries({ queryKey: ["availability"] });
      setFormError("");
    },
    onError: (error) => setFormError(friendlyDatabaseError(error.message)),
  });

  const removeBlock = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("date_blocks").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-date-blocks"] });
      void queryClient.invalidateQueries({ queryKey: ["availability"] });
    },
  });

  const changeStatus = useMutation({
    mutationFn: async (input: { id: string; status: (typeof requestStatuses)[number] }) => {
      const { error } = await supabase
        .from("booking_requests")
        .update({ status: input.status })
        .eq("id", input.id);
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-bookings"] });
      void queryClient.invalidateQueries({ queryKey: ["requests"] });
      setFormError("");
    },
    onError: (error) => setFormError(friendlyDatabaseError(error.message)),
  });

  function submitService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const description = String(form.get("description") ?? "").trim();
    const kind = String(form.get("kind") ?? "service");
    if (
      !name ||
      name.length > 120 ||
      description.length > 2000 ||
      (kind !== "service" && kind !== "kit")
    ) {
      setFormError("Confira o nome, a descrição e o tipo do serviço.");
      return;
    }
    addService.mutate({ name, description, kind });
    event.currentTarget.reset();
  }

  function submitServiceEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingService) return;
    setFormError("");
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const description = String(form.get("description") ?? "").trim();
    const kind = String(form.get("kind") ?? "service");
    if (
      !name ||
      name.length > 120 ||
      description.length > 2000 ||
      (kind !== "service" && kind !== "kit")
    ) {
      setFormError("Confira o nome, a descrição e o tipo do serviço.");
      return;
    }
    updateService.mutate({
      id: editingService.id,
      name,
      description,
      kind,
    });
  }

  function submitBlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    const form = new FormData(event.currentTarget);
    const event_date = String(form.get("event_date") ?? "");
    const reason = String(form.get("reason") ?? "").trim();
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(event_date) ||
      event_date < brazilToday() ||
      reason.length > 300
    ) {
      setFormError(
        "Informe uma data válida a partir de hoje e uma observação de até 300 caracteres.",
      );
      return;
    }
    addBlock.mutate({ event_date, reason });
    event.currentTarget.reset();
  }

  if (checking)
    return (
      <p role="status" className="py-12 text-center">
        Verificando acesso administrativo...
      </p>
    );
  if (!isAdmin) {
    return (
      <div className="card-asymmetric mx-auto max-w-lg border bg-card p-6 text-center">
        <h1 className="text-xl font-bold text-primary">Área restrita</h1>
        <p role="alert" className="mt-2 text-sm text-muted-foreground">
          {accessError || "Esta área é exclusiva para administradores autenticados."}
        </p>
        <Button className="mt-4" variant="outline" onClick={() => void refreshAccess()}>
          Verificar novamente
        </Button>
      </div>
    );
  }

  const pendingCount = bookings.data?.filter((item) => item.status === "pending").length ?? 0;
  const confirmedCount = bookings.data?.filter((item) => item.status === "confirmed").length ?? 0;

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs text-muted-foreground">Conectado como {userLabel}</p>
          <h1 className="mt-1 text-3xl font-bold text-primary">Agenda e reservas</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Solicitações começam pendentes. A confirmação só acontece quando a FestDecor aprova.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => {
            void queryClient.invalidateQueries({ queryKey: ["admin-bookings"] });
            void queryClient.invalidateQueries({ queryKey: ["admin-services"] });
            void queryClient.invalidateQueries({ queryKey: ["admin-date-blocks"] });
          }}
        >
          Atualizar painel
        </Button>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="card-asymmetric border bg-card p-4">
          <p className="text-xs text-muted-foreground">Solicitações pendentes</p>
          <p className="mt-1 text-3xl font-bold text-primary">{pendingCount}</p>
        </div>
        <div className="card-asymmetric border bg-card p-4">
          <p className="text-xs text-muted-foreground">Reservas confirmadas</p>
          <p className="mt-1 text-3xl font-bold text-primary">{confirmedCount}</p>
        </div>
        <div className="card-asymmetric border bg-card p-4">
          <p className="text-xs text-muted-foreground">Serviços ativos</p>
          <p className="mt-1 text-3xl font-bold text-primary">
            {services.data?.filter((service) => service.active).length ?? 0}
          </p>
        </div>
      </section>

      {formError && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm"
        >
          {formError}
        </p>
      )}

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="card-asymmetric border bg-card p-5">
          <h2 className="text-xl font-bold text-primary">Serviços e kits</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Cadastre opções para os clientes solicitarem orçamento. Produtos afiliados da Shopee
            continuam separados.
          </p>
          <form onSubmit={submitService} className="mt-5 space-y-3">
            <div>
              <Label htmlFor="service-name">Nome</Label>
              <Input id="service-name" name="name" required maxLength={120} />
            </div>
            <div>
              <Label htmlFor="service-description">Descrição</Label>
              <textarea
                id="service-description"
                name="description"
                maxLength={2000}
                rows={3}
                className="mt-2 w-full rounded-lg border bg-background p-3 text-sm"
              />
            </div>
            <div>
              <Label htmlFor="service-kind">Tipo</Label>
              <select
                id="service-kind"
                name="kind"
                className="mt-2 w-full rounded-lg border bg-background p-3 text-sm"
              >
                <option value="service">Decoração / serviço</option>
                <option value="kit">Pegue e monte / kit</option>
              </select>
            </div>
            <Button disabled={addService.isPending}>
              {addService.isPending ? "Salvando..." : "Adicionar serviço"}
            </Button>
          </form>
          <div className="mt-5 space-y-2">
            {services.isPending ? (
              <p role="status" className="text-sm">
                Carregando serviços...
              </p>
            ) : services.isError ? (
              <p role="alert" className="text-sm">
                Não foi possível carregar os serviços.
              </p>
            ) : services.data?.length ? (
              services.data.map((service) => (
                <article key={service.id} className="rounded-lg border p-3">
                  {editingService?.id === service.id ? (
                    <form onSubmit={submitServiceEdit} className="space-y-3">
                      <div>
                        <Label htmlFor={`edit-service-name-${service.id}`}>Nome</Label>
                        <Input
                          id={`edit-service-name-${service.id}`}
                          name="name"
                          required
                          maxLength={120}
                          defaultValue={service.name}
                        />
                      </div>
                      <div>
                        <Label htmlFor={`edit-service-description-${service.id}`}>Descrição</Label>
                        <textarea
                          id={`edit-service-description-${service.id}`}
                          name="description"
                          maxLength={2000}
                          rows={3}
                          defaultValue={service.description}
                          className="mt-2 w-full rounded-lg border bg-background p-3 text-sm"
                        />
                      </div>
                      <div>
                        <Label htmlFor={`edit-service-kind-${service.id}`}>Tipo</Label>
                        <select
                          id={`edit-service-kind-${service.id}`}
                          name="kind"
                          defaultValue={service.kind}
                          className="mt-2 w-full rounded-lg border bg-background p-3 text-sm"
                        >
                          <option value="service">Decoração / serviço</option>
                          <option value="kit">Pegue e monte / kit</option>
                        </select>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" disabled={updateService.isPending}>
                          {updateService.isPending ? "Salvando..." : "Salvar alterações"}
                        </Button>
                        <Button
                          size="sm"
                          type="button"
                          variant="outline"
                          disabled={updateService.isPending}
                          onClick={() => setEditingService(null)}
                        >
                          Cancelar
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium">{service.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {service.kind === "kit" ? "Pegue e monte" : "Decoração"} ·{" "}
                          {service.active ? "Ativo" : "Pausado"}
                        </p>
                        {service.description && (
                          <p className="mt-1 whitespace-pre-line text-xs text-muted-foreground">
                            {service.description}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={Boolean(editingService) || toggleService.isPending}
                          onClick={() => setEditingService(service)}
                        >
                          Editar
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={toggleService.isPending || updateService.isPending}
                          onClick={() =>
                            toggleService.mutate({ id: service.id, active: !service.active })
                          }
                        >
                          {service.active ? "Pausar" : "Ativar"}
                        </Button>
                      </div>
                    </div>
                  )}
                </article>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">Nenhum serviço cadastrado.</p>
            )}
          </div>
        </div>

        <div className="card-asymmetric border bg-card p-5">
          <h2 className="text-xl font-bold text-primary">Bloquear datas</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Datas bloqueadas não aceitam novos pedidos. O banco impede bloquear um dia com reserva
            já confirmada.
          </p>
          <form onSubmit={submitBlock} className="mt-5 space-y-3">
            <div>
              <Label htmlFor="block-date">Data</Label>
              <Input id="block-date" name="event_date" type="date" min={brazilToday()} required />
            </div>
            <div>
              <Label htmlFor="block-reason">Motivo (opcional)</Label>
              <Input
                id="block-reason"
                name="reason"
                maxLength={300}
                placeholder="Ex.: evento já agendado"
              />
            </div>
            <Button disabled={addBlock.isPending}>
              {addBlock.isPending ? "Salvando..." : "Bloquear data"}
            </Button>
          </form>
          <div className="mt-5 space-y-2">
            {blocks.isPending ? (
              <p role="status" className="text-sm">
                Carregando calendário...
              </p>
            ) : blocks.isError ? (
              <p role="alert" className="text-sm">
                Não foi possível carregar as datas.
              </p>
            ) : blocks.data?.length ? (
              blocks.data.map((block) => (
                <article
                  key={block.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
                >
                  <div>
                    <p className="font-medium">{displayDate(block.event_date)}</p>
                    <p className="text-xs text-muted-foreground">
                      {block.reason || "Data indisponível"}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={removeBlock.isPending}
                    onClick={() => removeBlock.mutate(block.id)}
                  >
                    Desbloquear
                  </Button>
                </article>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">Nenhuma data futura bloqueada.</p>
            )}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-primary">Solicitações de orçamento</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Até 100 pedidos mais recentes, ordenados pela data do evento.
          </p>
        </div>
        {bookings.isPending ? (
          <p role="status">Carregando solicitações...</p>
        ) : bookings.isError ? (
          <div className="card-asymmetric border bg-card p-5">
            <p role="alert">
              Não foi possível carregar os pedidos. Verifique as migrations e as políticas RLS.
            </p>
            <Button variant="outline" className="mt-3" onClick={() => void bookings.refetch()}>
              Tentar novamente
            </Button>
          </div>
        ) : !bookings.data?.length ? (
          <div className="card-asymmetric border bg-card p-6 text-sm text-muted-foreground">
            Ainda não há solicitações.
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.data.map((booking) => (
              <article key={booking.id} className="card-asymmetric border bg-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold">
                      {booking.services?.name ?? "Serviço FestDecor"}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {displayDate(booking.event_date)} · {booking.start_time.slice(0, 5)}–
                      {booking.end_time.slice(0, 5)}
                    </p>
                  </div>
                  <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold">
                    {statusLabels[booking.status] ?? booking.status}
                  </span>
                </div>
                <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                  <p>
                    <strong>Cliente:</strong> {booking.contact_name}
                  </p>
                  <p>
                    <strong>Convidados:</strong> {booking.guest_count}
                  </p>
                  <p className="break-all">
                    <strong>E-mail:</strong> {booking.contact_email}
                  </p>
                  <p>
                    <strong>Telefone:</strong> {booking.contact_phone}
                  </p>
                  <p className="sm:col-span-2">
                    <strong>Local:</strong> {booking.location}
                  </p>
                  {booking.notes && (
                    <p className="whitespace-pre-line sm:col-span-2">
                      <strong>Detalhes:</strong> {booking.notes}
                    </p>
                  )}
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Label htmlFor={`status-${booking.id}`} className="text-xs">
                    Atualizar status
                  </Label>
                  <select
                    id={`status-${booking.id}`}
                    value={booking.status}
                    disabled={changeStatus.isPending}
                    onChange={(event) =>
                      changeStatus.mutate({
                        id: booking.id,
                        status: event.target.value as (typeof requestStatuses)[number],
                      })
                    }
                    className="min-h-10 rounded-lg border bg-background px-3 text-sm"
                  >
                    {requestStatuses.map((status) => (
                      <option key={status} value={status}>
                        {statusLabels[status]}
                      </option>
                    ))}
                  </select>
                  <span className="text-xs text-muted-foreground">
                    Atualizado em {formatBrazilDateTime(booking.status_changed_at)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
