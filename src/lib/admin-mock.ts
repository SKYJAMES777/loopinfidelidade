export type Company = {
  id: string;
  name: string;
  owner: string;
  email: string;
  plan: "Starter" | "Growth" | "Pro" | "Scale" | "Business" | "Enterprise";
  cards: number;
  maxCards: number;
  mrr: number;
  status: "active" | "trial" | "suspended";
  createdAt: string;
};

export const companies: Company[] = [];

// Plan catalog (structural, no usage data). `active` represents how many merchants
// are subscribed — starts at zero in a fresh environment.
export const adminPlans: { name: string; cards: number; price: number; active: number }[] = [
  { name: "Starter", cards: 200, price: 97, active: 0 },
  { name: "Growth", cards: 500, price: 197, active: 0 },
  { name: "Pro", cards: 1000, price: 347, active: 0 },
  { name: "Scale", cards: 3000, price: 697, active: 0 },
  { name: "Business", cards: 5000, price: 1097, active: 0 },
  { name: "Enterprise", cards: 10000, price: 1997, active: 0 },
];

export const adminInvoices: { id: string; company: string; plan: string; amount: number; status: "paid" | "pending" | "failed"; date: string }[] = [];