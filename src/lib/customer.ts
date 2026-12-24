import { z } from "zod";

export function normalizePhone(value: string): string {
  const clean = value.trim().replace(/[\s().-]/g, "");
  if (clean.startsWith("+")) return clean;
  return /^(\d{10}|\d{11})$/.test(clean) ? `+55${clean}` : clean;
}

export const phoneSchema = z
  .string()
  .transform(normalizePhone)
  .pipe(z.string().regex(/^\+[1-9]\d{7,14}$/, "Informe telefone com DDD e código do país."));

export const passwordSchema = z.string().min(8, "Use pelo menos 8 caracteres.").max(128);
export const smsOtpSchema = z
  .string()
  .regex(/^\d{6}$/, "Digite o código de 6 dígitos recebido por SMS.");

export const profileSchema = z.object({
  display_name: z.string().trim().max(120),
  phone: z.union([z.literal(""), phoneSchema]),
});

const eventDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Informe a data.")
  .refine((value) => {
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  }, "Informe uma data válida.");

const eventTimeSchema = z
  .string()
  .regex(/^\d{2}:\d{2}$/, "Informe um horário válido.")
  .refine((value) => {
    const [hours, minutes] = value.split(":").map(Number);
    return hours < 24 && minutes < 60;
  }, "Informe um horário válido.");

export const requestSchema = z
  .object({
    service_id: z.string().uuid("Selecione um serviço ou kit."),
    event_date: eventDateSchema,
    start_time: eventTimeSchema,
    end_time: eventTimeSchema,
    location: z.string().trim().min(1, "Informe o local.").max(300),
    guest_count: z.coerce.number().int().min(1).max(10000),
    contact_name: z.string().trim().min(1, "Informe seu nome.").max(120),
    contact_email: z.string().trim().email("Informe um e-mail válido.").max(254),
    contact_phone: phoneSchema,
    notes: z.string().trim().max(2000),
  })
  .refine((value) => value.end_time > value.start_time, {
    message: "O término deve ser após o início.",
    path: ["end_time"],
  });

export function safeReturnPath(value: unknown): "/reservar" | "/minha-conta" {
  return value === "/reservar" ? "/reservar" : "/minha-conta";
}

export const statusLabels: Record<string, string> = {
  pending: "Pendente",
  confirmed: "Confirmada",
  cancelled: "Cancelada",
  completed: "Concluída",
};

export function authError(
  error: { message: string; code?: string | undefined },
  provider?: string | undefined,
): string {
  if (
    error.code === "user_already_exists" ||
    /already registered|already exists/i.test(error.message)
  ) {
    return "Esta conta já existe. Entre ou recupere sua senha. Não vinculamos contas automaticamente.";
  }
  if (/rate|too many|429|over_email_send_rate_limit|over_request_rate_limit/i.test(error.message)) {
    return "Muitas tentativas. Aguarde alguns minutos antes de tentar novamente.";
  }
  if (/provider|disabled|not enabled|sms|configuration/i.test(error.message)) {
    return `${provider ?? "Este método"} precisa ser configurado pela FestDecor. Use e-mail e senha ou WhatsApp.`;
  }
  if (/email not confirmed/i.test(error.message)) {
    return "Confirme seu e-mail antes de entrar. Verifique também o spam.";
  }
  if (/invalid.*credentials/i.test(error.message)) {
    return "E-mail ou senha incorretos.";
  }
  if (/expired|otp|token/i.test(error.message)) {
    return "Código ou link inválido ou expirado. Solicite um novo.";
  }
  return "Não foi possível entrar. Tente novamente ou use outro método.";
}

export type OccupiedTimeSlot = {
  blocked: boolean;
  start_time: string | null;
  end_time: string | null;
};

export function overlapsOccupiedTime(
  requestedStart: string,
  requestedEnd: string,
  slots: OccupiedTimeSlot[],
): boolean {
  return slots.some((slot) => {
    if (slot.blocked || !slot.start_time || !slot.end_time) return false;
    const occupiedStart = slot.start_time.slice(0, 5);
    const occupiedEnd = slot.end_time.slice(0, 5);
    return occupiedStart < requestedEnd && occupiedEnd > requestedStart;
  });
}

export function bookingError(error: { message: string; code?: string | undefined }): string {
  if (/data bloqueada|date blocked/i.test(error.message)) {
    return "Essa data está indisponível. Escolha outra data.";
  }
  if (/horário indisponível|no overlap|exclusion|conflicting key/i.test(error.message)) {
    return "Esse horário acabou de ficar indisponível. Escolha outro horário.";
  }
  if (/serviço indisponível|service unavailable/i.test(error.message)) {
    return "Esse serviço não está mais disponível. Atualize a página e escolha outro.";
  }
  if (/limite de solicitações|rate limit|too many/i.test(error.message)) {
    return "Você atingiu o limite temporário de solicitações. Tente novamente mais tarde.";
  }
  if (/row-level security|permission denied|not authorized|unauthorized/i.test(error.message)) {
    return "Sua sessão pode ter expirado. Entre novamente e tente enviar o pedido.";
  }
  if (error.code === "23503" || error.code === "23505" || error.code === "23514") {
    return "Não foi possível validar os dados ou a disponibilidade. Atualize a página e tente novamente.";
  }
  return "Não foi possível enviar o pedido agora. Confira sua conexão e tente novamente.";
}

export function formatBrazilDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Data não disponível";
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(date);
}

export function brazilToday(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}
