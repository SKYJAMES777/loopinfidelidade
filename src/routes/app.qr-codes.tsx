import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { QrCode, Download, Share2, Smartphone, UserPlus, X, Sparkles, Link as LinkIcon, FileText, Copy, Gift, History, Plus, CreditCard, Barcode, Nfc } from "lucide-react";
import QRCode from "qrcode";
import jsPDF from "jspdf";
import { toast } from "sonner";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import { QrScannerModal } from "@/components/loopin/QrScannerModal";
import { getOrCreateStoreQr, type StoreQrSnapshot } from "@/lib/qr.functions";
import {
  enrollCustomerByOwner,
  addPointsByCustomerCode,
  resolveCustomerByCode,
  redeemRewardByOwner,
  listHistoryByCard,
  listRewardsByCard,
  type OwnerEnrollResult,
  type AddPointsResult,
  type CustomerDetails,
  type CardHistoryRow,
  type CardRewardRow,
} from "@/lib/enrollment.functions";
import { validateVoucher, consumeVoucher, type VoucherCheck } from "@/lib/vouchers.functions";

export const Route = createFileRoute("/app/qr-codes")({
  ssr: false,
  head: () => ({ meta: [{ title: "QR Codes — Loopin" }] }),
  component: QrPage,
});

function QrPage() {
  const fetchQr = useServerFn(getOrCreateStoreQr);
  const enroll = useServerFn(enrollCustomerByOwner);
  const qc = useQueryClient();
  const addPoints = useServerFn(addPointsByCustomerCode);
  const resolveCustomer = useServerFn(resolveCustomerByCode);
  const redeem = useServerFn(redeemRewardByOwner);
  const fetchHistory = useServerFn(listHistoryByCard);
  const fetchRewards = useServerFn(listRewardsByCard);
  const checkVoucher = useServerFn(validateVoucher);
  const useVoucher = useServerFn(consumeVoucher);
  const [data, setData] = useState<StoreQrSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [scannedCode, setScannedCode] = useState<string | null>(null);
  const [voucherCheck, setVoucherCheck] = useState<{ check: VoucherCheck; token: string } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchQr()
      .then(setData)
      .catch((e) => {
        console.error(e);
        const msg = e instanceof Error ? e.message : "Falha ao carregar QR da loja.";
        setErrorMsg(msg);
        toast.error(msg);
      })
      .finally(() => setLoading(false));
  }, [fetchQr]);

  useEffect(() => {
    if (data && canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, data.enrollUrl, { width: 320, margin: 1, color: { dark: "#020617", light: "#ffffff" } })
        .catch((e) => console.error("qr render", e));
    }
  }, [data]);

  const download = () => {
    if (!canvasRef.current || !data) return;
    const url = canvasRef.current.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `loopin-${data.code}.png`;
    a.click();
  };

  const downloadPdf = async () => {
    if (!data) return;
    try {
      const dataUrl = await QRCode.toDataURL(data.enrollUrl, { width: 600, margin: 1 });
      const pdf = new jsPDF({ unit: "pt", format: "a4" });
      const pageW = pdf.internal.pageSize.getWidth();
      pdf.setFontSize(20);
      pdf.text(data.establishmentName || "Programa de Fidelidade", pageW / 2, 80, { align: "center" });
      pdf.setFontSize(12);
      pdf.text("Escaneie o QR Code para participar", pageW / 2, 110, { align: "center" });
      const size = 320;
      pdf.addImage(dataUrl, "PNG", (pageW - size) / 2, 160, size, size);
      pdf.setFontSize(10);
      pdf.text(data.enrollUrl, pageW / 2, 520, { align: "center" });
      pdf.save(`loopin-${data.code}.pdf`);
    } catch (e) { console.error(e); toast.error("Falha ao gerar PDF."); }
  };

  const copyLink = async () => {
    if (!data) return;
    try { await navigator.clipboard.writeText(data.enrollUrl); toast.success("Link copiado!"); }
    catch { toast.error("Não foi possível copiar."); }
  };

  const share = async () => {
    if (!data) return;
    try {
      if (navigator.share) await navigator.share({ title: "Cartão Loopin", url: data.enrollUrl });
      else { await navigator.clipboard.writeText(data.enrollUrl); toast.success("Link copiado!"); }
    } catch (e) { console.error(e); }
  };

  const onScanned = (text: string) => {
    setScannerOpen(false);
    try {
      const t = text.trim();
      // 1. Novo padrão LOOPIN:V:<uuid> → voucher
      if (/^LOOPIN:V:/i.test(t)) {
        checkVoucher({ data: { token: t } })
          .then((check) => setVoucherCheck({ check, token: t }))
          .catch((e) => toast.error(e instanceof Error ? e.message : "Falha"));
        return;
      }
      // 2. Novo padrão LOOPIN:C:<uuid> → cartão do cliente (transferir pontos)
      if (/^LOOPIN:C:/i.test(t)) {
        const m = t.match(/([0-9a-f-]{36})/i);
        if (m) { setScannedCode("LOOPIN:C:" + m[1]); return; }
      }
      // 3. Legado: customer code c-...
      const customerMatch = t.match(/(c-[a-z0-9-]+)/i);
      if (customerMatch) { setScannedCode(customerMatch[1]); return; }
      // 4. URL /card/<uuid> → abrir landing
      const cardMatch = t.match(/\/card\/([0-9a-f-]{36})/i);
      if (cardMatch) { navigate({ to: "/card/$id", params: { id: cardMatch[1] } }); return; }
      if (/^[0-9a-f-]{36}$/i.test(t)) { navigate({ to: "/card/$id", params: { id: t } }); return; }
      toast.error("QR Code não reconhecido.", {
        description: "Peça ao cliente para exibir o cartão Loopin ou um voucher válido e tente novamente.",
      });
    } catch (e) { console.error(e); }
  };

  return (
    <>
      <TopBar title="QR Codes" subtitle="Captação de clientes e validação de consumo." />
      <div className="p-4 sm:p-6 lg:p-10 space-y-10">
        <PageHeader
          title="Gerencie seus QR Codes"
          description="Um QR único para captar novos clientes na sua loja e leitor de câmera para validar cartões."
          action={
            <button onClick={() => setEnrollOpen(true)} className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition">
              <UserPlus className="size-4" /> Cadastrar cliente
            </button>
          }
        />

        <div className="grid md:grid-cols-2 gap-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-white/[0.03] border border-white/5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="size-10 rounded-xl bg-accent-blue/15 grid place-items-center">
                  <QrCode className="size-5 text-accent-blue" />
                </div>
                <div>
                  <h3 className="text-white font-semibold">QR da loja</h3>
                  <p className="text-xs text-slate-400">Cadastra cliente + gera Wallet automaticamente</p>
                </div>
              </div>
              <div className="aspect-square w-full max-w-[280px] sm:max-w-xs mx-auto bg-white rounded-3xl p-6 flex items-center justify-center shadow-lg overflow-hidden">
                {loading ? (
                  <p className="text-xs text-slate-500">Gerando QR…</p>
                ) : data ? (
                  <canvas ref={canvasRef} className="max-w-full max-h-full object-contain block" style={{ width: "100%", height: "100%" }} />
                ) : (
                  <p className="text-xs text-red-500 text-center px-3">{errorMsg ?? "Falha ao carregar"}</p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-6">
              <button onClick={download} disabled={!data} className="flex items-center justify-center gap-1.5 py-3 rounded-xl bg-white text-space-950 text-xs sm:text-sm font-semibold hover:bg-slate-200 transition disabled:opacity-50">
                <Download className="size-4" /> PNG
              </button>
              <button onClick={downloadPdf} disabled={!data} className="flex items-center justify-center gap-1.5 py-3 rounded-xl bg-white/5 border border-white/10 text-xs sm:text-sm text-white hover:bg-white/10 transition disabled:opacity-50">
                <FileText className="size-4" /> PDF
              </button>
              <button onClick={share} disabled={!data} className="flex items-center justify-center gap-1.5 py-3 rounded-xl bg-accent-blue text-white text-xs sm:text-sm font-semibold hover:bg-accent-blue/95 transition disabled:opacity-50">
                <Share2 className="size-4" /> Compartilhar
              </button>
            </div>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-white/[0.03] border border-white/5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="size-10 rounded-xl bg-accent-orange/15 grid place-items-center">
                  <Smartphone className="size-5 text-accent-orange" />
                </div>
                <div>
                  <h3 className="text-white font-semibold">Leitor de cartão</h3>
                  <p className="text-xs text-slate-400">Escaneie o QR do cliente para abrir o cartão</p>
                </div>
              </div>
              <div className="rounded-3xl border border-dashed border-white/10 p-6 sm:p-8 text-center min-h-[280px] sm:min-h-[320px] flex items-center justify-center">
                <div>
                  <p className="text-slate-300 text-sm mb-2">Modo leitor</p>
                  <p className="text-xs text-slate-500 mb-6 max-w-[240px] mx-auto">Abra a câmera para ler o QR Code do cartão Wallet do cliente.</p>
                  <button onClick={() => setScannerOpen(true)} className="inline-flex items-center gap-2 px-5 py-3 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition">
                    <QrCode className="size-4" /> Abrir leitor
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Link permanente de cadastro --------------------------------- */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white/[0.03] border border-white/5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-accent-neon/15 grid place-items-center">
              <LinkIcon className="size-5 text-accent-neon" />
            </div>
            <div>
              <h3 className="text-white font-semibold">Link permanente de cadastro</h3>
              <p className="text-xs text-slate-400">Compartilhe nas redes sociais, WhatsApp, e-mail, SMS ou site.</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-space-950 border border-white/10 rounded-xl px-4 py-3">
            <code className="flex-1 text-sm text-slate-200 truncate">{data?.enrollUrl ?? "—"}</code>
            <button onClick={copyLink} disabled={!data} className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-xs text-white hover:bg-white/15 disabled:opacity-50">
              <Copy className="size-3.5" /> Copiar
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button onClick={share} disabled={!data} className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white hover:bg-white/10 transition disabled:opacity-50">
              <Share2 className="size-4" /> Compartilhar
            </button>
            <a href={data ? `https://wa.me/?text=${encodeURIComponent("Cadastre-se no nosso programa de fidelidade: " + data.enrollUrl)}` : "#"}
               target="_blank" rel="noreferrer"
               className={"flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white hover:bg-white/10 transition " + (data ? "" : "opacity-50 pointer-events-none")}>
              WhatsApp
            </a>
            <button onClick={download} disabled={!data} className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white hover:bg-white/10 transition disabled:opacity-50">
              <Download className="size-4" /> QR PNG
            </button>
            <button onClick={downloadPdf} disabled={!data} className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white hover:bg-white/10 transition disabled:opacity-50">
              <FileText className="size-4" /> QR PDF
            </button>
          </div>
        </div>
      </div>

      <QrScannerModal open={scannerOpen} onClose={() => setScannerOpen(false)} onResult={onScanned} />
      <EnrollModal
        open={enrollOpen}
        onClose={() => setEnrollOpen(false)}
        enroll={enroll}
        onEnrolled={() => qc.invalidateQueries({ queryKey: ["my-customers"] })}
      />
      <AttendanceModal
        code={scannedCode}
        onClose={() => setScannedCode(null)}
        addPoints={addPoints}
        resolveCustomer={resolveCustomer}
        redeem={redeem}
        fetchHistory={fetchHistory}
        fetchRewards={fetchRewards}
      />
      <VoucherValidationModal state={voucherCheck} onClose={() => setVoucherCheck(null)} useVoucher={useVoucher} />
    </>
  );
}

function VoucherValidationModal({ state, onClose, useVoucher }: {
  state: { check: VoucherCheck; token: string } | null;
  onClose: () => void;
  useVoucher: (args: { data: { voucherId: string } }) => Promise<{ ok: boolean }>;
}) {
  const [busy, setBusy] = useState(false);
  if (!state) return null;
  const { check } = state;
  const confirm = async () => {
    if (!check.voucher) return;
    setBusy(true);
    try {
      await useVoucher({ data: { voucherId: check.voucher.id } });
      toast.success("Voucher validado!", { description: check.voucher.rewardName });
      onClose();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Falha"); }
    finally { setBusy(false); }
  };
  return (
    <div className="fixed inset-0 z-50 bg-black/80 grid place-items-center p-4" onClick={onClose}>
      <div className="relative w-full max-w-md bg-space-900 rounded-3xl p-6 border border-white/10" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 size-9 grid place-items-center rounded-full bg-white/5 hover:bg-white/10 text-white"><X className="size-4" /></button>
        {check.ok && check.voucher ? (
          <>
            <div className="flex items-center gap-2 text-accent-neon font-semibold"><Sparkles className="size-4" /> Voucher válido</div>
            <div className="mt-4 p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1">
              <div className="text-lg font-bold text-white">{check.voucher.rewardName}</div>
              <div className="text-sm text-slate-400">Cliente: {check.voucher.customerName}</div>
              <div className="text-xs text-slate-500">{check.voucher.costPoints} pts · Válido até {new Date(check.voucher.expiresAt).toLocaleDateString("pt-BR")}</div>
            </div>
            <button disabled={busy} onClick={confirm} className="w-full mt-4 py-3 rounded-xl bg-white text-space-950 text-sm font-semibold hover:bg-slate-200 transition disabled:opacity-50">
              {busy ? "Validando…" : "Confirmar utilização"}
            </button>
          </>
        ) : (
          <>
            <div className="text-red-300 font-semibold">Voucher inválido</div>
            <p className="text-sm text-slate-400 mt-2">{check.reason ?? "Não foi possível validar este voucher."}</p>
            <button onClick={onClose} className="w-full mt-4 py-3 rounded-xl bg-white/10 text-white text-sm font-semibold hover:bg-white/15 transition">Fechar</button>
          </>
        )}
      </div>
    </div>
  );
}

function AttendanceModal({ code, onClose, addPoints, resolveCustomer, redeem, fetchHistory, fetchRewards }: {
  code: string | null;
  onClose: () => void;
  addPoints: (args: { data: { customerCode: string; amount: number; note?: string } }) => Promise<AddPointsResult>;
  resolveCustomer: (args: { data: { customerCode: string } }) => Promise<CustomerDetails>;
  redeem: (args: { data: { cardId: string; rewardId: string } }) => Promise<{ ok: true; voucherId: string; rewardName: string; remainingPoints: number }>;
  fetchHistory: (args: { data: { cardId: string } }) => Promise<CardHistoryRow[]>;
  fetchRewards: (args: { data: { cardId: string } }) => Promise<CardRewardRow[]>;
}) {
  const [customer, setCustomer] = useState<CustomerDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<"home" | "points" | "rewards" | "history">("home");
  const [history, setHistory] = useState<CardHistoryRow[] | null>(null);
  const [rewards, setRewards] = useState<CardRewardRow[] | null>(null);
  const [value, setValue] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const reload = (cardId: string) => {
    Promise.all([
      fetchHistory({ data: { cardId } }).then(setHistory).catch(() => setHistory([])),
      fetchRewards({ data: { cardId } }).then(setRewards).catch(() => setRewards([])),
    ]);
  };

  useEffect(() => {
    if (!code) {
      setCustomer(null); setTab("home"); setValue(""); setNote(""); setHistory(null); setRewards(null);
      return;
    }
    setLoading(true);
    resolveCustomer({ data: { customerCode: code } })
      .then((c) => { setCustomer(c); reload(c.id); })
      .catch((e) => { toast.error(e instanceof Error ? e.message : "Falha ao identificar cliente."); onClose(); })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  if (!code) return null;
  const amount = Math.max(0, Math.floor(Number(value) || 0));

  const close = () => onClose();

  const refreshCustomer = async () => {
    if (!code) return;
    try { const c = await resolveCustomer({ data: { customerCode: code } }); setCustomer(c); reload(c.id); }
    catch { /* noop */ }
  };

  const submitPoints = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || amount <= 0 || !customer) return;
    setBusy(true);
    try {
      const r = await addPoints({ data: { customerCode: code, amount, note: note.trim() || undefined } });
      toast.success(`+${r.amount} pts · ${r.customerName}`, { description: `Saldo: ${r.totalPoints} pts · Visita registrada automaticamente.` });
      setValue(""); setNote("");
      await refreshCustomer();
      setTab("home");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Falha ao adicionar pontos.");
    } finally { setBusy(false); }
  };

  const submitRedeem = async (rewardId: string, rewardName: string, cost: number) => {
    if (!customer || busy) return;
    if (customer.points < cost) { toast.error("Pontos insuficientes para este prêmio."); return; }
    if (!window.confirm(`Confirmar resgate de "${rewardName}" por ${cost} pts?`)) return;
    setBusy(true);
    try {
      const r = await redeem({ data: { cardId: customer.id, rewardId } });
      toast.success("Prêmio resgatado!", { description: `${r.rewardName} · Saldo restante: ${r.remainingPoints} pts.` });
      await refreshCustomer();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Falha ao resgatar prêmio.");
    } finally { setBusy(false); }
  };

  const fmtDate = (iso: string | null) => iso ? new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : "—";
  const fmtCpf = (v: string | null) => {
    if (!v) return "—";
    const d = v.replace(/\D/g, "").padStart(11, "0");
    return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9, 11)}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 grid place-items-center p-2 sm:p-4 overflow-y-auto" onClick={close}>
      <div className="relative w-full max-w-2xl my-4 bg-space-900 rounded-3xl border border-white/10 max-h-[95vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <button onClick={close} className="absolute top-4 right-4 size-9 grid place-items-center rounded-full bg-white/5 hover:bg-white/10 text-white z-10">
          <X className="size-4" />
        </button>

        {loading || !customer ? (
          <div className="p-12 text-center text-sm text-slate-400">Identificando cliente…</div>
        ) : (
          <>
            {/* Cabeçalho */}
            <div className="p-6 border-b border-white/5">
              <p className="text-[10px] uppercase tracking-widest text-accent-orange font-semibold">Central de atendimento</p>
              <h3 className="text-2xl font-bold text-white mt-1">{customer.name}</h3>
              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-slate-400">
                <span>CPF: <span className="text-slate-200">{fmtCpf(customer.cpf)}</span></span>
                <span>Cliente desde <span className="text-slate-200">{new Date(customer.createdAt).toLocaleDateString("pt-BR")}</span></span>
                <span>Última visita: <span className="text-slate-200">{customer.lastVisitAt ? fmtDate(customer.lastVisitAt) : "—"}</span></span>
              </div>
              {!customer.enabled && (
                <p className="text-[11px] text-red-300 mt-2">Cliente desativado.</p>
              )}

              <div className="grid grid-cols-3 gap-2 mt-4">
                <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 text-center">
                  <p className="text-[10px] uppercase tracking-widest text-slate-500">Categoria</p>
                  <p className="text-base font-semibold text-white mt-0.5">{customer.tier}</p>
                </div>
                <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 text-center">
                  <p className="text-[10px] uppercase tracking-widest text-slate-500">Pontos</p>
                  <p className="text-base font-semibold text-accent-neon mt-0.5">{customer.points.toLocaleString("pt-BR")}</p>
                </div>
                <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 text-center">
                  <p className="text-[10px] uppercase tracking-widest text-slate-500">Visitas</p>
                  <p className="text-base font-semibold text-white mt-0.5">{customer.visits}</p>
                </div>
              </div>
            </div>

            {/* Abas */}
            <div className="flex gap-1 px-4 pt-3 border-b border-white/5">
              {([
                { id: "home" as const, label: "Resumo", icon: Sparkles },
                { id: "points" as const, label: "Adicionar pontos", icon: Plus },
                { id: "rewards" as const, label: "Resgatar prêmio", icon: Gift },
                { id: "history" as const, label: "Histórico", icon: History },
              ]).map((t) => (
                <button key={t.id} onClick={() => setTab(t.id)}
                  className={"flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-t-lg transition " +
                    (tab === t.id ? "bg-white/[0.06] text-white border-b-2 border-accent-orange" : "text-slate-400 hover:text-white")}>
                  <t.icon className="size-3.5" /> <span className="hidden sm:inline">{t.label}</span>
                </button>
              ))}
            </div>

            {/* Conteúdo das abas */}
            <div className="flex-1 overflow-y-auto p-6">
              {tab === "home" && (
                <div className="space-y-3">
                  <button onClick={() => setTab("points")} disabled={!customer.enabled}
                    className="w-full flex items-center gap-3 p-4 rounded-2xl bg-white text-space-950 hover:bg-slate-200 transition disabled:opacity-50">
                    <div className="size-10 rounded-xl bg-space-950/10 grid place-items-center"><Plus className="size-5" /></div>
                    <div className="text-left flex-1">
                      <p className="text-sm font-semibold">Adicionar pontos</p>
                      <p className="text-[11px] opacity-70">Registra pontos e visita automaticamente</p>
                    </div>
                  </button>
                  <button onClick={() => setTab("rewards")} disabled={!customer.enabled}
                    className="w-full flex items-center gap-3 p-4 rounded-2xl bg-white/[0.04] border border-white/10 hover:bg-white/[0.08] transition disabled:opacity-50">
                    <div className="size-10 rounded-xl bg-accent-neon/15 grid place-items-center"><Gift className="size-5 text-accent-neon" /></div>
                    <div className="text-left flex-1">
                      <p className="text-sm font-semibold text-white">Resgatar prêmio</p>
                      <p className="text-[11px] text-slate-400">{rewards?.length ?? 0} prêmio(s) disponível(is)</p>
                    </div>
                  </button>
                  <button onClick={() => setTab("history")}
                    className="w-full flex items-center gap-3 p-4 rounded-2xl bg-white/[0.04] border border-white/10 hover:bg-white/[0.08] transition">
                    <div className="size-10 rounded-xl bg-accent-blue/15 grid place-items-center"><History className="size-5 text-accent-blue" /></div>
                    <div className="text-left flex-1">
                      <p className="text-sm font-semibold text-white">Histórico de movimentações</p>
                      <p className="text-[11px] text-slate-400">{history?.length ?? 0} lançamento(s)</p>
                    </div>
                  </button>

                  <div className="pt-2">
                    <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-2">Integrações futuras</p>
                    <div className="grid grid-cols-3 gap-2 opacity-50">
                      <div className="p-3 rounded-xl bg-white/[0.03] border border-dashed border-white/10 text-center">
                        <CreditCard className="size-4 mx-auto text-slate-400" />
                        <p className="text-[10px] text-slate-500 mt-1">Caixa/PDV</p>
                      </div>
                      <div className="p-3 rounded-xl bg-white/[0.03] border border-dashed border-white/10 text-center">
                        <Nfc className="size-4 mx-auto text-slate-400" />
                        <p className="text-[10px] text-slate-500 mt-1">NFC</p>
                      </div>
                      <div className="p-3 rounded-xl bg-white/[0.03] border border-dashed border-white/10 text-center">
                        <Barcode className="size-4 mx-auto text-slate-400" />
                        <p className="text-[10px] text-slate-500 mt-1">Cód. barras</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {tab === "points" && (
                <form onSubmit={submitPoints} className="space-y-4">
                  <p className="text-xs text-slate-400">A visita é registrada automaticamente ao adicionar pontos.</p>
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400">Pontos a creditar</label>
                    <input autoFocus value={value} onChange={(e) => setValue(e.target.value)}
                      type="number" inputMode="numeric" min={1} required
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-2xl font-bold text-white text-center outline-none focus:border-accent-blue/60"
                      placeholder="0" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400">Observação (opcional)</label>
                    <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={120}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white outline-none focus:border-accent-blue/60"
                      placeholder="Ex: Compra balcão" />
                  </div>
                  <button type="submit" disabled={busy || amount <= 0 || !customer.enabled}
                    className="w-full py-3 rounded-xl bg-white text-space-950 text-sm font-semibold hover:bg-slate-200 transition disabled:opacity-50">
                    {busy ? "Registrando…" : `Confirmar +${amount} pts`}
                  </button>
                </form>
              )}

              {tab === "rewards" && (
                <div className="space-y-3">
                  {rewards === null ? (
                    <p className="text-xs text-slate-400 text-center py-6">Carregando prêmios…</p>
                  ) : rewards.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-6">Nenhum prêmio ativo cadastrado.</p>
                  ) : rewards.map((r) => {
                    const canRedeem = customer.points >= r.costPoints && customer.enabled;
                    return (
                      <div key={r.id} className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center gap-3">
                        <div className="size-12 rounded-xl bg-accent-neon/15 grid place-items-center shrink-0">
                          <Gift className="size-5 text-accent-neon" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-white truncate">{r.name}</p>
                          <p className="text-[11px] text-slate-400">{r.costPoints} pts · validade {r.validityDays}d</p>
                        </div>
                        <button disabled={!canRedeem || busy} onClick={() => submitRedeem(r.id, r.name, r.costPoints)}
                          className="px-3 py-2 rounded-lg bg-white text-space-950 text-xs font-semibold hover:bg-slate-200 transition disabled:opacity-40">
                          {canRedeem ? "Resgatar" : "Saldo insuf."}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {tab === "history" && (
                <div className="space-y-2">
                  {history === null ? (
                    <p className="text-xs text-slate-400 text-center py-6">Carregando histórico…</p>
                  ) : history.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-6">Nenhuma movimentação registrada.</p>
                  ) : history.map((h) => {
                    const isEarn = h.type === "EARN" || h.type === "ADJUST";
                    return (
                      <div key={h.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5">
                        <div className={"size-9 rounded-lg grid place-items-center " + (isEarn ? "bg-accent-neon/15 text-accent-neon" : "bg-accent-orange/15 text-accent-orange")}>
                          {isEarn ? <Plus className="size-4" /> : <Gift className="size-4" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-white truncate">{h.note ?? (isEarn ? "Pontos adicionados" : "Resgate de prêmio")}</p>
                          <p className="text-[11px] text-slate-500">{fmtDate(h.createdAt)} · {h.type}</p>
                        </div>
                        <span className={"text-sm font-semibold " + (isEarn ? "text-accent-neon" : "text-accent-orange")}>
                          {isEarn ? "+" : "−"}{h.amount}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function EnrollModal({ open, onClose, enroll, onEnrolled }: { open: boolean; onClose: () => void; enroll: (args: { data: { name: string; cpf: string; email: string } }) => Promise<OwnerEnrollResult>; onEnrolled?: () => void }) {
  const [name, setName] = useState("");
  const [cpf, setCpf] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<OwnerEnrollResult | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (result && canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, result.customerCode, { width: 240, margin: 1, color: { dark: "#020617", light: "#ffffff" } })
        .catch((e) => console.error(e));
    }
  }, [result]);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      const r = await enroll({ data: { name: name.trim(), cpf: cpf.trim(), email: email.trim() } });
      setResult(r);
      toast.success("Cliente cadastrado!");
      onEnrolled?.();
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Falha ao cadastrar.");
    } finally {
      setBusy(false);
    }
  };

  const close = () => { setName(""); setCpf(""); setEmail(""); setResult(null); onClose(); };

  const download = () => {
    if (!canvasRef.current || !result) return;
    const url = canvasRef.current.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `loopin-cliente-${result.customerCode}.png`;
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 grid place-items-center p-4" onClick={close}>
      <div className="relative w-full max-w-md bg-space-900 rounded-3xl p-6 border border-white/10" onClick={(e) => e.stopPropagation()}>
        <button onClick={close} className="absolute top-4 right-4 size-9 grid place-items-center rounded-full bg-white/5 hover:bg-white/10 text-white">
          <X className="size-4" />
        </button>
        {!result ? (
          <form onSubmit={submit} className="space-y-4">
            <div>
              <h3 className="text-white font-semibold text-lg">Novo cliente</h3>
              <p className="text-xs text-slate-400 mt-1">Geramos um QR Code único do cartão Wallet deste cliente.</p>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400">Nome completo</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white outline-none focus:border-accent-blue/60" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400">CPF</label>
              <input value={cpf} onChange={(e) => setCpf(maskCpfClient(e.target.value))} required inputMode="numeric" maxLength={14} placeholder="000.000.000-00" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white outline-none focus:border-accent-blue/60" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400">E-mail</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} required type="email" placeholder="cliente@email.com" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white outline-none focus:border-accent-blue/60" />
            </div>
            <button type="submit" disabled={busy} className="w-full py-3 rounded-xl bg-white text-space-950 text-sm font-semibold hover:bg-slate-200 transition disabled:opacity-50">
              {busy ? "Cadastrando…" : "Criar cartão"}
            </button>
          </form>
        ) : (
          <div className="space-y-4 text-center">
            <h3 className="text-white font-semibold text-lg">{result.customerName}</h3>
            <p className="text-xs text-slate-400">QR Code único deste cliente. Salve, envie ou imprima para validar consumo.</p>
            <div className="bg-white rounded-2xl p-4 mx-auto inline-block">
              <canvas ref={canvasRef} />
            </div>
            <p className="text-[11px] text-slate-500 break-all">{result.customerCode}</p>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={download} className="py-3 rounded-xl bg-white text-space-950 text-sm font-semibold hover:bg-slate-200 transition">Baixar QR</button>
              <button onClick={() => { setName(""); setCpf(""); setEmail(""); setResult(null); }} className="py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white hover:bg-white/10 transition">Novo</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function maskCpfClient(v: string): string {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}
