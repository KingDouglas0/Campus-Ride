import { Badge } from "./badge";
import { STATUS_BADGE_VARIANT_MAP } from "@campus-ride/constants";

export function StatusBadge({ status }: { status: string }) {
  return <Badge variant={STATUS_BADGE_VARIANT_MAP[status] ?? "neutral"} className="capitalize">{status.replace(/_/g, " ")}</Badge>;
}
