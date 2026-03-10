export const ITEM_WEIGHTS: Record<string, Record<string, number>> = {
  mattress: {
    twin: 45,
    twin_xl: 45,
    full: 65,
    queen: 110,
    king: 140,
  },
  boxspring: {
    twin: 40,
    twin_xl: 40,
    full: 50,
    queen: 60,
    king: 80,
  },
  adjustable_base: {
    twin: 150,
    full: 150,
    queen: 225,
    king: 225,
  },
  other: {
    default: 50,
  },
};

export function getItemWeight(itemType: string, size: string): number {
  const typeWeights = ITEM_WEIGHTS[itemType.toLowerCase()];
  if (!typeWeights) return ITEM_WEIGHTS.other.default;
  return typeWeights[size.toLowerCase()] ?? typeWeights.default ?? ITEM_WEIGHTS.other.default;
}

export function calculateWeightFromCounts(counts: {
  mattressTwin?: number;
  mattressFull?: number;
  mattressQueen?: number;
  mattressKing?: number;
  boxspringTwin?: number;
  boxspringFull?: number;
  boxspringQueen?: number;
  boxspringKing?: number;
}): number {
  let total = 0;
  total += (counts.mattressTwin || 0) * ITEM_WEIGHTS.mattress.twin;
  total += (counts.mattressFull || 0) * ITEM_WEIGHTS.mattress.full;
  total += (counts.mattressQueen || 0) * ITEM_WEIGHTS.mattress.queen;
  total += (counts.mattressKing || 0) * ITEM_WEIGHTS.mattress.king;
  total += (counts.boxspringTwin || 0) * ITEM_WEIGHTS.boxspring.twin;
  total += (counts.boxspringFull || 0) * ITEM_WEIGHTS.boxspring.full;
  total += (counts.boxspringQueen || 0) * ITEM_WEIGHTS.boxspring.queen;
  total += (counts.boxspringKing || 0) * ITEM_WEIGHTS.boxspring.king;
  return total;
}

export function lbsToTons(lbs: number): number {
  return lbs / 2000;
}
