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

export const companies: Company[] = [
  { id: "co1", name: "Pizzaria Bella", owner: "Marco Bellini", email: "pizza@test.com", plan: "Pro", cards: 742, maxCards: 1000, mrr: 347, status: "active", createdAt: "12/03/2024" },
  { id: "co2", name: "Café Estelar", owner: "Beatriz Costa", email: "bea@cafe.com", plan: "Growth", cards: 410, maxCards: 500, mrr: 197, status: "active", createdAt: "02/02/2024" },
  { id: "co3", name: "Sushi Nori", owner: "Daniela Reis", email: "dani@nori.com", plan: "Scale", cards: 2180, maxCards: 3000, mrr: 697, status: "active", createdAt: "19/11/2023" },
  { id: "co4", name: "Vinhos Vértice", owner: "Eduardo Lima", email: "edu@vertice.com", plan: "Pro", cards: 612, maxCards: 1000, mrr: 347, status: "trial", createdAt: "08/04/2024" },
  { id: "co5", name: "FitBox Studio", owner: "Gabriel Souza", email: "gab@fitbox.com", plan: "Starter", cards: 184, maxCards: 200, mrr: 97, status: "active", createdAt: "25/05/2024" },
  { id: "co6", name: "Sorveteria Luma", owner: "Helena Borges", email: "helena@luma.com", plan: "Growth", cards: 470, maxCards: 500, mrr: 197, status: "suspended", createdAt: "17/01/2024" },
];

export const adminPlans = [
  { name: "Starter", cards: 200, price: 97, active: 38 },
  { name: "Growth", cards: 500, price: 197, active: 64 },
  { name: "Pro", cards: 1000, price: 347, active: 92 },
  { name: "Scale", cards: 3000, price: 697, active: 27 },
  { name: "Business", cards: 5000, price: 1097, active: 12 },
  { name: "Enterprise", cards: 10000, price: 1997, active: 4 },
];

export const adminInvoices = [
  { id: "inv_1042", company: "Pizzaria Bella", plan: "Pro", amount: 347, status: "paid" as const, date: "01/05/2026" },
  { id: "inv_1041", company: "Sushi Nori", plan: "Scale", amount: 697, status: "paid" as const, date: "01/05/2026" },
  { id: "inv_1040", company: "Café Estelar", plan: "Growth", amount: 197, status: "paid" as const, date: "01/05/2026" },
  { id: "inv_1039", company: "Vinhos Vértice", plan: "Pro", amount: 347, status: "pending" as const, date: "01/05/2026" },
  { id: "inv_1038", company: "Sorveteria Luma", plan: "Growth", amount: 197, status: "failed" as const, date: "01/05/2026" },
  { id: "inv_1037", company: "FitBox Studio", plan: "Starter", amount: 97, status: "paid" as const, date: "01/05/2026" },
];