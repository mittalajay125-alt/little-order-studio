import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type Product = {
  id: string;
  category: string;
  name: string;
  price_mini: number | null;
  price_full: number | null;
  price: number | null;
  is_topping: boolean;
  available: boolean;
  sort_order: number;
};

export const productsQuery = queryOptions({
  queryKey: ["products"],
  queryFn: async () => {
    const { data, error } = await supabase.from("products").select("*").order("sort_order");
    if (error) throw error;
    return data as Product[];
  },
});

export const settingsQuery = queryOptions({
  queryKey: ["settings"],
  queryFn: async () => {
    const { data, error } = await supabase.from("settings").select("*").eq("id", 1).single();
    if (error) throw error;
    return data;
  },
});

export const ORDER_STATUSES = [
  ["new", "New"],
  ["accepted", "Accepted"],
  ["preparing", "Preparing"],
  ["ready", "Ready for Pickup"],
  ["out_for_delivery", "Out for Delivery"],
  ["completed", "Completed"],
  ["cancelled", "Cancelled"],
] as const;

export type OrderTrackingStep = { status: string; label: string };

const PICKUP_TRACKING_STEPS: OrderTrackingStep[] = [
  { status: "new", label: "Order Received" },
  { status: "accepted", label: "Confirmed" },
  { status: "preparing", label: "Preparing" },
  { status: "ready", label: "Ready for Pickup" },
  { status: "completed", label: "Completed" },
];

const DELIVERY_TRACKING_STEPS: OrderTrackingStep[] = [
  { status: "new", label: "Order Received" },
  { status: "accepted", label: "Confirmed" },
  { status: "preparing", label: "Preparing" },
  { status: "out_for_delivery", label: "Out for Delivery" },
  { status: "completed", label: "Delivered" },
];

const ORDER_STATUS_LABELS: Record<string, string> = {
  new: "Order Received",
  accepted: "Confirmed",
  preparing: "Preparing",
  ready: "Ready for Pickup",
  out_for_delivery: "Out for Delivery",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function getOrderTrackingTimeline(fulfillment: string, status: string) {
  const isDelivery = fulfillment === "delivery";
  const baseSteps = isDelivery ? DELIVERY_TRACKING_STEPS : PICKUP_TRACKING_STEPS;
  const cancelled = status === "cancelled";
  const steps = cancelled ? [...baseSteps, { status: "cancelled", label: "Cancelled" }] : [...baseSteps];
  const currentIndex = cancelled ? steps.length - 1 : steps.findIndex((step) => step.status === status);
  const statusLabel = status === "completed" && isDelivery
    ? "Delivered"
    : ORDER_STATUS_LABELS[status] ?? status.replaceAll("_", " ");

  return { steps, currentIndex, statusLabel, cancelled };
}
