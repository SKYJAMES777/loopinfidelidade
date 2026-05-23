import { useState, type ReactNode } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { QrCode, Sparkles } from "lucide-react";

export function AddPointsModal({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const points = amount ? Math.floor(Number(amount) || 0) : 0;
  const cashback = amount ? (Number(amount) * 0.05).toFixed(2) : "0,00";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md bg-space-900 border-white/10 text-slate-200">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <Sparkles className="size-4 text-accent-orange" /> Adicionar Pontos
          </DialogTitle>
          <p className="text-xs text-slate-400">Leia o QR Code do cliente ou selecione na lista.</p>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <button className="w-full p-4 rounded-2xl border border-dashed border-white/15 flex items-center gap-3 hover:bg-white/[0.02] transition">
            <div className="size-10 rounded-lg bg-accent-blue/15 grid place-items-center">
              <QrCode className="size-5 text-accent-blue" />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-white">Escanear QR Code do cliente</p>
              <p className="text-[11px] text-slate-400">Abrir câmera para leitura instantânea</p>
            </div>
          </button>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-slate-400">Valor da compra (R$)</Label>
              <Input value={amount} onChange={(e) => setAmount(e.target.value)} type="number" placeholder="0,00"
                className="mt-1.5 bg-white/[0.04] border-white/10 text-white" />
            </div>
            <div>
              <Label className="text-xs text-slate-400">Pontos a creditar</Label>
              <div className="mt-1.5 h-10 px-3 rounded-md bg-white/[0.04] border border-white/10 flex items-center text-white font-semibold">
                {points} pts
              </div>
            </div>
          </div>

          <div>
            <Label className="text-xs text-slate-400">Observações</Label>
            <Textarea placeholder="Opcional" className="mt-1.5 bg-white/[0.04] border-white/10 text-white resize-none" rows={2} />
          </div>

          <div className="p-3 rounded-xl bg-accent-neon/10 border border-accent-neon/20 flex items-center justify-between">
            <span className="text-xs text-slate-300">Cashback gerado (5%)</span>
            <span className="text-sm font-bold text-accent-neon">R$ {cashback}</span>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <button onClick={() => setOpen(false)} className="px-4 py-2 text-sm text-slate-400 hover:text-white transition">Cancelar</button>
          <button
            onClick={() => {
              setOpen(false);
              setAmount("");
              toast.success(`${points} pontos adicionados ao cliente!`, { description: `Cashback de R$ ${cashback} disponível na Wallet.` });
            }}
            className="px-5 py-2.5 bg-white text-space-950 text-sm font-semibold rounded-full hover:bg-slate-200 transition"
          >
            Confirmar
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
