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

export const customers: Customer[] = [
  { id: "c1", name: "Alex Marcondes", email: "alex@example.com", phone: "+55 11 99999-0011", initials: "AM", category: "Italian Food", points: 1240, cashback: 84.5, lastVisit: "Hoje, 14:20", visits: 12, totalSpent: 1820, status: "vip", color: "blue" },
  { id: "c2", name: "Beatriz Costa", email: "bea.costa@email.com", phone: "+55 11 98888-0022", initials: "BC", category: "Vinhos", points: 980, cashback: 56.2, lastVisit: "Ontem, 19:45", visits: 9, totalSpent: 1450, status: "active", color: "orange" },
  { id: "c3", name: "Carlos Henrique", email: "ch@email.com", phone: "+55 11 97777-0033", initials: "CH", category: "Café", points: 420, cashback: 18.3, lastVisit: "2 dias atrás", visits: 5, totalSpent: 620, status: "active", color: "neon" },
  { id: "c4", name: "Daniela Reis", email: "dani@email.com", phone: "+55 11 96666-0044", initials: "DR", category: "Sushi", points: 2100, cashback: 142.8, lastVisit: "Hoje, 12:05", visits: 21, totalSpent: 3240, status: "vip", color: "violet" },
  { id: "c5", name: "Eduardo Lima", email: "edu@email.com", phone: "+55 11 95555-0055", initials: "EL", category: "Pizza", points: 320, cashback: 12.0, lastVisit: "5 dias atrás", visits: 3, totalSpent: 480, status: "inactive", color: "blue" },
  { id: "c6", name: "Fernanda Tavares", email: "fe.tav@email.com", phone: "+55 11 94444-0066", initials: "FT", category: "Sobremesas", points: 1560, cashback: 92.1, lastVisit: "Hoje, 09:32", visits: 14, totalSpent: 1980, status: "vip", color: "orange" },
  { id: "c7", name: "Gabriel Souza", email: "gab@email.com", phone: "+55 11 93333-0077", initials: "GS", category: "Fitness", points: 760, cashback: 38.4, lastVisit: "3 dias atrás", visits: 7, totalSpent: 920, status: "active", color: "neon" },
  { id: "c8", name: "Helena Borges", email: "helena@email.com", phone: "+55 11 92222-0088", initials: "HB", category: "Café", points: 1130, cashback: 64.2, lastVisit: "Ontem, 16:10", visits: 11, totalSpent: 1380, status: "active", color: "blue" },
];

export const retentionData = [
  { day: "Seg", value: 40 },
  { day: "Ter", value: 65 },
  { day: "Qua", value: 50 },
  { day: "Qui", value: 85 },
  { day: "Sex", value: 60 },
  { day: "Sáb", value: 95 },
  { day: "Dom", value: 72 },
];

export const categoriesData = [
  { name: "Alimentação", value: 42, color: "#3b82f6" },
  { name: "Bebidas", value: 28, color: "#22c55e" },
  { name: "Sobremesas", value: 15, color: "#f97316" },
  { name: "Outros", value: 15, color: "#8b5cf6" },
];

export const campaigns = [
  { id: "k1", title: "Volte e ganhe 15% off", type: "push" as const, status: "Ativa", reach: 1240, conversion: 8.4, channel: "Push + Wallet" },
  { id: "k2", title: "Happy Hour de Sushi 🍣", type: "whatsapp" as const, status: "Ativa", reach: 480, conversion: 22.1, channel: "WhatsApp" },
  { id: "k3", title: "Dobre pontos no café", type: "wallet" as const, status: "Agendada", reach: 980, conversion: 0, channel: "Wallet" },
  { id: "k4", title: "Sentimos sua falta ☕", type: "push" as const, status: "Pausada", reach: 320, conversion: 4.2, channel: "Push" },
];

export const rewards = [
  { id: "r1", name: "Café espresso grátis", cost: 100, redeemed: 84, image: "☕" },
  { id: "r2", name: "Sobremesa cortesia", cost: 250, redeemed: 42, image: "🍰" },
  { id: "r3", name: "Pizza individual", cost: 600, redeemed: 18, image: "🍕" },
  { id: "r4", name: "Garrafa de vinho", cost: 1500, redeemed: 6, image: "🍷" },
];

export const categories = [
  { id: "cat1", name: "Pizza", customers: 184, color: "#f97316" },
  { id: "cat2", name: "Sushi", customers: 92, color: "#3b82f6" },
  { id: "cat3", name: "Café", customers: 312, color: "#22c55e" },
  { id: "cat4", name: "Fitness", customers: 64, color: "#8b5cf6" },
  { id: "cat5", name: "Sobremesas", customers: 148, color: "#ec4899" },
  { id: "cat6", name: "Vinhos", customers: 76, color: "#a855f7" },
];