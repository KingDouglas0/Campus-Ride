"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@campus-ride/api/supabase/client";

export function useSendBroadcast() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { sentBy: string; channel: "sms" | "email" | "in_app"; audience: "students" | "drivers" | "all"; subject?: string; message: string }) => {
      const supabase = createClient();
      const { count } = await supabase.from("users").select("id", { count: "exact", head: true }).eq("role", payload.audience === "all" ? "student" : payload.audience.slice(0, -1));
      const { error } = await supabase.from("broadcasts").insert({
        sent_by: payload.sentBy, channel: payload.channel, audience: payload.audience,
        subject: payload.subject, message: payload.message, recipient_count: count ?? 0,
      });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-broadcasts"] }),
  });
}
