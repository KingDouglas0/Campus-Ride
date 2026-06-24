"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { StatusBadge } from "@campus-ride/ui";
import { Card, CardContent, CardHeader, CardTitle } from "@campus-ride/ui";
import { Textarea } from "@campus-ride/ui";
import { Button } from "@campus-ride/ui";
import { Skeleton } from "@campus-ride/ui";
import { useSupportTicket, useReplyToTicket, useUpdateTicketStatus } from "@/hooks/admin/useAdminSupport";
import { useAdminStore } from "@/store/useAdminStore";
import { cn } from "@campus-ride/utils";

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = useSupportTicket(id);
  const reply = useReplyToTicket();
  const updateStatus = useUpdateTicketStatus();
  const { adminUser } = useAdminStore();
  const [message, setMessage] = useState("");
  const [internal, setInternal] = useState(false);

  if (isLoading || !data) {
    return <><AdminTopbar title="Ticket" /><main className="p-8"><Skeleton className="h-96 w-full rounded-2xl" /></main></>;
  }

  const { ticket, replies } = data;

  async function handleReply(resolve = false) {
    if (!adminUser || !message.trim()) return;
    await reply.mutateAsync({ ticketId: ticket.id, authorId: adminUser.id, message, isInternal: internal, resolve });
    setMessage("");
  }

  return (
    <>
      <AdminTopbar title={`Ticket ${ticket.ticket_number}`} />
      <main className="flex-1 space-y-6 p-6 lg:p-8">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>{ticket.subject}</CardTitle>
              <p className="mt-1 text-sm text-neutral-500">{ticket.requester?.full_name} · {ticket.category}</p>
            </div>
            <div className="flex gap-2">
              <StatusBadge status={ticket.priority} />
              <StatusBadge status={ticket.status} />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-neutral-700 dark:text-neutral-300">{ticket.description}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Conversation</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {replies.map((r) => (
              <div key={r.id} className={cn("rounded-xl p-4 text-sm", r.is_internal_note ? "bg-warning-50 dark:bg-warning-500/10" : "bg-neutral-50 dark:bg-neutral-900")}>
                <p className="font-medium text-neutral-900 dark:text-white">{r.author?.full_name} {r.is_internal_note && <span className="text-xs text-warning-600">(internal note)</span>}</p>
                <p className="mt-1 text-neutral-600 dark:text-neutral-400">{r.message}</p>
              </div>
            ))}
            {replies.length === 0 && <p className="text-sm text-neutral-400">No replies yet.</p>}

            <div className="space-y-3 border-t border-neutral-100 pt-4 dark:border-neutral-800">
              <Textarea placeholder="Type your reply..." value={message} onChange={(e) => setMessage(e.target.value)} />
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm text-neutral-500">
                  <input type="checkbox" checked={internal} onChange={(e) => setInternal(e.target.checked)} /> Internal note (not visible to student)
                </label>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => updateStatus.mutate({ id: ticket.id, status: "escalated" })}>Escalate</Button>
                  <Button variant="outline" isLoading={reply.isPending} onClick={() => handleReply(false)}>Send Reply</Button>
                  <Button variant="gradient" isLoading={reply.isPending} onClick={() => handleReply(true)}>Reply & Resolve</Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </>
  );
}
