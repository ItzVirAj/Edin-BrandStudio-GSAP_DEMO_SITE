export type ServiceModuleKey =
  | 'naming'
  | 'identity'
  | 'packaging'
  | 'digital'
  | 'voice'
  | 'launch';

export type StageBucket = 'b' | 'l' | 'f';

export interface ServiceModuleDef {
  key: ServiceModuleKey;
  label: string;
  priceTag: string;
  cost: number;
  weeksWeight: number;
  stage: StageBucket;
  defaultSelected: boolean;
}

export interface ScaleDef {
  index: number;
  label: string;
  priceMult: number;
  weeksMult: number;
  note: string;
}

export const SERVICE_MODULES: readonly ServiceModuleDef[] = [
  { key: 'naming', label: 'Naming', priceTag: '£9k', cost: 9000, weeksWeight: 2, stage: 'b', defaultSelected: true },
  { key: 'identity', label: 'Identity', priceTag: '£22k', cost: 22000, weeksWeight: 4, stage: 'l', defaultSelected: true },
  { key: 'packaging', label: 'Packaging', priceTag: '£18k', cost: 18000, weeksWeight: 3, stage: 'l', defaultSelected: true },
  { key: 'digital', label: 'Digital', priceTag: '£16k', cost: 16000, weeksWeight: 3, stage: 'l', defaultSelected: false },
  { key: 'voice', label: 'Voice', priceTag: '£7k', cost: 7000, weeksWeight: 1.5, stage: 'b', defaultSelected: false },
  { key: 'launch', label: 'Launch', priceTag: '£12k', cost: 12000, weeksWeight: 2, stage: 'f', defaultSelected: false },
] as const;

export const MOD_MAP: Record<ServiceModuleKey, [number, number, StageBucket]> = {
  naming: [9000, 2, 'b'],
  identity: [22000, 4, 'l'],
  packaging: [18000, 3, 'l'],
  digital: [16000, 3, 'l'],
  voice: [7000, 1.5, 'b'],
  launch: [12000, 2, 'f'],
};

export const SCALES: readonly ScaleDef[] = [
  { index: 0, label: 'Seedling', priceMult: 0.72, weeksMult: 0.8, note: 'Founders and first products, one market.' },
  { index: 1, label: 'Orchard', priceMult: 1, weeksMult: 1, note: 'Growing company, one market, up to 50 people.' },
  { index: 2, label: 'Estate', priceMult: 1.65, weeksMult: 1.35, note: 'Established house, several markets and ranges.' },
] as const;

export interface PricingEstimate {
  price: number;
  weeks: number;
  team: number;
  hours: [number, number, number, number];
  barRatios: [number, number, number, number];
  scaleNote: string;
}

export function computePricingEstimate(
  selectedKeys: readonly ServiceModuleKey[],
  scaleIndex: number,
  rush: boolean,
): PricingEstimate {
  const scale = SCALES[scaleIndex] ?? SCALES[1];
  let rawPrice = 0;
  let wk = 0;
  const st: [number, number, number, number] = [1, 1, 0, 0];

  for (const key of selectedKeys) {
    const mod = MOD_MAP[key];
    if (!mod) continue;
    const [p, w, s] = mod;
    rawPrice += p;
    wk += w;
    if (s === 'b') st[1] += w * 1.2;
    if (s === 'l') st[2] += w * 1.4;
    if (s === 'f') st[3] += w * 1.6;
  }

  st[3] += 0.6;
  const scaledPrice = (rawPrice + 4500) * scale.priceMult * (rush ? 1.25 : 1);
  const hasSelection = selectedKeys.length > 0;
  const price = hasSelection ? Math.round(scaledPrice / 500) * 500 : 0;
  const weeks = hasSelection
    ? Math.max(4, Math.round((2 + wk * 0.62) * scale.weeksMult * (rush ? 0.7 : 1)))
    : 0;
  const team = hasSelection ? Math.round(2 + selectedKeys.length * 0.45 * scale.weeksMult) : 0;
  const hours = st.map((v) => (hasSelection ? v * 42 * scale.priceMult : 0)) as [number, number, number, number];
  const mx = Math.max(...hours, 1);
  const barRatios = hours.map((h) => (hasSelection ? h / mx : 0)) as [number, number, number, number];

  return {
    price,
    weeks,
    team,
    hours,
    barRatios,
    scaleNote: scale.note,
  };
}

export function formatCountValue(
  value: number,
  options: { prefix?: string; suffix?: string; decimals?: number; pad?: number },
): string {
  const decimals = options.decimals ?? 0;
  let formatted = value.toFixed(decimals);
  if (options.pad && decimals === 0) {
    formatted = formatted.padStart(options.pad, '0');
  }
  return `${options.prefix ?? ''}${formatted}${options.suffix ?? ''}`;
}
