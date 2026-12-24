import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { useCustomer } from "./CustomerSession";
import { bookingError, overlapsOccupiedTime, requestSchema, brazilToday } from "@/lib/customer";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
export function BookingForm({ services }: { services: Tables<"services">[] }) {
  const { user, loading } = useCustomer();
  const queryClient = useQueryClient();
  const [date, setDate] = useState("");
  const [error, setError] = useState("");
  const availability = useQuery({
    queryKey: ["availability", date],
    enabled: Boolean(date),
    queryFn: async () => {
      const { data, error } = await supabase.rpc("calendar_availability", {
        from_date: date,
        to_date: date,
      });
      if (error) throw error;
      return data;
    },
  });
  const blocked = availability.data?.some((v) => v.blocked) ?? false;
  const save = useMutation({
    mutationFn: async (input: ReturnType<typeof requestSchema.parse>) => {
      const { data, error } = await supabase
        .from("booking_requests")
        .insert(input)
        .select("id")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["requests"] });
    },
  });
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const form = new FormData(e.currentTarget);
    const parsed = requestSchema.safeParse(Object.fromEntries(form));
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Confira os campos.");
      return;
    }
    if (date < brazilToday()) {
      setError("Escolha uma data de hoje em diante.");
      return;
    }
    if (availability.isError || availability.isPending) {
      setError("Aguarde a consulta de disponibilidade antes de enviar o pedido.");
      return;
    }
    if (
      overlapsOccupiedTime(
        parsed.data.start_time,
        parsed.data.end_time,
        availability.data ?? [],
      )
    ) {
      setError("Esse horário já está ocupado. Escolha outro intervalo.");
      return;
    }
    save.mutate(parsed.data);
  }
  if (loading) return <p role="status">Verificando sua conta...</p>;
  if (!user)
    return (
      <div className="card-asymmetric border bg-card p-6">
        <p>Entre na sua conta para enviar sua solicitação.</p>
        <Button asChild className="mt-4">
          <Link to="/entrar" search={{ next: "/reservar" }}>
            Entrar para pedir orçamento
          </Link>
        </Button>
      </div>
    );
  if (save.isSuccess)
    return (
      <div className="card-asymmetric border bg-card p-6">
        <h2 className="text-xl text-primary">Solicitação enviada</h2>
        <p role="status" className="mt-3">
          Status: Pendente. Sua reserva só estará confirmada após aprovação da FestDecor. Nenhum
          pagamento foi solicitado.
        </p>
        <Link to="/minha-conta" className="mt-5 inline-block text-primary underline">
          Acompanhar solicitação
        </Link>
      </div>
    );
  if (!services.length)
    return (
      <p className="card-asymmetric border bg-card p-6">
        Ainda não há serviços disponíveis para solicitação online. Peça um orçamento pelo WhatsApp.
      </p>
    );
  return (
    <form onSubmit={submit} className="card-asymmetric space-y-5 border bg-card p-5 sm:p-7">
      <div>
        <Label htmlFor="service">Serviço ou kit FestDecor</Label>
        <select
          id="service"
          name="service_id"
          required
          className="mt-2 w-full rounded-lg border bg-background p-3"
          defaultValue=""
        >
          <option value="" disabled>
            Selecione uma opção
          </option>
          {services.map((s) => (
            <option value={s.id} key={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="event-date">Data do evento</Label>
          <Input
            id="event-date"
            name="event_date"
            type="date"
            min={brazilToday()}
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="start">Horário de início</Label>
          <Input id="start" name="start_time" type="time" required />
        </div>
        <div>
          <Label htmlFor="end">Horário de término</Label>
          <Input id="end" name="end_time" type="time" required />
        </div>
      </div>
      {date && (
        <div role="status" className="rounded-lg bg-muted p-3 text-sm">
          {availability.isPending
            ? "Consultando disponibilidade..."
            : availability.isError
              ? "Não foi possível consultar a agenda. Tente novamente."
              : blocked
                ? "Data bloqueada. Escolha outra data."
                : availability.data?.length
                  ? `Horários ocupados: ${availability.data.map((v) => `${v.start_time?.slice(0, 5)}–${v.end_time?.slice(0, 5)}`).join(", ")}. Escolha outro horário.`
                  : "Nenhum bloqueio nesta data. O envio não confirma sua reserva."}
        </div>
      )}
      <div>
        <Label htmlFor="event-location">Local do evento</Label>
        <Input
          id="event-location"
          name="location"
          maxLength={300}
          required
          placeholder="Endereço, bairro e cidade"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="guests">Número de convidados</Label>
          <Input id="guests" name="guest_count" type="number" min={1} max={10000} required />
        </div>
        <div>
          <Label htmlFor="contact-name">Seu nome</Label>
          <Input
            id="contact-name"
            name="contact_name"
            maxLength={120}
            autoComplete="name"
            required
          />
        </div>
        <div>
          <Label htmlFor="contact-email">E-mail de contato</Label>
          <Input
            id="contact-email"
            name="contact_email"
            type="email"
            autoComplete="email"
            defaultValue={user.email ?? ""}
            required
          />
        </div>
        <div>
          <Label htmlFor="contact-phone">Telefone de contato</Label>
          <Input
            id="contact-phone"
            name="contact_phone"
            type="tel"
            autoComplete="tel"
            placeholder="(22) 99999-9999"
            required
          />
        </div>
      </div>
      <div>
        <Label htmlFor="notes">Tema, detalhes e observações</Label>
        <textarea
          id="notes"
          name="notes"
          maxLength={2000}
          rows={4}
          className="mt-2 w-full rounded-lg border bg-background p-3"
        />
      </div>
      {(error || save.error) && (
        <p role="alert" className="text-sm text-destructive">
          {error || (save.error ? bookingError(save.error) : "")}
        </p>
      )}
      <p className="text-xs leading-relaxed text-muted-foreground">
        Pedido de orçamento, sem pagamento. Apenas a FestDecor pode confirmar a disponibilidade e
        sua reserva. Produtos da Shopee são comprados separadamente.
      </p>
      <Button
        className="h-11 w-full"
        disabled={
          save.isPending ||
          blocked ||
          (Boolean(date) && (availability.isPending || availability.isError))
        }
      >
        {save.isPending ? "Enviando..." : "Enviar solicitação de orçamento"}
      </Button>
    </form>
  );
}
