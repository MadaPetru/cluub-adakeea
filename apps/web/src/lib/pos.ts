/**
 * App-facing POS access. Always go through the factory in @club-adakeea/pos
 * so swapping vendors is a config + new adapter, not a rewrite.
 */
export { getPosProvider, createPosProvider, resetPosProvider } from "@club-adakeea/pos";
export type { PosProvider, PosSale, PosPaymentMethod } from "@club-adakeea/pos";
