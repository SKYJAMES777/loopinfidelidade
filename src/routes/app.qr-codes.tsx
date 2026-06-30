import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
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
      <EnrollModal open={enrollOpen} onClose={() => setEnrollOpen(false)} enroll={enroll} />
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

function AddPointsScanModal({ code, onClose, addPoints, fetchSnap }: {
  code: string | null;
  onClose: () => void;
  addPoints: (args: { data: { customerCode: string; amount: number; note?: string } }) => Promise<AddPointsResult>;
  fetchSnap: (args: { data: { id: string } }) => Promise<CardSnapshot>;
}) {
  const [value, setValue] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [snap, setSnap] = useState<CardSnapshot | null>(null);
  const [loadingSnap, setLoadingSnap] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (!code) { setSnap(null); setShowForm(false); return; }
    const m = code.match(/^LOOPIN:C:([0-9a-f-]{36})$/i);
    if (!m) { setSnap(null); setShowForm(true); return; }
    setLoadingSnap(true);
    fetchSnap({ data: { id: m[1] } })
      .then((s) => setSnap(s))
      .catch((e) => toast.error(e instanceof Error ? e.message : "Falha ao carregar cliente."))
      .finally(() => setLoadingSnap(false));
  }, [code, fetchSnap]);

  if (!code) return null;
  const amount = Math.max(0, Math.floor(Number(value) || 0));

  const close = () => { setValue(""); setNote(""); setSnap(null); setShowForm(false); onClose(); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || amount <= 0) return;
    setBusy(true);
    try {
      const r = await addPoints({ data: { customerCode: code, amount, note: note.trim() || undefined } });
      toast.success(`${r.amount} pts → ${r.customerName}`, { description: `Saldo: ${r.totalPoints} pts` });
      close();
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Falha ao transferir pontos.");
    } finally { setBusy(false); }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 grid place-items-center p-4" onClick={close}>
      <div className="relative w-full max-w-md bg-space-900 rounded-3xl p-6 border border-white/10" onClick={(e) => e.stopPropagation()}>
        <button onClick={close} className="absolute top-4 right-4 size-9 grid place-items-center rounded-full bg-white/5 hover:bg-white/10 text-white">
          <X className="size-4" />
        </button>
        {loadingSnap ? (
          <p className="text-sm text-slate-400 py-8 text-center">Identificando cliente…</p>
        ) : snap && !showForm ? (
          <div className="space-y-5">
            <div>
              <p className="text-xs uppercase tracking-widest text-slate-500">Atendimento</p>
              <h3 className="text-2xl font-bold text-white mt-1">{snap.customerName}</h3>
              <p className="text-xs text-slate-400 mt-1">{snap.establishmentName}</p>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 text-center">
                <p className="text-[10px] uppercase tracking-widest text-slate-500">Categoria</p>
                <p className="text-base font-semibold text-white mt-0.5">{snap.tier}</p>
              </div>
              <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 text-center">
                <p className="text-[10px] uppercase tracking-widest text-slate-500">Pontos</p>
                <p className="text-base font-semibold text-accent-neon mt-0.5">{snap.points.toLocaleString("pt-BR")}</p>
              </div>
              <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 text-center">
                <p className="text-[10px] uppercase tracking-widest text-slate-500">Visitas</p>
                <p className="text-base font-semibold text-white mt-0.5">{snap.visits}</p>
              </div>
            </div>
            <button
              onClick={() => setShowForm(true)}
              className="w-full py-3 rounded-xl bg-white text-space-950 text-sm font-semibold hover:bg-slate-200 transition inline-flex items-center justify-center gap-2"
            >
              <Sparkles className="size-4" /> Adicionar pontos
            </button>
          </div>
        ) : (
        <>
        <div className="flex items-center gap-2 text-white font-semibold">
          <Sparkles className="size-4 text-accent-orange" /> Adicionar pontos
        </div>
        {snap ? (
          <p className="text-xs text-slate-400 mt-1">{snap.customerName} · {snap.tier} · {snap.points} pts</p>
        ) : (
          <p className="text-xs text-slate-400 mt-1 break-all">Cliente: {code}</p>
        )}
        <form onSubmit={submit} className="space-y-4 mt-4">
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400">Pontos a creditar</label>
            <input
              autoFocus value={value} onChange={(e) => setValue(e.target.value)}
              type="number" inputMode="numeric" min={1} required
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-2xl font-bold text-white text-center outline-none focus:border-accent-blue/60"
              placeholder="0"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400">Observação (opcional)</label>
            <input
              value={note} onChange={(e) => setNote(e.target.value)} maxLength={120}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white outline-none focus:border-accent-blue/60"
              placeholder="Ex: Compra balcão"
            />
          </div>
          <button type="submit" disabled={busy || amount <= 0} className="w-full py-3 rounded-xl bg-white text-space-950 text-sm font-semibold hover:bg-slate-200 transition disabled:opacity-50">
            {busy ? "Transferindo…" : `Confirmar +${amount} pts`}
          </button>
        </form>
        </>
        )}
      </div>
    </div>
  );
}

function EnrollModal({ open, onClose, enroll }: { open: boolean; onClose: () => void; enroll: (args: { data: { name: string; cpf: string; email: string } }) => Promise<OwnerEnrollResult> }) {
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
