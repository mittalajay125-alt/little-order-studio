import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  add: vi.fn(),
  products: [{
    id: "brown-colour",
    category: "Signature Brownie Bowls",
    name: "Brown Colour",
    price_mini: 90,
    price_full: 140,
    price: null,
    is_topping: false,
    available: true,
    sort_order: 1,
  }],
}));

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: object) => ({ options }),
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
}));
vi.mock("@tanstack/react-query", () => ({
  queryOptions: (options: unknown) => options,
  useSuspenseQuery: () => ({ data: mocks.products }),
}));
vi.mock("@/components/SiteHeader", () => ({ SiteHeader: () => null, SiteFooter: () => null }));
vi.mock("@/lib/cart", () => ({
  useCart: () => ({ count: 0, subtotal: 0, add: mocks.add }),
  inr: (amount: number) => `₹${amount}`,
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));

import { Route } from "@/routes/menu";

describe("menu size selection", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => cleanup());

  it("starts with Full selected, keeps Mini available, and adds each size at its saved price", () => {
    const Menu = Route.options.component;
    if (!Menu) throw new Error("Missing menu component");
    render(<Menu />);

    expect(screen.getByRole("button", { name: "Add · ₹140" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Full · ₹140" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Mini · ₹90" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Add · ₹140" }));
    expect(mocks.add).toHaveBeenLastCalledWith({
      productId: "brown-colour",
      name: "Brown Colour",
      size: "full",
      unitPrice: 140,
      toppings: [],
      quantity: 1,
    });

    fireEvent.click(screen.getByRole("button", { name: "Mini · ₹90" }));
    expect(screen.getByRole("button", { name: "Add · ₹90" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Add · ₹90" }));
    expect(mocks.add).toHaveBeenLastCalledWith(expect.objectContaining({ size: "mini", unitPrice: 90 }));
  });
});