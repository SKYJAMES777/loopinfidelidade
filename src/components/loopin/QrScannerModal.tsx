import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader, IScannerControls } from "@zxing/browser";
import { X, Camera } from "lucide-react";

function describeCameraError(e: unknown): string {
  if (typeof window !== "undefined" && !window.isSecureContext) {
    return "A câmera exige conexão segura (HTTPS). Abra esta página por HTTPS para usar o leitor.";
  }
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
    return "Este navegador não oferece suporte ao acesso à câmera.";
  }
  const name = (e as { name?: string } | null)?.name ?? "";
  switch (name) {
    case "NotAllowedError":
    case "SecurityError":
      return "Permissão da câmera negada. Habilite o acesso nas configurações do navegador e tente novamente.";
    case "NotFoundError":
    case "OverconstrainedError":
      return "Nenhuma câmera compatível foi encontrada neste dispositivo.";
    case "NotReadableError":
      return "A câmera está em uso por outro aplicativo. Feche-o e tente novamente.";
    default:
      return "Não foi possível acessar a câmera. Verifique a permissão do navegador e tente novamente.";
  }
}

export function QrScannerModal({ open, onClose, onResult }: { open: boolean; onClose: () => void; onResult: (text: string) => void }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const deliveredRef = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setError(null);
    deliveredRef.current = false;

    if (typeof window !== "undefined" && !window.isSecureContext) {
      setError(describeCameraError(null));
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError(describeCameraError(null));
      return;
    }

    const reader = new BrowserMultiFormatReader();

    const start = (facing: "environment" | "user") => {
      const constraints: MediaStreamConstraints = {
        video: { facingMode: { ideal: facing } },
        audio: false,
      };
      return reader.decodeFromConstraints(constraints, videoRef.current!, (result) => {
        if (result && !cancelled && !deliveredRef.current) {
          deliveredRef.current = true;
          onResult(result.getText());
        }
      });
    };

    (async () => {
      try {
        let controls: IScannerControls;
        try {
          controls = await start("environment");
        } catch (envErr) {
          console.warn("[scanner] câmera traseira indisponível, tentando frontal", envErr);
          controls = await start("user");
        }
        if (cancelled) controls.stop();
        else controlsRef.current = controls;
      } catch (e) {
        console.error("[scanner]", e);
        if (!cancelled) setError(describeCameraError(e));
      }
    })();

    return () => {
      cancelled = true;
      controlsRef.current?.stop();
      controlsRef.current = null;
    };
  }, [open, onResult, attempt]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 grid place-items-center p-4" onClick={onClose}>
      <div className="relative w-full max-w-md bg-space-900 rounded-3xl overflow-hidden border border-white/10" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} aria-label="Fechar" className="absolute top-3 right-3 z-10 size-9 grid place-items-center rounded-full bg-black/60 text-white hover:bg-black/80">
          <X className="size-4" />
        </button>
        <div className="aspect-square bg-black grid place-items-center">
          {error ? (
            <div className="px-6 text-center space-y-4">
              <div className="mx-auto size-12 rounded-full bg-red-500/15 grid place-items-center">
                <Camera className="size-5 text-red-300" />
              </div>
              <p className="text-sm text-red-200">{error}</p>
              <button
                onClick={() => setAttempt((n) => n + 1)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-space-950 text-xs font-semibold hover:bg-slate-200 transition"
              >
                Tentar novamente
              </button>
            </div>
          ) : (
            <video ref={videoRef} className="w-full h-full object-cover" muted playsInline autoPlay />
          )}
        </div>
        <div className="p-4 text-center text-xs text-slate-400">
          {error ? "Verifique as permissões e tente novamente." : "Aponte para o QR Code do cartão do cliente"}
        </div>
      </div>
    </div>
  );
}