import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
export const servicesOptions = queryOptions({
  queryKey: ["services", "active"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .eq("active", true)
      .order("created_at", { ascending: false })
      .order("id")
      .limit(100);
    if (error) throw error;
    return data;
  },
  staleTime: 30000,
});
export const requestsOptions = (userId: string) =>
  queryOptions({
    queryKey: ["requests", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("booking_requests")
        .select("*, services(name)")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .order("id")
        .limit(100);
      if (error) throw error;
      return data;
    },
  });
export function displayDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeZone: "UTC" }).format(
    new Date(`${value}T12:00:00Z`),
  );
}
