import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/owner/orders")({
  component: () => <Navigate to="/owner" replace />,
});
