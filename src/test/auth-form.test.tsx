import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  auth: {
    signUp: vi.fn(),
    signInWithPassword: vi.fn(),
    getUser: vi.fn(),
    signInWithOAuth: vi.fn(),
  },
  neonAuth: {
    signIn: { magicLink: vi.fn() },
    forgetPassword: { emailOtp: vi.fn() },
    emailOtp: { resetPassword: vi.fn() },
  },
}));

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => mocks.navigate,
}));

vi.mock("@/integrations/neon/client", () => ({
  supabase: { auth: mocks.auth },
  neonAuth: mocks.neonAuth,
}));

import { AuthForm } from "@/components/AuthForm";

describe("customer authentication interface", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.navigate.mockResolvedValue(undefined);
    mocks.auth.signUp.mockResolvedValue({
      data: { user: { identities: [{ identity_id: "identity-1" }] }, session: null },
      error: null,
    });
    mocks.auth.signInWithPassword.mockResolvedValue({ data: {}, error: null });
    mocks.auth.signInWithOAuth.mockResolvedValue({ data: {}, error: null });
    mocks.auth.getUser.mockResolvedValue({ data: { user: { id: "customer-1" } } });
    mocks.neonAuth.signIn.magicLink.mockResolvedValue({ data: {}, error: null });
    mocks.neonAuth.forgetPassword.emailOtp.mockResolvedValue({ data: {}, error: null });
    mocks.neonAuth.emailOtp.resetPassword.mockResolvedValue({ data: {}, error: null });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
  });

  it("requires customer terms acceptance in the signup interface", () => {
    const { container } = render(<AuthForm />);
    fireEvent.click(screen.getByRole("button", { name: "Criar conta" }));

    const acceptance = container.querySelector<HTMLInputElement>('input[name="accept_terms"]');
    expect(acceptance).not.toBeNull();
    expect(acceptance?.name).toBe("accept_terms");
    expect(screen.getByRole("button", { name: "Cadastrar cliente" })).toBeDisabled();
    expect(screen.getByRole("link", { name: "Termos de uso" })).toHaveAttribute("href", "/termos");
    expect(screen.getByRole("link", { name: "Aviso de privacidade" })).toHaveAttribute(
      "href",
      "/privacidade",
    );
  });

  it("registers a customer with email after the acceptance checkbox is checked", async () => {
    const { container } = render(<AuthForm returnTo="/reservar" />);
    fireEvent.click(screen.getByRole("button", { name: "Criar conta" }));
    fireEvent.change(screen.getByLabelText("E-mail"), {
      target: { value: "cliente@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Senha"), {
      target: { value: "senha-segura-123" },
    });

    const acceptance = container.querySelector<HTMLInputElement>('input[name="accept_terms"]');
    expect(acceptance).not.toBeNull();
    fireEvent.click(acceptance!);
    fireEvent.click(screen.getByRole("button", { name: "Cadastrar cliente" }));

    await waitFor(() => {
      expect(mocks.auth.signUp).toHaveBeenCalledWith({
        email: "cliente@example.com",
        password: "senha-segura-123",
        options: {
          emailRedirectTo: expect.stringContaining("/auth/callback?next=%2Freservar"),
        },
      });
    });
    expect(
      await screen.findByText("Cadastro iniciado. Confira seu e-mail para concluir a confirmação."),
    ).toBeInTheDocument();
  });

  it("keeps Google sign-in disabled until privacy consent is checked", async () => {
    const { container } = render(<AuthForm />);
    const google = screen.getByRole("button", { name: "Continuar com Google" });
    expect(google).toBeDisabled();

    const consent = container.querySelector<HTMLInputElement>('input[type="checkbox"]');
    expect(consent).not.toBeNull();
    fireEvent.click(consent!);
    expect(google).toBeEnabled();
    fireEvent.click(google);

    await waitFor(() => {
      expect(mocks.auth.signInWithOAuth).toHaveBeenCalledWith({
        provider: "google",
        options: {
          redirectTo: expect.stringContaining("/auth/callback"),
        },
      });
    });
  });

  it("sends a Neon Managed Better Auth magic link", async () => {
    render(<AuthForm returnTo="/reservar" />);
    fireEvent.click(screen.getByRole("button", { name: "Link por e-mail" }));
    fireEvent.change(screen.getByLabelText("E-mail"), {
      target: { value: "cliente@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Enviar link de acesso" }));

    await waitFor(() => {
      expect(mocks.neonAuth.signIn.magicLink).toHaveBeenCalledWith({
        email: "cliente@example.com",
        callbackURL: expect.stringContaining("/auth/callback?next=%2Freservar"),
      });
    });
  });

  it("sends an email OTP and resets the password through Managed Better Auth", async () => {
    render(<AuthForm />);
    fireEvent.click(screen.getByRole("button", { name: "Recuperar senha" }));
    fireEvent.change(screen.getByLabelText("E-mail"), {
      target: { value: "cliente@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Enviar código de recuperação" }));

    await waitFor(() => {
      expect(mocks.neonAuth.forgetPassword.emailOtp).toHaveBeenCalledWith({
        email: "cliente@example.com",
      });
    });
    expect(
      await screen.findByText(
        "Enviamos um código de recuperação. Digite-o abaixo com sua nova senha.",
      ),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Código enviado por e-mail"), {
      target: { value: "123456" },
    });
    fireEvent.change(screen.getByLabelText("Nova senha"), {
      target: { value: "senha-nova-123" },
    });
    fireEvent.change(screen.getByLabelText("Confirmar nova senha"), {
      target: { value: "senha-nova-123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Redefinir senha" }));

    await waitFor(() => {
      expect(mocks.neonAuth.emailOtp.resetPassword).toHaveBeenCalledWith({
        email: "cliente@example.com",
        otp: "123456",
        password: "senha-nova-123",
      });
    });
    expect(
      await screen.findByText("Senha redefinida. Entre com sua nova senha."),
    ).toBeInTheDocument();
  });

  it("signs in with email and password without the signup consent flow", async () => {
    render(<AuthForm />);
    fireEvent.change(screen.getByLabelText("E-mail"), {
      target: { value: "cliente@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Senha"), {
      target: { value: "senha-segura-123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));

    await waitFor(() => {
      expect(mocks.auth.signInWithPassword).toHaveBeenCalledWith({
        email: "cliente@example.com",
        password: "senha-segura-123",
      });
    });
    expect(mocks.navigate).toHaveBeenCalledWith({ to: "/minha-conta" });
  });
});
