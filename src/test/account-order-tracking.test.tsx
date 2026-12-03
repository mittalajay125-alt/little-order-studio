import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  queryCount: 0,
  invalidate: vi.fn(),
  navigate: vi.fn(),
  subscribe: vi.fn((_userId: string, _refresh: () => unknown) => () => {}),
  customer: { profile: { full_name: "Customer", phone: "" }, addresses: [] },
  orders: [{
    id: "order-1",
    order_number: "CNM-TRACK-1",
    total: 180,
    status: "out_for_delivery",
    created_at: "2026-11-30T10:00:00.000Z",
    fulfillment: "delivery",
    payment_method: "upi",
    payment_status: "unpaid",
    order_items: [{ id: "item-1", quantity: 1, product_name: "Basic Brownie", size: "full", line_total: 140, toppings: [] }],
    delivery_address: "12 Test Road, Jaipur",
    notes: null,
    delivery_distance_km: 4.5,
    delivery_charge: 40,
  }],
}));

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: object) => ({
    options,
    useRouteContext: () => ({ user: { id: "customer-a", email: "customer@example.com" } }),
  }),
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
  useNavigate: () => mocks.navigate,
}));
vi.mock("@tanstack/react-query", () => ({
  queryOptions: (options: unknown) => options,
  useSuspenseQuery: () => {
    mocks.queryCount += 1;
    return { data: mocks.queryCount === 1 ? mocks.customer : mocks.orders };
  },
  useQueryClient: () => ({ invalidateQueries: mocks.invalidate, cancelQueries: vi.fn(), clear: vi.fn() }),
}));
vi.mock("@/lib/customer-queries", () => ({
  customerDataQuery: () => ({}),
  customerOrdersQuery: () => ({}),
  subscribeToCustomerOrderUpdates: mocks.subscribe,
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: vi.fn(), auth: { signOut: vi.fn() } } }));
vi.mock("@/components/SiteHeader", () => ({ SiteHeader: () => null, SiteFooter: () => null }));
vi.mock("@/components/AddressEditor", () => ({ AddressEditor: () => null }));
vi.mock("@/lib/cart", () => ({ inr: (amount: number) => `₹${amount}` }));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

import { Route } from "@/routes/_authenticated/account";

describe("My Orders tracking page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.queryCount = 0;
  });
  afterEach(() => cleanup());

  it("shows the signed-in customer's order details, live status, and matching delivery timeline", async () => {
    const Account = Route.options.component;
    if (!Account) throw new Error("Missing account component");
    render(<Account />);

    expect(screen.getByText("CNM-TRACK-1")).toBeTruthy();
    expect(screen.getByText("₹180 · Out for Delivery")).toBeTruthy();
    expect(screen.getByText(/Home Delivery · UPI/)).toBeTruthy();
    expect(screen.getByText(/Basic Brownie \(full\) · ₹140/)).toBeTruthy();
    expect(screen.getByText("12 Test Road, Jaipur")).toBeTruthy();

    const timeline = screen.getByRole("list", { name: "Status timeline for CNM-TRACK-1" });
    expect(within(timeline).getByText("Order Received")).toBeTruthy();
    expect(within(timeline).getByText("Confirmed")).toBeTruthy();
    expect(within(timeline).getByText("Preparing")).toBeTruthy();
    expect(within(timeline).getByText("Out for Delivery")).toBeTruthy();
    expect(within(timeline).getByText("Delivered")).toBeTruthy();

    await waitFor(() => expect(mocks.subscribe).toHaveBeenCalledTimes(1));
    expect(mocks.subscribe).toHaveBeenCalledWith("customer-a", expect.any(Function));
    const refresh = mocks.subscribe.mock.calls[0]?.[1];
    if (!refresh) throw new Error("Customer order refresh callback was not registered");
    refresh();
    expect(mocks.invalidate).toHaveBeenCalledWith({ queryKey: ["customer-orders", "customer-a"] });
  });
});