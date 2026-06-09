import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader, IScannerControls } from "@zxing/browser";
import { X } from "lucide-react";

export function QrScannerModal({ open, onClose, onResult }: { open: boolean; onClose: () => void; onResult: (text: string) => void }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setError(null);

    const reader = new BrowserMultiFormatReader();
    (async () => {
      try {
        const constraints: MediaStreamConstraints = { video: { facingMode: { ideal: "environment" } }, audio: false };
        const controls = await reader.decodeFromConstraints(constraints, videoRef.current!, (result) => {
          if (result && !cancelled) {
            onResult(result.getText());
          }
        });
        if (cancelled) controls.stop();
        else controlsRef.current = controls;
      } catch (e) {
        console.error("[scanner]", e);
        setError("Não foi possível acessar a câmera. Verifique a permissão do navegador.");
      }
    })();

    return () => {
      cancelled = true;
      controlsRef.current?.stop();
      controlsRef.current = null;
    };
  }, [open, onResult]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 grid place-items-center p-4" onClick={onClose}>
      <div className="relative w-full max-w-md bg-space-900 rounded-3xl overflow-hidden border border-white/10" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-3 right-3 z-10 size-9 grid place-items-center rounded-full bg-black/60 text-white hover:bg-black/80">
          <X className="size-4" />
        </button>
        <div className="aspect-square bg-black grid place-items-center">
          {error ? (
            <p className="text-center text-sm text-red-300 px-6">{error}</p>
          ) : (
            <video ref={videoRef} className="w-full h-full object-cover" muted playsInline autoPlay />
          )}
        </div>
        <div className="p-4 text-center text-xs text-slate-400">Aponte para o QR Code do cartão do cliente</div>
      </div>
    </div>
  );
}