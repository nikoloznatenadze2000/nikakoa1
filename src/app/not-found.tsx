import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-xl place-items-center px-5">
      <EmptyState title="გვერდი ვერ მოიძებნა" action={<ButtonLink href="/dashboard">მთავარზე დაბრუნება</ButtonLink>}>
        ბმული შეიძლება მოძველდა ან მისამართში შეცდომაა.
      </EmptyState>
    </main>
  );
}
