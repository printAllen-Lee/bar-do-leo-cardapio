import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";
import type { ReactNode } from "react";

// --- Supabase falso: controlamos o que o "banco" responde em cada teste ---
const dbItems = [
  { id: "1", name: "Chopp 300ml", description: "", price: 6.5, category: "Chopp", available: true, image: null, created_at: "2026-01-01" },
];
const updateResult = { error: null as null | { message: string } };

vi.mock("@/integrations/supabase/client", () => {
  const channel = { on: () => channel, subscribe: () => channel };
  return {
    supabase: {
      from: () => ({
        select: () => ({ order: () => Promise.resolve({ data: dbItems, error: null }) }),
        update: () => ({ eq: () => Promise.resolve(updateResult) }),
      }),
      channel: () => channel,
      removeChannel: () => {},
    },
  };
});
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

import { MenuProvider, useMenu } from "./MenuContext";

const wrapper = ({ children }: { children: ReactNode }) => <MenuProvider>{children}</MenuProvider>;

describe("MenuProvider", () => {
  beforeEach(() => {
    updateResult.error = null;
  });

  it("carrega os itens do banco", async () => {
    const { result } = renderHook(() => useMenu(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].price).toBe(6.5);
  });

  it("marca o item como FALTOU (available = false) e avisa que salvou", async () => {
    const { result } = renderHook(() => useMenu(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    let saved = false;
    await act(async () => {
      saved = await result.current.toggleAvailability("1");
    });
    expect(saved).toBe(true);
  });

  it("não diz que salvou quando o banco recusa, e volta ao valor real", async () => {
    updateResult.error = { message: "permission denied" };
    const { result } = renderHook(() => useMenu(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    let saved = true;
    await act(async () => {
      saved = await result.current.updateItem("1", { price: 99 });
    });
    expect(saved).toBe(false);
    // Após a falha o item é recarregado do banco, com o preço original.
    expect(result.current.items[0].price).toBe(6.5);
  });
});
