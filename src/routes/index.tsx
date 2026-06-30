import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  ArrowRight, Wallet, QrCode, MessageCircle, BellRing, Sparkles,
  BarChart3, MapPin, Users, Check, Smartphone, ShieldCheck, Store, LogIn,
} from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/loopin/Logo";
import { AmbientGlows } from "@/components/loopin/AmbientGlows";
import { WalletCard } from "@/components/loopin/WalletCard";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Loopin — Fidelização inteligente para seu negócio" },
      { name: "description", content: "Wallet digital, QR Codes, pontos, pontos, WhatsApp e CRM em uma única plataforma SaaS premium. Transforme clientes ocasionais em recorrentes." },
    ],
  }),
  component: Landing,
});

const features = [
  { icon: Wallet, title: "Wallet Digital", desc: "Cartão de fidelidade no Apple Wallet e Google Wallet, com saldo e promoções sempre atualizados." },
  { icon: QrCode, title: "QR Codes Inteligentes", desc: "Um QR para a loja captar clientes e outro para cada cliente acumular pontos em segundos." },
  { icon: MessageCircle, title: "WhatsApp CRM", desc: "Campanhas segmentadas e chatbot automatizado integrados ao seu CRM em um só lugar." },
  { icon: BellRing, title: "Push por Geolocalização", desc: "Notifique clientes quando estiverem a 100m, 300m ou 1km do seu estabelecimento." },
  { icon: Sparkles, title: "Pontos Cashback + Pontos Recompensas", desc: "Configure regras flexíveis de pontuação, e prêmios em poucos cliques." },
  { icon: BarChart3, title: "CRM Inteligente", desc: "Frequência, ticket médio, recorrência e categorias favoritas em dashboards limpos." },
];

const plans = [
  { name: "Starter", cards: "200", price: "97", popular: false },
  { name: "Growth", cards: "500", price: "197", popular: false },
  { name: "Pro", cards: "1.000", price: "347", popular: true },
  { name: "Scale", cards: "3.000", price: "697", popular: false },
  { name: "Business", cards: "5.000", price: "1.097", popular: false },
  { name: "Enterprise", cards: "10.000", price: "1.997", popular: false },
];

function Landing() {
  const [loginOpen, setLoginOpen] = useState(false);
  const [role, setRole] = useState<"establishment" | "admin">("establishment");

  return (
    <div className="min-h-screen relative">
      <AmbientGlows />

      {/* Nav */}
      <nav className="sticky top-0 z-50 backdrop-blur-xl bg-space-950/60 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Logo />
          <div className="hidden md:flex items-center gap-8 text-sm text-slate-300">
            <a href="#features" className="hover:text-white transition">Recursos</a>
            <a href="#wallet" className="hover:text-white transition">Wallet</a>
            <a href="#planos" className="hover:text-white transition">Planos</a>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLoginOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition"
            >
              <LogIn className="size-3.5" /> Entrar
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 pt-24 pb-28 grid lg:grid-cols-[1.1fr_1fr] gap-16 items-center">
        <div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/[0.03] text-xs text-slate-300 mb-6">
            <span className="size-1.5 rounded-full bg-accent-neon animate-pulse" />
            Loopin v1 — fidelização inteligente para o varejo
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.05 }}
            className="text-5xl md:text-6xl lg:text-7xl font-bold text-white tracking-tight leading-[1.05]"
          >
            Clientes que <span className="text-gradient-brand">voltam sempre</span>.
            <br className="hidden md:block" /> Em loop.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.15 }}
            className="mt-6 text-lg text-slate-400 max-w-xl leading-relaxed"
          >
            Wallet digital, QR Code, pontos, pontos, WhatsApp e CRM em uma plataforma SaaS premium.
            Aumente frequência, ticket médio e recorrência sem complicação.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.25 }}
            className="mt-10 flex flex-wrap items-center gap-3"
          >
            <button
              type="button"
              onClick={() => setLoginOpen(true)}
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition shadow-glow-blue"
            >
              Entrar no Loopin <ArrowRight className="size-4" />
            </button>
          </motion.div>

          <div className="mt-12 grid grid-cols-3 gap-6 max-w-md">
            {[
              { v: "+38%", l: "Frequência" },
              { v: "+22%", l: "Ticket médio" },
              { v: "68%", l: "Retenção" },
            ].map((s) => (
              <div key={s.l}>
                <div className="text-2xl font-bold text-white">{s.v}</div>
                <div className="text-xs text-slate-500 mt-1">{s.l}</div>
              </div>
            ))}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotate: -4 }}
          animate={{ opacity: 1, scale: 1, rotate: -6 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="relative max-w-sm mx-auto w-full"
        >
          <div className="absolute -inset-10 bg-accent-orange/20 blur-3xl rounded-full -z-10" />
          <WalletCard />
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-24">
        <div className="max-w-2xl mb-16">
          <p className="text-xs uppercase tracking-[0.22em] text-accent-orange font-semibold mb-3">Plataforma completa</p>
          <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
            Tudo o que você precisa para criar hábito de consumo
          </h2>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
                className="p-7 rounded-3xl bg-white/[0.03] border border-white/5 hover:border-white/10 transition-all"
              >
                <div className="size-11 rounded-xl bg-gradient-brand grid place-items-center mb-5 shadow-glow-orange">
                  <Icon className="size-5 text-white" strokeWidth={1.75} />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Wallet showcase */}
      <section id="wallet" className="max-w-7xl mx-auto px-6 py-24 grid lg:grid-cols-2 gap-16 items-center">
        <div className="order-2 lg:order-1 relative max-w-sm mx-auto">
          <div className="absolute -inset-12 bg-accent-blue/15 blur-3xl rounded-full -z-10" />
          <WalletCard cashback="R$ 142,00" name="Café Estelar" holder="Beatriz Costa" points="1.420 pts" tier="Gold" />
        </div>
        <div className="order-1 lg:order-2">
          <p className="text-xs uppercase tracking-[0.22em] text-accent-blue font-semibold mb-3">Wallet Digital</p>
          <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tight mb-6">
            O cartão de fidelidade que mora no celular do seu cliente.
          </h2>
          <p className="text-slate-400 leading-relaxed mb-8">
            Cliente escaneia o QR da loja, se cadastra em segundos e recebe um cartão Wallet automaticamente.
            Saldo, pontos, promoções e push notifications sincronizam em tempo real.
          </p>
          <ul className="space-y-3">
            {[
              "Compatível com Apple Wallet e Google Wallet",
              "Atualização automática de saldo e promoções",
              "QR Code único por cliente para validar resgates",
              "Notificações por geolocalização (50m, 100m, 300m, 1km)",
              "Arquitetura preparada para NFC futuro",
            ].map((t) => (
              <li key={t} className="flex items-start gap-3 text-sm text-slate-300">
                <div className="size-5 rounded-full bg-accent-neon/15 grid place-items-center mt-0.5 shrink-0">
                  <Check className="size-3 text-accent-neon" strokeWidth={3} />
                </div>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Stack metrics strip */}
      <section className="max-w-7xl mx-auto px-6 py-12">
        <div className="rounded-3xl border border-white/5 bg-white/[0.02] p-8 md:p-12 grid md:grid-cols-4 gap-8">
          {[
            { icon: Smartphone, v: "Apple + Google", l: "Wallet compatível" },
            { icon: MapPin, v: "Geo-fenced", l: "Push por proximidade" },
            { icon: Users, v: "CRM 360°", l: "Histórico, freq., LTV" },
            { icon: MessageCircle, v: "WhatsApp", l: "Cloud + Evolution API" },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.l} className="flex items-center gap-4">
                <div className="size-12 rounded-2xl bg-white/5 grid place-items-center border border-white/5">
                  <Icon className="size-5 text-accent-blue" strokeWidth={1.75} />
                </div>
                <div>
                  <div className="text-white font-semibold">{s.v}</div>
                  <div className="text-xs text-slate-500">{s.l}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pricing */}
      <section id="planos" className="max-w-7xl mx-auto px-6 py-24">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-xs uppercase tracking-[0.22em] text-accent-neon font-semibold mb-3">Planos</p>
          <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
            Escolha pelo número de cartões ativos
          </h2>
          <p className="text-slate-400 mt-4">Sem fidelidade. Mude de plano quando quiser.</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {plans.map((p) => (
            <div
              key={p.name}
              className={
                "relative p-7 rounded-3xl border transition-all " +
                (p.popular
                  ? "bg-gradient-to-br from-accent-orange/10 to-accent-blue/5 border-accent-orange/30 shadow-glow-orange"
                  : "bg-white/[0.03] border-white/5 hover:border-white/10")
              }
            >
              {p.popular && (
                <span className="absolute -top-3 right-6 text-[10px] font-bold uppercase tracking-widest bg-accent-orange text-space-950 px-3 py-1 rounded-full">
                  Mais escolhido
                </span>
              )}
              <h3 className="text-white text-lg font-semibold">{p.name}</h3>
              <p className="text-sm text-slate-400 mt-1">{p.cards} cartões ativos</p>
              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-4xl font-bold text-white">R${p.price}</span>
                <span className="text-sm text-slate-500">/mês</span>
              </div>
              <Link
                to="/app/login"
                search={{ plan: p.name }}
                className={
                  "mt-6 w-full inline-flex justify-center items-center gap-2 py-3 rounded-full text-sm font-semibold transition " +
                  (p.popular
                    ? "bg-white text-space-950 hover:bg-slate-200"
                    : "border border-white/10 text-white hover:bg-white/5")
                }
              >
                Começar agora <ArrowRight className="size-3.5" />
              </Link>
              <ul className="mt-6 space-y-2.5 text-sm text-slate-300">
                {[
                  "Wallet digital ilimitada",
                  "Campanhas push e WhatsApp",
                  "CRM completo",
                  "Suporte premium",
                ].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <Check className="size-3.5 text-accent-neon" strokeWidth={3} /> {t}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-5xl mx-auto px-6 py-24">
        <div className="relative rounded-[40px] overflow-hidden border border-white/10 p-12 md:p-16 text-center">
          <div className="absolute inset-0 bg-gradient-to-br from-accent-blue/20 via-accent-orange/10 to-accent-neon/10" />
          <div className="absolute inset-0 backdrop-blur-3xl" />
          <div className="relative">
            <h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight">
              Pronto para colocar seus clientes em loop?
            </h2>
            <p className="text-slate-300 mt-4 max-w-xl mx-auto">
              Crie sua conta e tenha o primeiro estabelecimento no ar em menos de 5 minutos.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setLoginOpen(true)}
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition"
              >
                Entrar no Loopin <ArrowRight className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/5 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-wrap items-center justify-between gap-4">
          <Logo />
          <p className="text-xs text-slate-500">© {new Date().getFullYear()} Loopin. Fidelização inteligente.</p>
        </div>
      </footer>

      <Dialog open={loginOpen} onOpenChange={setLoginOpen}>
        <DialogContent className="border-white/10 bg-space-950 text-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white">Entrar no Loopin</DialogTitle>
            <DialogDescription className="text-slate-400">
              Selecione o tipo de acesso. Clientes finais não precisam de login.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-white/[0.04] border border-white/10">
            <button
              type="button"
              onClick={() => setRole("establishment")}
              className={`flex items-center justify-center gap-2 py-2 rounded-full text-sm font-medium transition ${
                role === "establishment"
                  ? "bg-white text-space-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Store className="size-4" /> Estabelecimento
            </button>
            <button
              type="button"
              onClick={() => setRole("admin")}
              className={`flex items-center justify-center gap-2 py-2 rounded-full text-sm font-medium transition ${
                role === "admin"
                  ? "bg-white text-space-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <ShieldCheck className="size-4" /> Administrador
            </button>
          </div>

          {role === "establishment" ? (
            <div className="space-y-3 pt-2">
              <p className="text-sm text-slate-300">
                Acesse o painel do seu estabelecimento para gerenciar CRM, campanhas, Wallet e pontos.
              </p>
              <Link
                to="/app/login"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-accent-blue text-white text-sm font-semibold hover:bg-accent-blue/90 transition"
              >
                Continuar como Estabelecimento <ArrowRight className="size-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3 pt-2">
              <p className="text-sm text-slate-300">
                Acesso restrito ao time Loopin: estabelecimentos, planos e cobranças.
              </p>
              <Link
                to="/admin/login"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-accent-orange text-white text-sm font-semibold hover:bg-accent-orange/90 transition"
              >
                Continuar como Administrador <ArrowRight className="size-4" />
              </Link>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
