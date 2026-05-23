import { createFileRoute } from "@tanstack/react-router";
import { QrCode, Download, Share2, Smartphone } from "lucide-react";
import { TopBar } from "@/components/loopin/TopBar";
import { PageHeader } from "@/components/loopin/PageHeader";

export const Route = createFileRoute("/app/qr-codes")({
  head: () => ({ meta: [{ title: "QR Codes — Loopin" }] }),
  component: QrPage,
});

function QrPage() {
  return (
    <>
      <TopBar title="QR Codes" subtitle="Captação de clientes e validação de consumo." />
      <div className="p-4 sm:p-6 lg:p-10 space-y-10">
        <PageHeader title="Gerencie seus QR Codes" description="Um QR único para captar novos clientes na sua loja e QR Codes individuais por cliente para registrar consumo e validar resgates." />

        <div className="grid md:grid-cols-2 gap-6">
          {/* QR da loja */}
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
            <div className="aspect-square max-w-xs mx-auto bg-white rounded-3xl p-6 grid place-items-center">
              <QrCode className="size-full text-space-950" strokeWidth={1.2} />
            </div>
            <p className="text-center text-xs text-slate-500 mt-4">loopin.app/c/cafe-estelar</p>
            <div className="grid grid-cols-2 gap-3 mt-6">
              <button className="flex items-center justify-center gap-2 py-3 rounded-xl bg-white text-space-950 text-sm font-semibold hover:bg-slate-200 transition">
                <Download className="size-4" /> Baixar
              </button>
              <button className="flex items-center justify-center gap-2 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white hover:bg-white/10 transition">
                <Share2 className="size-4" /> Compartilhar
              </button>
            </div>
          </div>

          {/* Material PDV */}
          <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/5 flex flex-col">
            <div className="flex items-center gap-3 mb-6">
              <div className="size-10 rounded-xl bg-accent-orange/15 grid place-items-center">
                <Smartphone className="size-5 text-accent-orange" />
              </div>
              <div>
                <h3 className="text-white font-semibold">QR do cliente</h3>
                <p className="text-xs text-slate-400">Escaneie para adicionar pontos e validar resgates</p>
              </div>
            </div>
            <div className="rounded-3xl border border-dashed border-white/10 p-8 text-center flex-1 grid place-items-center">
              <div>
                <p className="text-slate-300 text-sm mb-2">Modo leitor</p>
                <p className="text-xs text-slate-500 mb-6">Abra a câmera para ler o QR Code do cartão Wallet do cliente.</p>
                <button className="inline-flex items-center gap-2 px-5 py-3 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition">
                  <QrCode className="size-4" /> Abrir leitor
                </button>
              </div>
            </div>
            <div className="mt-4 p-3 rounded-xl bg-accent-neon/10 border border-accent-neon/20 text-xs text-accent-neon flex items-center gap-2">
              <div className="size-1.5 rounded-full bg-accent-neon animate-pulse" /> Arquitetura compatível com NFC (Web NFC, Android NFC)
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
