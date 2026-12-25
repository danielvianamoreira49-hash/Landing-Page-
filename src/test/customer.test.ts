import { describe, expect, it } from "vitest";
import {
  authError,
  bookingError,
  formatBrazilDateTime,
  normalizePhone,
  overlapsOccupiedTime,
  phoneSchema,
  requestSchema,
  safeReturnPath,
  statusLabels,
  smsOtpSchema,
} from "@/lib/customer";

const validRequest = {
  service_id: "3b3b2f90-b7fb-4eb3-a4e3-67d4d9f735b1",
  event_date: "2027-01-15",
  start_time: "10:00",
  end_time: "15:30",
  location: "Tamoios, Cabo Frio/RJ",
  guest_count: "45",
  contact_name: "Cliente de teste",
  contact_email: "cliente@example.com",
  contact_phone: "(22) 99123-4567",
  notes: "Festa infantil",
};

describe("customer input validation", () => {
  it("normalizes Brazilian mobile numbers to E.164", () => {
    expect(normalizePhone("(22) 99123-4567")).toBe("+5522991234567");
    expect(phoneSchema.parse("22991234567")).toBe("+5522991234567");
  });

  it("preserves international E.164 phone numbers", () => {
    expect(phoneSchema.parse("+14155552671")).toBe("+14155552671");
  });

  it("accepts only a six-digit numeric SMS code", () => {
    expect(smsOtpSchema.safeParse("123456").success).toBe(true);
    expect(smsOtpSchema.safeParse("12345").success).toBe(false);
    expect(smsOtpSchema.safeParse("12a456").success).toBe(false);
  });

  it("detects overlapping confirmed event times but allows adjacent intervals", () => {
    const slots = [
      { blocked: false, start_time: "10:00:00", end_time: "12:00:00" },
      { blocked: true, start_time: null, end_time: null },
    ];
    expect(overlapsOccupiedTime("11:00", "13:00", slots)).toBe(true);
    expect(overlapsOccupiedTime("09:00", "10:00", slots)).toBe(false);
    expect(overlapsOccupiedTime("12:00", "13:00", slots)).toBe(false);
    expect(overlapsOccupiedTime("08:00", "09:00", slots)).toBe(false);
  });

  it("rejects a phone number that cannot be normalized", () => {
    expect(phoneSchema.safeParse("123").success).toBe(false);
  });

  it("accepts a valid booking request and normalizes contact phone", () => {
    const result = requestSchema.safeParse(validRequest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.guest_count).toBe(45);
      expect(result.data.contact_phone).toBe("+5522991234567");
    }
  });

  it("rejects impossible calendar dates", () => {
    expect(requestSchema.safeParse({ ...validRequest, event_date: "2027-02-30" }).success).toBe(
      false,
    );
  });

  it("rejects invalid clock times", () => {
    expect(requestSchema.safeParse({ ...validRequest, start_time: "25:70" }).success).toBe(false);
  });

  it("requires an end time after the start time", () => {
    expect(
      requestSchema.safeParse({
        ...validRequest,
        start_time: "15:00",
        end_time: "14:59",
      }).success,
    ).toBe(false);
  });

  it("rejects missing contact and location details", () => {
    expect(
      requestSchema.safeParse({
        ...validRequest,
        location: " ",
        contact_email: "not-an-email",
      }).success,
    ).toBe(false);
  });
});

describe("account and authentication helpers", () => {
  it("restricts auth return paths to internal customer pages", () => {
    expect(safeReturnPath("/reservar")).toBe("/reservar");
    expect(safeReturnPath("/minha-conta")).toBe("/minha-conta");
    expect(safeReturnPath("https://phishing.example")).toBe("/minha-conta");
    expect(safeReturnPath("//phishing.example")).toBe("/minha-conta");
  });

  it("shows a safe generic message for expired authentication links", () => {
    expect(authError({ message: "Token expired", code: undefined })).toContain("expirado");
  });

  it("maps rate limits to a retry message", () => {
    expect(authError({ message: "over_request_rate_limit", code: undefined })).toContain(
      "Muitas tentativas",
    );
  });

  it("maps booking failures to customer-safe messages", () => {
    expect(bookingError({ message: "Data bloqueada" })).toContain("indisponível");
    expect(bookingError({ message: "Horário indisponível" })).toContain("indisponível");
    expect(bookingError({ message: "permission denied" })).toContain("sessão");
    expect(bookingError({ message: "internal database detail" })).not.toContain(
      "internal database detail",
    );
  });

  it("formats administrative timestamps in the Brazil timezone", () => {
    expect(formatBrazilDateTime("2026-12-24T15:00:00.000Z")).toContain("24/12/2026");
    expect(formatBrazilDateTime("not-a-date")).toBe("Data não disponível");
  });

  it("keeps customer-facing booking status labels in Portuguese", () => {
    expect(statusLabels.pending).toBe("Pendente");
    expect(statusLabels.confirmed).toBe("Confirmada");
    expect(statusLabels.cancelled).toBe("Cancelada");
    expect(statusLabels.completed).toBe("Concluída");
  });
});
