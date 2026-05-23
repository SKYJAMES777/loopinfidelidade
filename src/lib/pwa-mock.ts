export type CustomerCard = {
  id: string;
  brand: string;
  emoji: string;
  gradient: string;
  tier: string;
  points: number;
  cashback: number;
  visits: number;
  promo?: string;
};

export const customerCards: CustomerCard[] = [];
export const customerRewards: { id: string; brand: string; name: string; cost: number; emoji: string }[] = [];
export const customerHistory: { id: string; brand: string; action: string; value: string; time: string }[] = [];