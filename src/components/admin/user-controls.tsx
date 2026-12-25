"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Input, Notice, Select } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";

const PERIODS = [["1", "1 თვით"], ["3", "3 თვით"], ["12", "12 თვით"], ["forever", "უვადოდ"]] as const;

export function UserControls({ id, isSelf, isAdmin, isActive, isPremium, talksPerDay }: { id: string; isSelf: boolean; isAdmin: boolean; isActive: boolean; isPremium: boolean; talksPerDay: number | null }) {
  const [period, setPeriod] = useState("1");
  const [talks, setTalks] = useState(String(talksPerDay ?? ""));
  const [password, setPassword] = useState<string | null>(null);
  const router = useRouter();
  const toast = useToast();
  const { busy, error, run } = useAction();

  async function update(body: object, message: string) {
    if (await run(() => api(`/api/admin/users/${id}`, { method: "PATCH", body }))) {
      toast(message);
      router.refresh();
    }
  }
  async function reset() {
    const result = await run(() => api<{ password: string }>(`/api/admin/users/${id}/password`));
    if (result) setPassword(result.password);
  }

  return (
    <div className="card space-y-5 p-5">
      <div>
        <p className="mb-2 font-medium">გეგმა</p>
        <div className="flex flex-wrap gap-2">
          <Select aria-label="პრემიუმის ვადა" value={period} onChange={(e) => setPeriod(e.target.value)} className="max-w-36">{PERIODS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select>
          <Button variant="secondary" disabled={busy} onClick={() => update({ premiumMonths: period === "forever" ? null : Number(period) }, "პრემიუმ გეგმა ჩაირთო")}>პრემიუმის ჩართვა</Button>
          {isPremium && <Button variant="ghost" disabled={busy} onClick={() => update({ premiumMonths: 0 }, "გეგმა უფასოზე გადავიდა")}>უფასოზე გადაყვანა</Button>}
        </div>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void update({ talksPerDay: talks ? Number(talks) : null }, "საუბრების ლიმიტი შეიცვალა");
        }}
      >
        <label htmlFor="talks" className="mb-2 block font-medium">AI საუბარი დღეში, მხოლოდ ამ მომხმარებლისთვის</label>
        <div className="flex flex-wrap items-center gap-2">
          <Input id="talks" type="number" min={1} max={50} value={talks} onChange={(e) => setTalks(e.target.value)} placeholder="გეგმით" className="max-w-36" />
          <Button type="submit" variant="secondary" disabled={busy}>შენახვა</Button>
        </div>
        <p className="mt-1 text-sm text-muted">ცარიელი ველი გეგმის ლიმიტს ტოვებს. გეგმაზე ნაკლები რიცხვი არაფერს ცვლის.</p>
      </form>
      {!isSelf && (
        <div>
          <p className="mb-2 font-medium">წვდომა</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" disabled={busy} onClick={() => update({ role: isAdmin ? "STUDENT" : "ADMIN" }, "უფლებები შეიცვალა")}>{isAdmin ? "ადმინის უფლების მოხსნა" : "ადმინად დანიშვნა"}</Button>
            <Button variant="secondary" disabled={busy} onClick={reset}>ახალი პაროლი</Button>
            <Button variant={isActive ? "danger" : "secondary"} disabled={busy} onClick={() => update({ isActive: !isActive }, isActive ? "ანგარიში შეჩერდა" : "ანგარიში აღდგა")}>{isActive ? "ანგარიშის შეჩერება" : "ანგარიშის აღდგენა"}</Button>
          </div>
        </div>
      )}
      {password && <Notice tone="saffron">ახალი პაროლი: <code className="font-bold select-all">{password}</code>. მეორედ არ გამოჩნდება, ამიტომ ახლავე გადაეცი მომხმარებელს.</Notice>}
      {error && <Notice tone="bad">{error.message}</Notice>}
    </div>
  );
}
