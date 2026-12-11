import type {
  ListRecentSalesOptions,
  PosPaymentMethod,
  PosProvider,
  PosSale,
} from "./types";

/**
 * In-memory mock POS for local development.
 * Sales reset when the Node process restarts unless a persistence hook is injected.
 */
export class MockPosProvider implements PosProvider {
  readonly info = {
    id: "mock",
    displayName: "Mock POS (local)",
    isMock: true,
  } as const;

  private sales: PosSale[] = [];

  constructor(seed: PosSale[] = []) {
    this.sales = [...seed];
  }

  async listRecentSales(options: ListRecentSalesOptions = {}): Promise<PosSale[]> {
    const sinceMinutes = options.sinceMinutes ?? 30;
    const limit = options.limit ?? 20;
    const cutoff = Date.now() - sinceMinutes * 60_000;

    return this.sales
      .filter((s) => s.closedAt.getTime() >= cutoff)
      .sort((a, b) => b.closedAt.getTime() - a.closedAt.getTime())
      .slice(0, limit);
  }

  async getSaleByExternalId(externalId: string): Promise<PosSale | null> {
    return this.sales.find((s) => s.externalId === externalId) ?? null;
  }

  async simulateSale(input: {
    amount: number;
    paymentMethod?: PosPaymentMethod;
    label?: string;
  }): Promise<PosSale> {
    const sale: PosSale = {
      externalId: `mock_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      amount: Math.round(input.amount * 100) / 100,
      currency: "RON",
      paymentMethod: input.paymentMethod ?? "card",
      closedAt: new Date(),
      label: input.label ?? `Table ${1 + Math.floor(Math.random() * 12)}`,
      raw: { source: "mock", ...input },
    };
    this.sales.unshift(sale);
    return sale;
  }

  /** Test helper: replace in-memory tickets. */
  replaceSales(sales: PosSale[]) {
    this.sales = [...sales];
  }
}

export function createSeedMockSales(): PosSale[] {
  const now = Date.now();
  return [
    {
      externalId: "mock_seed_1",
      amount: 86.5,
      currency: "RON",
      paymentMethod: "card",
      closedAt: new Date(now - 2 * 60_000),
      label: "Table 4",
    },
    {
      externalId: "mock_seed_2",
      amount: 42,
      currency: "RON",
      paymentMethod: "cash",
      closedAt: new Date(now - 8 * 60_000),
      label: "Takeaway",
    },
    {
      externalId: "mock_seed_3",
      amount: 124.9,
      currency: "RON",
      paymentMethod: "card",
      closedAt: new Date(now - 15 * 60_000),
      label: "Table 7",
    },
  ];
}
