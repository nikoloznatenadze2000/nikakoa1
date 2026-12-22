"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AudioField } from "./audio-field";

export function UploadPanel() {
  const router = useRouter();
  const [id, setId] = useState("");
  return <div className="card p-5"><AudioField label="ახალი ჩანაწერი" value={id} onChange={(value) => { setId(value); router.refresh(); }} /></div>;
}
