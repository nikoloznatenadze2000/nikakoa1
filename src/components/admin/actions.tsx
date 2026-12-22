"use client";

import { useRouter } from "next/navigation";
import { useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { api, type ApiError } from "@/lib/api";
import { useAction } from "@/lib/use-action";

export function PublishToggle({ resource, id, published }: { resource: string; id: string; published: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const { busy, run } = useAction();
  const toggle = () =>
    run(async () => {
      try {
        await api(`/api/admin/content/${resource}/${id}`, { method: "PATCH", body: { isPublished: !published } });
        toast(published ? "მასალა დამალულია" : "მასალა გამოქვეყნდა");
        router.refresh();
      } catch (e) {
        toast((e as ApiError).message, "bad");
      }
    });
  return (
    <button type="button" role="switch" aria-checked={published} aria-label="გამოქვეყნება" disabled={busy} onClick={toggle} className="inline-flex min-h-11 items-center gap-2 text-sm font-medium whitespace-nowrap disabled:opacity-50">
      <span aria-hidden className={`relative h-6 w-10 rounded-full transition-colors ${published ? "bg-good" : "bg-control"}`}>
        <span className={`absolute top-1 size-4 rounded-full bg-surface transition-[left] ${published ? "left-5" : "left-1"}`} />
      </span>
      {published ? "ჩანს" : "დამალულია"}
    </button>
  );
}

/** Asks in our own dialog before anything is removed for good. */
export function DeleteButton({ path, question, after, children = "წაშლა" }: { path: string; question: string; after?: string; children?: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const toast = useToast();
  const { busy, error, run, clear } = useAction();
  async function remove() {
    if (await run(() => api(path, { method: "DELETE" }))) {
      dialog.current?.close();
      toast("წაშლილია");
      if (after) router.push(after);
      router.refresh();
    }
  }
  return (
    <>
      <Button variant="danger" size="sm" onClick={() => { clear(); dialog.current?.showModal(); }}>{children}</Button>
      <dialog ref={dialog} aria-label="წაშლის დადასტურება" className="card m-auto w-[min(92vw,440px)] p-6 text-ink backdrop:bg-black/50">
        <p className="text-lg font-semibold">{question}</p>
        <p className="mt-2 text-muted">ამ მოქმედებას ვერ დააბრუნებ.</p>
        {error && <p role="alert" className="mt-3 text-bad">{error.message}</p>}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={() => dialog.current?.close()}>გაუქმება</Button>
          <Button variant="danger" busy={busy} onClick={remove}>წაშლა</Button>
        </div>
      </dialog>
    </>
  );
}
