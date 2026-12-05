import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
  from: vi.fn(),
}));

vi.mock("@tanstack/react-query", () => ({ queryOptions: (options: unknown) => options }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { rpc: mocks.rpc, from: mocks.from },
}));

import { settingsQuery, type PublicShopSettings } from "@/lib/shop";

const publicSettings: PublicShopSettings = {
  delivery_enabled: true,
  contact_phone: "",
  contact_whatsapp: "",
  stall_address: "",
  instagram: "",
  shop_latitude: 26.857264188373723,
  shop_longitude: 75.74637446436698,
};

describe("public shop settings", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads only the allowlisted public settings through the restricted function", async () => {
    mocks.rpc.mockResolvedValue({ data: [publicSettings], error: null });

    const queryFn = settingsQuery.queryFn as () => Promise<PublicShopSettings>;
    const result = await queryFn();

    expect(mocks.rpc).toHaveBeenCalledWith("get_public_shop_settings");
    expect(mocks.from).not.toHaveBeenCalled();
    expect(result).toEqual(publicSettings);
    expect(Object.keys(result).sort()).toEqual(Object.keys(publicSettings).sort());
  });

  it("surfaces errors from the public settings request", async () => {
    mocks.rpc.mockResolvedValue({ data: null, error: { message: "Settings unavailable" } });

    const queryFn = settingsQuery.queryFn as () => Promise<PublicShopSettings>;
    await expect(queryFn()).rejects.toThrow("Settings unavailable");
  });
});