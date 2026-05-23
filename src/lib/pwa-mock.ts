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

export const customerCards: CustomerCard[] = [
  { id: "wc1", brand: "Café Estelar", emoji: "☕", gradient: "from-amber-700 via-orange-600 to-red-600", tier: "Gold", points: 1420, cashback: 84.5, visits: 12, promo: "Dobrou pontos hoje" },
  { id: "wc2", brand: "Sushi Nori", emoji: "🍣", gradient: "from-rose-700 via-rose-500 to-orange-500", tier: "Black", points: 3210, cashback: 142.8, visits: 21, promo: "Combo grátis aos 4000 pts" },
  { id: "wc3", brand: "Vinhos Vértice", emoji: "🍷", gradient: "from-purple-900 via-violet-700 to-fuchsia-600", tier: "Silver", points: 580, cashback: 32.0, visits: 5 },
  { id: "wc4", brand: "FitBox Studio", emoji: "💪", gradient: "from-emerald-700 via-teal-500 to-cyan-500", tier: "Member", points: 240, cashback: 0, visits: 3 },
];

export const customerRewards = [
  { id: "rw1", brand: "Café Estelar", name: "Espresso grátis", cost: 100, emoji: "☕" },
  { id: "rw2", brand: "Sushi Nori", name: "Combo Temaki", cost: 600, emoji: "🍣" },
  { id: "rw3", brand: "Vinhos Vértice", name: "Taça cortesia", cost: 400, emoji: "🍷" },
  { id: "rw4", brand: "FitBox Studio", name: "Aula extra", cost: 200, emoji: "🧘" },
];

export const customerHistory = [
  { id: "h1", brand: "Café Estelar", action: "Compra", value: "+ 120 pts", time: "Hoje, 14:20" },
  { id: "h2", brand: "Sushi Nori", action: "Cashback", value: "+ R$ 12,80", time: "Ontem, 20:05" },
  { id: "h3", brand: "Café Estelar", action: "Resgate", value: "− 100 pts", time: "3 dias atrás" },
  { id: "h4", brand: "Vinhos Vértice", action: "Compra", value: "+ 80 pts", time: "5 dias atrás" },
  { id: "h5", brand: "FitBox Studio", action: "Check-in", value: "+ 20 pts", time: "1 sem. atrás" },
];