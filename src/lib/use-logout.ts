import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/toast";
import { api, type ApiError } from "./api";

export function useLogout() {
  const router = useRouter();
  const toast = useToast();
  return async () => {
    try {
      await api("/api/auth/logout");
      router.replace("/login");
      router.refresh();
    } catch (error) {
      toast((error as ApiError).message, "bad");
    }
  };
}
