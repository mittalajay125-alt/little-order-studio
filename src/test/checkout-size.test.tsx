import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  queryIndex: 0,
  useQuery: vi.fn(),
  cart: {
    items: [{
      key: "basic-brownie|full|",
      productId: "basic-brownie",
      name: "Basic Brownie",
      size: "full" as const,
      unitPrice: 140,
      toppings: [],
      quantity: 1,
    }],
    count: 1,
    subtotal: 140,
    setQty: vi.fn(),
    remove: vi.fn(),
    clear: vi.fn(),
  },
}));

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: object) => ({ options }),
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
  useNavigate: () => vi.fn(),
}));
vi.mock("@tanstack/react-query", () => ({ useQuery: () => mocks.useQuery() }));
vi.mock("@/lib/shop", () => ({ settingsQuery: {} }));
vi.mock("@/lib/customer-queries", () => ({ customerDataQuery: () => ({}) }));
vi.mock("@/lib/customer-session", () => ({ useCustomerSession: () => ({ user: { id: "customer" }, loading: false }) }));
vi.mock("@/lib/cart", () => ({
  useCart: () => mocks.cart,
  inr: (amount: number) => `₹${amount.toLocaleString("en-IN")}`,
  lineTotal: (item: { unitPrice: number; toppings: { price: number }[]; quantity: number }) =>
    (item.unitPrice + item.toppings.reduce((sum, topping) => sum + topping.price, 0)) * item.quantity,
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: vi.fn() } }));
vi.mock("@/components/SiteHeader", () => ({ SiteHeader: () => null, SiteFooter: () => null }));
vi.mock("@/components/AddressEditor", () => ({ AddressEditor: () => null }));

import { Route } from "@/routes/checkout";

describe("checkout size summary", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.queryIndex = 0;
    mocks.useQuery.mockImplementation(() => {
      mocks.queryIndex += 1;
      return mocks.queryIndex === 1
        ? { data: { delivery_enabled: false } }
        : { data: { addresses: [], profile: null }, isPending: false, error: null, refetch: vi.fn() };
    });
  });
  afterEach(() => cleanup());

  it("shows the Full variant and its saved unit price in checkout", () => {
    const Checkout = Route.options.component;
    if (!Checkout) throw new Error("Missing checkout component");
    render(<Checkout />);

    expect(screen.getByText("(Full)")).toBeTruthy();
    expect(screen.getByText("₹140 each")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Place order · ₹140" })).toBeTruthy();
  });
});