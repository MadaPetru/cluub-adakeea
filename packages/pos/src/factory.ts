import { createSeedMockSales, MockPosProvider } from "./mock-provider";
import type { PosProvider } from "./types";

export type PosProviderId = "mock" | "future";

export interface CreatePosProviderOptions {
  /**
   * Which adapter to use. Set via POS_PROVIDER env (default: mock).
   * When a real POS is ready, add a case and set POS_PROVIDER=thatId.
   */
  providerId?: PosProviderId | string;
  /** Injected for tests. */
  mockInstance?: MockPosProvider;
}

let singleton: PosProvider | null = null;

/**
 * Factory: loyalty code always depends on PosProvider, never on a vendor SDK.
 *
 * Switch later:
 *   POS_PROVIDER=softone  (example)
 * and register the new class in the switch below.
 */
export function createPosProvider(
  options: CreatePosProviderOptions = {},
): PosProvider {
  const id = (options.providerId ?? process.env.POS_PROVIDER ?? "mock").toLowerCase();

  switch (id) {
    case "mock":
      return (
        options.mockInstance ??
        new MockPosProvider(createSeedMockSales())
      );

    case "future":
      // Placeholder so config can be documented before the real adapter exists.
      throw new Error(
        'POS provider "future" is not implemented yet. Keep POS_PROVIDER=mock until Adakeea POS is connected.',
      );

    default:
      throw new Error(
        `Unknown POS_PROVIDER="${id}". Known: mock. Add a new adapter in packages/pos/src/factory.ts.`,
      );
  }
}

/** Process-wide provider (Next.js API routes). */
export function getPosProvider(): PosProvider {
  if (!singleton) {
    singleton = createPosProvider();
  }
  return singleton;
}

/** Reset singleton (tests / hot reload). */
export function resetPosProvider() {
  singleton = null;
}
