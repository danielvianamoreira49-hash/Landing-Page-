import { createContext, useContext, type ReactNode } from "react";
import type { CustomerUser } from "@/integrations/neon/types";
export const CustomerSession = createContext<{ user: CustomerUser | null; loading: boolean }>({
  user: null,
  loading: true,
});
export function useCustomer() {
  return useContext(CustomerSession);
}
export function CustomerSessionProvider({
  children,
  value,
}: {
  children: ReactNode;
  value: { user: CustomerUser | null; loading: boolean };
}) {
  return <CustomerSession.Provider value={value}>{children}</CustomerSession.Provider>;
}
