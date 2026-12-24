import { createContext, useContext, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
export const CustomerSession = createContext<{ user: User | null; loading: boolean }>({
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
  value: { user: User | null; loading: boolean };
}) {
  return <CustomerSession.Provider value={value}>{children}</CustomerSession.Provider>;
}
