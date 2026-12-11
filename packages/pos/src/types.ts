/** Closed sale from any POS / fiscal / payment bridge. */
export type PosPaymentMethod = "cash" | "card" | "other";

export interface PosSale {
  /** Stable id from the provider (mock: mock_…). */
  externalId: string;
  /** Gross amount in major units (RON). */
  amount: number;
  currency: string;
  paymentMethod: PosPaymentMethod;
  /** When the ticket was closed on the POS. */
  closedAt: Date;
  /** Optional table / order label shown to staff. */
  label?: string;
  /** Raw provider payload for debugging. */
  raw?: unknown;
}

export interface ListRecentSalesOptions {
  /** How far back to look. Default 30 minutes. */
  sinceMinutes?: number;
  /** Max rows. Default 20. */
  limit?: number;
}

export interface PosProviderInfo {
  id: string;
  displayName: string;
  /** true while using local mock data */
  isMock: boolean;
}

/**
 * Swap implementations without touching loyalty code.
 * Add a real adapter (e.g. SoftOnePosProvider) and register it in the factory.
 */
export interface PosProvider {
  readonly info: PosProviderInfo;
  listRecentSales(options?: ListRecentSalesOptions): Promise<PosSale[]>;
  getSaleByExternalId(externalId: string): Promise<PosSale | null>;
  /**
   * Mock / sandbox only: create a fake closed sale so staff UI can be tested.
   * Real providers should throw or no-op.
   */
  simulateSale?(input: {
    amount: number;
    paymentMethod?: PosPaymentMethod;
    label?: string;
  }): Promise<PosSale>;
}
