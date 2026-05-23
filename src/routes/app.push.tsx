import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import { KpiCard } from "@/components/loopin/KpiCard";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  BellRing, MapPin, Plus, Send, Image as ImageIcon, Clock, Shield,
  Zap, Users, TrendingUp, CheckCircle2, Eye, Target, Sparkles,
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip,
  BarChart, Bar,
} from "recharts";
import { toast } from "sonner";

export const Route = createFileRoute("/app/push")({
  head: () => ({ meta: [{ title: "Central de Push — Loopin" }] }),
  component: PushPage,
});

const radii = [50, 100, 300, 1000] as const;

const audiences = [
  { id: "all", label: "Todos clientes", count: 1240 },
  { id: "vip", label: "Clientes VIP", count: 84 },
  { id: "cat", label: "Categoria favorita", count: 312 },
  { id: "freq", label: "Alta frequência", count: 196 },
  { id: "ticket", label: "Ticket médio alto", count: 142 },
  { id: "inactive", label: "Inativos 30+ dias", count: 268 },
  { id: "geo", label: "Proximidade geográfica", count: 58 },
];

const autoCampaigns = [
  { id: "a1", name: "Boas-vindas no raio", trigger: "Entrou em 300m", audience: "Novos clientes", sent: 482, ctr: 18.4, status: "active" },
  { id: "a2", name: "Saudade do espresso ☕", trigger: "Inativo 14 dias + 1km", audience: "Categoria Café", sent: 218, ctr: 12.1, status: "active" },
  { id: "a3", name: "Happy hour VIP", trigger: "VIP + horário 17h-19h", audience: "VIPs", sent: 96, ctr: 27.8, status: "paused" },
];

const manualHistory = [
  { id: "m1", title: "🍕 Pizza em dobro hoje", sent: 1240, delivered: 1198, opened: 412, conv: 84, date: "Hoje, 11:20" },
  { id: "m2", title: "Volte e ganhe 15% off", sent: 268, delivered: 261, opened: 92, conv: 21, date: "Ontem, 18:00" },
  { id: "m3", title: "Lançamento sobremesa", sent: 980, delivered: 942, opened: 318, conv: 56, date: "3 dias atrás" },
  { id: "m4", title: "Cashback dobrado", sent: 420, delivered: 410, opened: 165, conv: 38, date: "5 dias atrás" },
];

const sentSeries = [
  { d: "Seg", sent: 420, opened: 168 },
  { d: "Ter", sent: 380, opened: 152 },
  { d: "Qua", sent: 510, opened: 224 },
  { d: "Qui", sent: 620, opened: 282 },
  { d: "Sex", sent: 740, opened: 348 },
  { d: "Sáb", sent: 890, opened: 412 },
  { d: "Dom", sent: 560, opened: 218 },
];

const conversionByType = [
  { name: "Proximidade", value: 18.4 },
  { name: "VIP", value: 22.1 },
  { name: "Inativos", value: 9.6 },
  { name: "Manual", value: 14.2 },
];

function PushPage() {
  const [autoEnabled, setAutoEnabled] = useState(true);
  const [radius, setRadius] = useState<number>(300);
  const [audience, setAudience] = useState<string>("all");
  const [message, setMessage] = useState("☕ Saudade do nosso espresso?");
  const [title, setTitle] = useState("Meu Estabelecimento");

  return (
    <>
      <TopBar title="Central de Push" subtitle="Notificações inteligentes via FCM, APNs, Apple Wallet e Google Wallet." />
      <div className="p-6 md:p-10 space-y-8">
        <PageHeader
          title="Push Notifications"
          description="Campanhas automáticas por proximidade, envios manuais segmentados e analytics em tempo real."
          action={
            <div className="flex items-center gap-3">
              <div className={"flex items-center gap-3 px-4 py-2.5 rounded-full border transition " + (autoEnabled ? "bg-accent-neon/10 border-accent-neon/30" : "bg-white/[0.04] border-white/10")}>
                <Zap className={"size-4 " + (autoEnabled ? "text-accent-neon" : "text-slate-500")} />
                <span className={"text-xs font-semibold uppercase tracking-widest " + (autoEnabled ? "text-accent-neon" : "text-slate-400")}>
                  Push automático {autoEnabled ? "ON" : "OFF"}
                </span>
                <Switch checked={autoEnabled} onCheckedChange={(v) => { setAutoEnabled(v); toast.success(`Push automático ${v ? "ativado" : "desativado"}`); }} />
              </div>
            </div>
          }
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard label="Enviadas (7d)" value="4.120" delta="+24%" deltaTone="neon" icon={Send} hint="vs semana anterior" />
          <KpiCard label="Taxa de entrega" value="96.4%" delta="+1.2%" deltaTone="blue" icon={CheckCircle2} hint="FCM + APNs" delay={0.05} />
          <KpiCard label="Taxa de abertura" value="42.8%" delta="+6.4%" deltaTone="orange" icon={Eye} hint="média do setor 18%" delay={0.1} />
          <KpiCard label="Conversão" value="14.2%" delta="+3.1%" deltaTone="neon" icon={Target} hint="retorno em 48h" delay={0.15} />
        </div>

        <Tabs defaultValue="auto" className="space-y-6">
          <TabsList className="bg-white/[0.04] border border-white/5 p-1 h-auto rounded-full">
            {[
              { v: "auto", l: "Automáticas" },
              { v: "manual", l: "Manuais" },
              { v: "history", l: "Histórico" },
              { v: "analytics", l: "Analytics" },
              { v: "settings", l: "Configurações" },
            ].map((t) => (
              <TabsTrigger key={t.v} value={t.v}
                className="rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-wider text-slate-400 data-[state=active]:bg-white data-[state=active]:text-space-950">
                {t.l}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* AUTOMÁTICAS */}
          <TabsContent value="auto" className="space-y-6">
            <div className="grid lg:grid-cols-[1.1fr_1fr] gap-6">
              <div className="p-7 rounded-3xl bg-white/[0.03] border border-white/5">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h3 className="text-white font-semibold">Raio de geolocalização</h3>
                    <p className="text-xs text-slate-500 mt-1">Envio automático quando o cliente entra no raio</p>
                  </div>
                  <span className="text-[10px] uppercase tracking-widest text-accent-neon font-bold">Live</span>
                </div>
                <div className="relative aspect-square max-w-md mx-auto">
                  <div className="absolute inset-0 rounded-full border border-white/10 animate-pulse" />
                  <div className="absolute inset-8 rounded-full border border-accent-blue/20" />
                  <div className="absolute inset-20 rounded-full border border-accent-orange/30" />
                  <div className="absolute inset-32 rounded-full border border-accent-neon/40" />
                  <div className="absolute inset-0 grid place-items-center">
                    <div className="size-14 rounded-full bg-gradient-brand grid place-items-center shadow-glow-orange">
                      <MapPin className="size-6 text-white" />
                    </div>
                  </div>
                  <div className="absolute top-[18%] left-[28%] size-2 rounded-full bg-accent-neon shadow-glow-blue" />
                  <div className="absolute bottom-[24%] right-[20%] size-2 rounded-full bg-accent-blue shadow-glow-blue" />
                  <div className="absolute top-[40%] right-[10%] size-2 rounded-full bg-accent-orange" />
                </div>
                <div className="grid grid-cols-4 gap-2 mt-6">
                  {radii.map((r) => (
                    <button key={r} onClick={() => setRadius(r)}
                      className={"py-2.5 rounded-xl text-sm font-medium transition " + (r === radius ? "bg-white text-space-950" : "bg-white/5 text-slate-300 hover:bg-white/10")}>
                      {r >= 1000 ? "1km" : `${r}m`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-7 rounded-3xl bg-white/[0.03] border border-white/5 space-y-4">
                <h3 className="text-white font-semibold">Campanhas automáticas</h3>
                <div className="space-y-3">
                  {autoCampaigns.map((c) => (
                    <div key={c.id} className="p-4 rounded-2xl glass hover:bg-white/[0.06] transition">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-white truncate">{c.name}</span>
                            <span className={"text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider font-bold " + (c.status === "active" ? "bg-accent-neon/15 text-accent-neon" : "bg-white/10 text-slate-400")}>
                              {c.status === "active" ? "Ativa" : "Pausada"}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1">Trigger: {c.trigger}</p>
                          <p className="text-[11px] text-slate-500">Público: {c.audience}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-sm font-bold text-white">{c.sent}</div>
                          <div className="text-[10px] text-accent-neon font-semibold">{c.ctr}% CTR</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <button className="w-full py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-slate-200 hover:bg-white/10 transition flex items-center justify-center gap-2">
                  <Plus className="size-4" /> Nova campanha automática
                </button>
              </div>
            </div>
          </TabsContent>

          {/* MANUAIS */}
          <TabsContent value="manual" className="space-y-6">
            <div className="grid lg:grid-cols-[1.2fr_1fr] gap-6">
              <div className="p-7 rounded-3xl bg-white/[0.03] border border-white/5 space-y-5">
                <h3 className="text-white font-semibold flex items-center gap-2">
                  <Sparkles className="size-4 text-accent-orange" /> Nova push manual
                </h3>

                <div className="space-y-2">
                  <Label className="text-xs uppercase tracking-widest text-slate-400">Título</Label>
                  <Input value={title} onChange={(e) => setTitle(e.target.value)}
                    className="bg-white/[0.04] border-white/10 text-white" />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs uppercase tracking-widest text-slate-400">Mensagem</Label>
                  <Textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3}
                    className="bg-white/[0.04] border-white/10 text-white resize-none" />
                  <p className="text-[10px] text-slate-500">{message.length}/180 caracteres</p>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs uppercase tracking-widest text-slate-400">Banner / imagem</Label>
                  <button className="w-full border border-dashed border-white/15 rounded-2xl p-6 hover:bg-white/[0.03] transition flex flex-col items-center gap-2 text-slate-400">
                    <ImageIcon className="size-5" />
                    <span className="text-xs">Clique para enviar uma imagem (opcional)</span>
                  </button>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs uppercase tracking-widest text-slate-400">Segmentação</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {audiences.map((a) => (
                      <button key={a.id} onClick={() => setAudience(a.id)}
                        className={"p-3 rounded-xl text-left transition border " + (audience === a.id ? "bg-accent-blue/15 border-accent-blue/40 text-white" : "bg-white/[0.03] border-white/5 text-slate-300 hover:bg-white/[0.06]")}>
                        <div className="text-xs font-semibold">{a.label}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5">{a.count} clientes</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button onClick={() => toast.success("Push enviada para " + (audiences.find((a) => a.id === audience)?.count ?? 0) + " clientes")}
                    className="flex-1 py-3 rounded-full bg-white text-space-950 text-sm font-semibold hover:bg-slate-200 transition flex items-center justify-center gap-2 active:scale-[0.98]">
                    <Send className="size-4" /> Enviar agora
                  </button>
                  <button onClick={() => toast.success("Envio programado")}
                    className="px-5 py-3 rounded-full bg-white/[0.04] border border-white/10 text-sm font-semibold text-slate-200 hover:bg-white/10 transition flex items-center gap-2">
                    <Clock className="size-4" /> Programar
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <div className="p-7 rounded-3xl bg-white/[0.03] border border-white/5">
                  <h3 className="text-white font-semibold mb-4">Preview no dispositivo</h3>
                  <div className="p-5 rounded-2xl glass">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="size-10 rounded-xl bg-gradient-brand grid place-items-center">
                        <BellRing className="size-4 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-semibold text-white">{title || "Seu estabelecimento"}</div>
                        <div className="text-[10px] text-slate-500 uppercase tracking-widest">agora</div>
                      </div>
                    </div>
                    <p className="text-sm text-white font-medium">{message || "Sua mensagem aparece aqui"}</p>
                    <p className="text-xs text-slate-400 mt-1">Toque para abrir e usar o benefício.</p>
                  </div>
                </div>

                <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/5 space-y-3">
                  <div className="flex items-center gap-2 text-accent-orange">
                    <Shield className="size-4" />
                    <span className="text-xs font-semibold uppercase tracking-widest">Anti-spam ativo</span>
                  </div>
                  <div className="text-xs text-slate-400 space-y-1.5">
                    <div className="flex justify-between"><span>Limite diário</span><span className="text-white font-medium">2 por cliente</span></div>
                    <div className="flex justify-between"><span>Limite semanal</span><span className="text-white font-medium">5 por cliente</span></div>
                    <div className="flex justify-between"><span>Intervalo mínimo</span><span className="text-white font-medium">4h</span></div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* HISTÓRICO */}
          <TabsContent value="history">
            <div className="rounded-3xl bg-white/[0.03] border border-white/5 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="border-white/5 hover:bg-transparent">
                    <TableHead className="text-[10px] uppercase tracking-widest text-slate-500 pl-6">Campanha</TableHead>
                    <TableHead className="text-[10px] uppercase tracking-widest text-slate-500">Enviadas</TableHead>
                    <TableHead className="text-[10px] uppercase tracking-widest text-slate-500">Entregues</TableHead>
                    <TableHead className="text-[10px] uppercase tracking-widest text-slate-500">Abertas</TableHead>
                    <TableHead className="text-[10px] uppercase tracking-widest text-slate-500">Conversões</TableHead>
                    <TableHead className="text-[10px] uppercase tracking-widest text-slate-500 pr-6">Data</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {manualHistory.map((h) => (
                    <TableRow key={h.id} className="border-white/5 hover:bg-white/[0.02]">
                      <TableCell className="pl-6 py-4 text-white font-medium">{h.title}</TableCell>
                      <TableCell className="text-slate-300">{h.sent.toLocaleString()}</TableCell>
                      <TableCell className="text-slate-300">{h.delivered.toLocaleString()}</TableCell>
                      <TableCell className="text-accent-orange font-semibold">{h.opened.toLocaleString()}</TableCell>
                      <TableCell className="text-accent-neon font-semibold">{h.conv}</TableCell>
                      <TableCell className="pr-6 text-slate-500 text-xs">{h.date}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          {/* ANALYTICS */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <KpiCard label="Push enviados" value="12.480" delta="+18%" icon={Send} />
              <KpiCard label="Clientes impactados" value="3.214" delta="+9%" deltaTone="blue" icon={Users} delay={0.05} />
              <KpiCard label="Retorno ao local" value="842" delta="+22%" deltaTone="orange" icon={MapPin} delay={0.1} />
              <KpiCard label="Receita atribuída" value="R$ 28.4k" delta="+31%" deltaTone="neon" icon={TrendingUp} delay={0.15} />
            </div>

            <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6">
              <div className="p-7 rounded-3xl bg-white/[0.03] border border-white/5">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-white font-semibold">Envios vs aberturas (7 dias)</h3>
                  <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-slate-500">
                    <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-accent-blue" /> Enviadas</span>
                    <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-accent-orange" /> Abertas</span>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={sentSeries}>
                    <defs>
                      <linearGradient id="g1" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.5} />
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="g2" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="#f97316" stopOpacity={0.5} />
                        <stop offset="100%" stopColor="#f97316" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
                    <XAxis dataKey="d" stroke="#64748b" fontSize={11} axisLine={false} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={11} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: "#0b1120", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12 }} />
                    <Area dataKey="sent" stroke="#3b82f6" fill="url(#g1)" strokeWidth={2} />
                    <Area dataKey="opened" stroke="#f97316" fill="url(#g2)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="p-7 rounded-3xl bg-white/[0.03] border border-white/5">
                <h3 className="text-white font-semibold mb-5">Conversão por tipo</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={conversionByType}>
                    <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={11} axisLine={false} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={11} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: "#0b1120", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12 }} />
                    <Bar dataKey="value" fill="#22c55e" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </TabsContent>

          {/* CONFIGURAÇÕES */}
          <TabsContent value="settings" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="p-7 rounded-3xl bg-white/[0.03] border border-white/5 space-y-5">
                <h3 className="text-white font-semibold flex items-center gap-2">
                  <Shield className="size-4 text-accent-orange" /> Anti-spam
                </h3>
                {[
                  { l: "Limite diário por cliente", v: "2 notificações" },
                  { l: "Limite semanal por cliente", v: "5 notificações" },
                  { l: "Intervalo mínimo entre pushes", v: "4 horas" },
                  { l: "Janela de envio", v: "08h às 21h" },
                ].map((row) => (
                  <div key={row.l} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5">
                    <span className="text-sm text-slate-300">{row.l}</span>
                    <span className="text-sm text-white font-medium">{row.v}</span>
                  </div>
                ))}
              </div>

              <div className="p-7 rounded-3xl bg-white/[0.03] border border-white/5 space-y-4">
                <h3 className="text-white font-semibold">Integrações</h3>
                {[
                  { l: "Firebase Cloud Messaging (FCM)", ok: true },
                  { l: "Apple Push Notification Service (APNs)", ok: true },
                  { l: "Apple Wallet PassKit", ok: true },
                  { l: "Google Wallet API", ok: true },
                ].map((it) => (
                  <div key={it.l} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5">
                    <span className="text-sm text-slate-300">{it.l}</span>
                    <span className="flex items-center gap-2 text-xs font-semibold text-accent-neon">
                      <span className="size-1.5 rounded-full bg-accent-neon animate-pulse" /> Conectado
                    </span>
                  </div>
                ))}

                <div className="p-4 rounded-2xl bg-accent-blue/10 border border-accent-blue/20 mt-4">
                  <p className="text-xs text-slate-300">
                    Push automático global está <span className="font-bold text-white">{autoEnabled ? "ATIVO" : "DESATIVADO"}</span>.
                    Você pode ativar/desativar por campanha individualmente na aba <strong className="text-white">Automáticas</strong>.
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
