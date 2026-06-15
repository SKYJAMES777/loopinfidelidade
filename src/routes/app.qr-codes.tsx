import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { QrCode, Download, Share2, Smartphone, UserPlus, X, Sparkles } from "lucide-react";
import QRCode from "qrcode";
import { toast } from "sonner";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";
import { QrScannerModal } from "@/components/loopin/QrScannerModal";
import { getOrCreateStoreQr, type StoreQrSnapshot } from "@/lib/qr.functions";
import { enrollCustomerByOwner, addPointsByCustomerCode, type OwnerEnrollResult, type AddPointsResult } from "@/lib/enrollment.functions";

export const Route = createFileRoute("/app/qr-codes")({
  ssr: false,
  head: () => ({ meta: [{ title: "QR Codes — Loopin" }] }),
  component: QrPage,
});

function QrPage() {
  const fetchQr = useServerFn(getOrCreateStoreQr);
  const enroll = useServerFn(enrollCustomerByOwner);
  const addPoints = useServerFn(addPointsByCustomerCode);
  const [data, setData] = useState<StoreQrSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [scannedCode, setScannedCode] = useState<string | null>(null);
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
      // 1. QR do cliente (formato "c-...") → abrir modal de transferir pontos
      const customerMatch = text.match(/(c-[a-z0-9-]+)/i);
      if (customerMatch) { setScannedCode(customerMatch[1]); return; }
      // 2. URL com /card/<uuid>
      const cardMatch = text.match(/\/card\/([0-9a-f-]{36})/i);
      if (cardMatch) { navigate({ to: "/card/$id", params: { id: cardMatch[1] } }); return; }
      if (/^[0-9a-f-]{36}$/i.test(text)) { navigate({ to: "/card/$id", params: { id: text } }); return; }
      toast.error("QR Code não reconhecido.");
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
          <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/5">
            <div className="flex items-center gap-3 mb-6">
              <div className="size-10 rounded-xl bg-accent-blue/15 grid place-items-center">
                <QrCode className="size-5 text-accent-blue" />
              </div>
              <div>
                <h3 className="text-white font-semibold">QR da loja</h3>
                <p className="text-xs text-slate-400">Cadastra cliente + gera Wallet automaticamente</p>
              </div>
            </div>
            <div className="aspect-square max-w-xs mx-auto bg-white rounded-3xl p-4 grid place-items-center">
              {loading ? (
                <p className="text-xs text-slate-500">Gerando QR…</p>
              ) : data ? (
                <canvas ref={canvasRef} className="w-full h-full" />
              ) : (
                <p className="text-xs text-red-500 text-center px-3">{errorMsg ?? "Falha ao carregar"}</p>
              )}
            </div>
            <p className="text-center text-xs text-slate-500 mt-4 break-all">{data?.enrollUrl ?? "—"}</p>
            <div className="grid grid-cols-2 gap-3 mt-6">
              <button onClick={download} disabled={!data} className="flex items-center justify-center gap-2 py-3 rounded-xl bg-white text-space-950 text-sm font-semibold hover:bg-slate-200 transition disabled:opacity-50">
                <Download className="size-4" /> Baixar
              </button>
              <button onClick={share} disabled={!data} className="flex items-center justify-center gap-2 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white hover:bg-white/10 transition disabled:opacity-50">
                <Share2 className="size-4" /> Compartilhar
              </button>
            </div>
          </div>

          <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/5 flex flex-col">
            <div className="flex items-center gap-3 mb-6">
              <div className="size-10 rounded-xl bg-accent-orange/15 grid place-items-center">
                <Smartphone className="size-5 text-accent-orange" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Leitor de cartão</h3>
                <p className="text-xs text-slate-400">Escaneie o QR do cliente para abrir o cartão</p>
              </div>
            </div>
            <div className="rounded-3xl border border-dashed border-white/10 p-8 text-center flex-1 grid place-items-center">
              <div>
                <p className="text-slate-300 text-sm mb-2">Modo leitor</p>
                <p className="text-xs text-slate-500 mb-6">Abra a câmera para ler o QR Code do cartão Wallet do cliente.</p>
                <button onClick={() => setScannerOpen(true)} className="inline-flex items-center gap-2 px-5 py-3 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition">
                  <QrCode className="size-4" /> Abrir leitor
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <QrScannerModal open={scannerOpen} onClose={() => setScannerOpen(false)} onResult={onScanned} />
      <EnrollModal open={enrollOpen} onClose={() => setEnrollOpen(false)} enroll={enroll} />
      <AddPointsScanModal code={scannedCode} onClose={() => setScannedCode(null)} addPoints={addPoints} />
    </>
  );
}

function AddPointsScanModal({ code, onClose, addPoints }: {
  code: string | null;
  onClose: () => void;
  addPoints: (args: { data: { customerCode: string; amount: number; note?: string } }) => Promise<AddPointsResult>;
}) {
  const [value, setValue] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  if (!code) return null;
  const amount = Math.max(0, Math.floor(Number(value) || 0));

  const close = () => { setValue(""); setNote(""); onClose(); };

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
        <div className="flex items-center gap-2 text-white font-semibold">
          <Sparkles className="size-4 text-accent-orange" /> Transferir pontos
        </div>
        <p className="text-xs text-slate-400 mt-1 break-all">Cliente: {code}</p>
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
      </div>
    </div>
  );
}

function EnrollModal({ open, onClose, enroll }: { open: boolean; onClose: () => void; enroll: (args: { data: { name: string; phone: string } }) => Promise<OwnerEnrollResult> }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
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
      const r = await enroll({ data: { name: name.trim(), phone: phone.trim() } });
      setResult(r);
      toast.success("Cliente cadastrado!");
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Falha ao cadastrar.");
    } finally {
      setBusy(false);
    }
  };

  const close = () => { setName(""); setPhone(""); setResult(null); onClose(); };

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
              <label className="text-xs text-slate-400">Nome</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white outline-none focus:border-accent-blue/60" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400">Telefone (WhatsApp)</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} required inputMode="tel" placeholder="(11) 99999-9999" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white outline-none focus:border-accent-blue/60" />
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
              <button onClick={() => { setName(""); setPhone(""); setResult(null); }} className="py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white hover:bg-white/10 transition">Novo</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
