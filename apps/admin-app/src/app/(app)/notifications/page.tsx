"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { Card, CardContent, CardHeader, CardTitle } from "@campus-ride/ui";
import { Input } from "@campus-ride/ui";
import { Label } from "@campus-ride/ui";
import { Textarea } from "@campus-ride/ui";
import { Button } from "@campus-ride/ui";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@campus-ride/ui";
import { useSendBroadcast } from "@/hooks/admin/useBroadcasts";
import { useAdminStore } from "@/store/useAdminStore";

export default function AdminNotificationsPage() {
  const { adminUser } = useAdminStore();
  const sendBroadcast = useSendBroadcast();
  const [channel, setChannel] = useState<"sms" | "email" | "in_app">("in_app");
  const [audience, setAudience] = useState<"students" | "drivers" | "all">("students");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSend() {
    if (!adminUser || !message.trim()) return;
    await sendBroadcast.mutateAsync({ sentBy: adminUser.id, channel, audience, subject, message });
    setSent(true);
    setMessage("");
    setTimeout(() => setSent(false), 3000);
  }

  return (
    <>
      <AdminTopbar title="Notification Center" />
      <main className="flex-1 p-6 lg:p-8">
        <Card className="mx-auto max-w-xl">
          <CardHeader><CardTitle>Send Broadcast</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Channel</Label>
                <Select value={channel} onValueChange={(v) => setChannel(v as any)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in_app">In-App</SelectItem>
                    <SelectItem value="sms">SMS</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Audience</Label>
                <Select value={audience} onValueChange={(v) => setAudience(v as any)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="students">Students</SelectItem>
                    <SelectItem value="drivers">Drivers</SelectItem>
                    <SelectItem value="all">All Users</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {channel === "email" && (
              <div className="space-y-1.5">
                <Label>Subject</Label>
                <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Trip schedule update" />
              </div>
            )}
            <div className="space-y-1.5">
              <Label>Message</Label>
              <Textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Write your broadcast message..." />
            </div>
            <Button variant="gradient" className="w-full" isLoading={sendBroadcast.isPending} onClick={handleSend}>
              <Send className="h-4 w-4" /> {sent ? "Sent!" : "Send Broadcast"}
            </Button>
          </CardContent>
        </Card>
      </main>
    </>
  );
}
