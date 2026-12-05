import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type PublicShopSettings = {
  delivery_enabled: boolean;
  contact_phone: string;
  contact_whatsapp: string;
  stall_address: string;
  instagram: string;
  shop_latitude: number | null;
  shop_longitude: number | null;
};

const publicSettingsClient = supabase as unknown as {
  rpc: (functionName: string) => PromiseLike<{
    data: PublicShopSettings[] | null;
    error: { message: string } | null;
  }>;
};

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
    const { data, error } = await publicSettingsClient.rpc("get_public_shop_settings");
    if (error) throw new Error(error.message);
    const settings = data?.[0];
    if (!settings) throw new Error("Public shop settings are unavailable");
    return settings;
  },
});

export const adminSettingsQuery = queryOptions({
  queryKey: ["admin-settings"],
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
