import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  onUpdate: null as null | (() => void),
  onStatus: null as null | ((status: string) => void),
  subscription: null as null | { event: string; filter: Record<string, string> },
  channelName: "",
  channel: vi.fn(),
  removeChannel: vi.fn(),
}));

vi.mock("@tanstack/react-query", () => ({ queryOptions: (options: unknown) => options }));
vi.mock("@/integrations/supabase/client", () => {
  type MockChannel = {
    on: (event: string, filter: Record<string, string>, handler: () => void) => {
      subscribe: (statusHandler: (status: string) => void) => MockChannel;
    };
  };
  let channel: MockChannel;
  channel = {
    on: (event, filter, handler) => {
      mocks.subscription = { event, filter };
      mocks.onUpdate = handler;
      return {
        subscribe: (statusHandler) => {
          mocks.onStatus = statusHandler;
          return channel;
        },
      };
    },
  };
  mocks.channel.mockImplementation((name: string) => {
    mocks.channelName = name;
    return channel;
  });
  return {
    supabase: {
      from: vi.fn(),
      channel: mocks.channel,
      removeChannel: mocks.removeChannel,
    },
  };
});

import { subscribeToCustomerOrderUpdates, customerOrdersQuery } from "@/lib/customer-queries";
import { getOrderTrackingTimeline } from "@/lib/shop";

describe("customer order tracking", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mocks.onUpdate = null;
    mocks.onStatus = null;
    mocks.subscription = null;
    mocks.channelName = "";
    mocks.channel.mockClear();
    mocks.removeChannel.mockClear();
  });
  afterEach(() => vi.useRealTimers());

  it("maps takeaway progress to the requested pickup timeline", () => {
    const progress = getOrderTrackingTimeline("pickup", "preparing");
    expect(progress.steps.map((step) => step.label)).toEqual([
      "Order Received", "Confirmed", "Preparing", "Ready for Pickup", "Completed",
    ]);
    expect(progress.currentIndex).toBe(2);
    expect(progress.statusLabel).toBe("Preparing");
  });

  it("maps delivery completion to Delivered and marks cancellation separately", () => {
    const delivered = getOrderTrackingTimeline("delivery", "completed");
    expect(delivered.steps.map((step) => step.label)).toEqual([
      "Order Received", "Confirmed", "Preparing", "Out for Delivery", "Delivered",
    ]);
    expect(delivered.statusLabel).toBe("Delivered");

    const cancelled = getOrderTrackingTimeline("delivery", "cancelled");
    expect(cancelled.cancelled).toBe(true);
    expect(cancelled.steps[cancelled.currentIndex]?.label).toBe("Cancelled");
  });

  it("keeps the query owner-scoped and refreshes on updates, reconnects, and disconnect fallback", async () => {
    const query = customerOrdersQuery("customer-a");
    expect(query.queryKey).toEqual(["customer-orders", "customer-a"]);
    expect(query.refetchOnMount).toBe("always");

    const refresh = vi.fn();
    const stop = subscribeToCustomerOrderUpdates("customer-a", refresh);
    expect(mocks.channelName).toMatch(/^customer-orders-customer-a-/);
    expect(mocks.subscription).toEqual({
      event: "postgres_changes",
      filter: { event: "UPDATE", schema: "public", table: "orders", filter: "customer_id=eq.customer-a" },
    });

    await vi.advanceTimersByTimeAsync(30_000);
    expect(refresh).toHaveBeenCalledTimes(1);
    const onStatus = mocks.onStatus;
    const onUpdate = mocks.onUpdate;
    if (!onStatus || !onUpdate) throw new Error("Customer order subscription was not registered");

    onStatus("SUBSCRIBED");
    onUpdate();
    expect(refresh).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(30_000);
    expect(refresh).toHaveBeenCalledTimes(2);

    onStatus("CHANNEL_ERROR");
    await vi.advanceTimersByTimeAsync(30_000);
    expect(refresh).toHaveBeenCalledTimes(3);
    onStatus("SUBSCRIBED");
    expect(refresh).toHaveBeenCalledTimes(4);

    stop();
    expect(mocks.removeChannel).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(30_000);
    expect(refresh).toHaveBeenCalledTimes(4);
  });
});