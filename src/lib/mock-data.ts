export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  initials: string;
  category: string;
  points: number;
  cashback: number;
  lastVisit: string;
  visits: number;
  totalSpent: number;
  status: "active" | "inactive" | "vip";
  color: "blue" | "orange" | "neon" | "violet";
};

export const customers: Customer[] = [];
export const retentionData: { day: string; value: number }[] = [];
export const categoriesData: { name: string; value: number; color: string }[] = [];
export const campaigns: { id: string; title: string; type: "push" | "whatsapp" | "wallet"; status: string; reach: number; conversion: number; channel: string }[] = [];
export const rewards: { id: string; name: string; cost: number; redeemed: number; image: string }[] = [];
export const categories: { id: string; name: string; customers: number; color: string }[] = [];