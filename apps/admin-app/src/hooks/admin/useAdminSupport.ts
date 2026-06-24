"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@campus-ride/api/supabase/client";
import type { SupportTicket, SupportTicketReply } from "@campus-ride/types/admin";

export function useSupportTickets() {
  return useQuery({
    queryKey: ["admin-tickets"],
    queryFn: async (): Promise<SupportTicket[]> => {
      const supabase = createClient();
      const { data, error } = await supabase.from("support_tickets").select("*, requester:users!support_tickets_requester_id_fkey(full_name, email)").order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as SupportTicket[];
    },
  });
}

export function useSupportTicket(id: string | undefined) {
  return useQuery({
    queryKey: ["admin-ticket", id],
    enabled: !!id,
    queryFn: async () => {
      const supabase = createClient();
      const { data: ticket, error } = await supabase.from("support_tickets").select("*, requester:users!support_tickets_requester_id_fkey(full_name, email, phone)").eq("id", id).single();
      if (error) throw error;
      const { data: replies } = await supabase.from("support_ticket_replies").select("*, author:users(full_name, role)").eq("ticket_id", id).order("created_at");
      return { ticket: ticket as unknown as SupportTicket, replies: (replies ?? []) as unknown as SupportTicketReply[] };
    },
  });
}

export function useReplyToTicket() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ ticketId, authorId, message, isInternal, resolve }: { ticketId: string; authorId: string; message: string; isInternal: boolean; resolve?: boolean }) => {
      const supabase = createClient();
      await supabase.from("support_ticket_replies").insert({ ticket_id: ticketId, author_id: authorId, message, is_internal_note: isInternal });
      if (resolve) await supabase.from("support_tickets").update({ status: "resolved", resolved_at: new Date().toISOString() }).eq("id", ticketId);
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["admin-ticket", vars.ticketId] });
      queryClient.invalidateQueries({ queryKey: ["admin-tickets"] });
    },
  });
}

export function useUpdateTicketStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: SupportTicket["status"] }) => {
      const supabase = createClient();
      const { error } = await supabase.from("support_tickets").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-tickets"] }),
  });
}
