import { Badge } from "./ui/badge.jsx";

const PRIORITY_META = {
  high: { label: "High", variant: "danger" },
  medium: { label: "Medium", variant: "warning" },
  low: { label: "Low", variant: "neutral" },
};

export default function PriorityBadge({ priority }) {
  const meta = PRIORITY_META[priority] || PRIORITY_META.medium;
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}
