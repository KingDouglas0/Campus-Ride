import { Badge } from "@campus-ride/ui";

const map: Record<string, "default" | "success" | "warning" | "danger" | "neutral"> = {
  approved: "success", confirmed: "success", paid: "success", completed: "success", trusted: "success", resolved: "success", released: "success",
  pending: "warning", scheduled: "warning", processing: "warning", normal: "default", in_progress: "warning", boarding: "warning", held: "warning",
  rejected: "danger", cancelled: "danger", failed: "danger", restricted: "danger", critical: "danger", high: "danger", escalated: "danger",
  warning: "warning", suspended: "danger", investigating: "warning", refunded: "neutral", closed: "neutral", disputed: "danger",
};

export function StatusBadge({ status }: { status: string }) {
  return <Badge variant={map[status] ?? "neutral"} className="capitalize">{status.replace(/_/g, " ")}</Badge>;
}
