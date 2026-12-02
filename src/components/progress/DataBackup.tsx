"use client";

import { useRef, useState } from "react";
import { Download, Upload } from "lucide-react";
import { normalizeProgress, toDayKey, type ProgressData } from "@/lib/storage";

export function DataBackup({ data, onImport }: { data: ProgressData; onImport: (d: ProgressData) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const exportJson = () => {
    const payload = { ...data, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `entreno-progreso-${toDayKey(new Date())}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMsg({ ok: true, text: "Copia exportada." });
  };

  const importJson = async (file: File) => {
    try {
      const parsed = normalizeProgress(JSON.parse(await file.text()));
      const ok = window.confirm(
        `Se importarán ${parsed.sessions.length} sesiones y ${parsed.measurements.length} medidas.\nEsto reemplaza tus datos actuales. ¿Continuar?`,
      );
      if (!ok) return;
      onImport(parsed);
      setMsg({ ok: true, text: "Datos importados correctamente." });
    } catch (e) {
      setMsg({ ok: false, text: `No se pudo importar: ${e instanceof Error ? e.message : "archivo no válido"}` });
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <section className="rounded-3xl bg-slate-900 p-4 ring-1 ring-white/5">
      <h3 className="font-bold">Respaldo de datos</h3>
      <p className="mt-1 text-xs text-slate-400">
        Tus datos viven solo en este dispositivo (localStorage). Exporta una copia de vez en cuando.
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button onClick={exportJson} className="flex items-center justify-center gap-2 rounded-2xl bg-slate-800 py-3 font-semibold">
          <Download className="h-4 w-4" /> Exportar JSON
        </button>
        <button
          onClick={() => fileRef.current?.click()}
          className="flex items-center justify-center gap-2 rounded-2xl bg-slate-800 py-3 font-semibold"
        >
          <Upload className="h-4 w-4" /> Importar JSON
        </button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void importJson(f);
        }}
      />
      {msg && <p className={`mt-2 text-sm ${msg.ok ? "text-emerald-300" : "text-red-300"}`}>{msg.text}</p>}
    </section>
  );
}
