"use client";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui";

export default function AppError({ reset }: { error: Error; reset: () => void }) {
  return (
    <EmptyState title="გვერდი ვერ ჩაიტვირთა" action={<Button onClick={reset}>სცადე თავიდან</Button>}>
      შენი პროგრესი შენახულია. თუ პრობლემა მეორდება, სცადე რამდენიმე წუთში.
    </EmptyState>
  );
}
