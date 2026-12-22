"use client";

import { Upload } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";

/** Uploads a recording straight away and hands back its id. */
export function AudioField({ value, onChange, label }: { value: string; onChange: (id: string) => void; label: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const { busy, error, run } = useAction();

  async function upload(file: File) {
    const body = new FormData();
    body.set("file", file);
    const saved = await run(() => api<{ id: string; title: string }>("/api/admin/audio", { body }));
    if (saved) {
      setTitle(saved.title);
      onChange(saved.id);
    }
    if (input.current) input.current.value = "";
  }

  return (
    <div role="group" aria-label={label}>
      <span className="mb-1.5 block text-[15px] font-medium">{label}</span>
      <div className="flex flex-wrap items-center gap-3">
        {value && <audio controls preload="none" src={`/api/audio/${value}`} className="h-11 max-w-full" />}
        <input ref={input} type="file" accept="audio/*" hidden aria-label={`${label}: ფაილი`} onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        <Button variant="secondary" size="sm" busy={busy} onClick={() => input.current?.click()}><Upload className="size-4" aria-hidden />{value ? "ჩანაცვლება" : "ატვირთვა"}</Button>
        {value && <Button variant="ghost" size="sm" onClick={() => { onChange(""); setTitle(""); }}>მოხსნა</Button>}
      </div>
      <p className={`mt-1 text-sm ${error ? "text-bad" : "text-muted"}`} role={error ? "alert" : undefined}>{error?.message ?? (title || "MP3, WAV, OGG, M4A ან WebM, 25 მბ-მდე")}</p>
    </div>
  );
}
