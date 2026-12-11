# @club-adakeea/pos

Swappable POS adapters for Club Adakeea.

## Usage

```ts
import { getPosProvider } from "@club-adakeea/pos";

const pos = getPosProvider(); // reads POS_PROVIDER env
const sales = await pos.listRecentSales();
```

## Add a real POS later

1. Create `src/softone-provider.ts` (example) implementing `PosProvider`
2. Register it in `src/factory.ts`
3. Set `POS_PROVIDER=softone` in `apps/web/.env`

Loyalty attach/redeem code does not change.
