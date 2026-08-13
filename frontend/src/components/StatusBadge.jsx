import { Badge } from "./ui/badge.jsx";

const STATUS_META = {
  pending: { label: "Pending", variant: "neutral" },
  in_progress: { label: "In Progress", variant: "indigo" },
  done: { label: "Done", variant: "success" },
  overdue: { label: "Overdue", variant: "danger" },
};

export default function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.pending;
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}
