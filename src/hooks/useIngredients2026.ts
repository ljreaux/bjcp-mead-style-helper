import { useQuery } from "@tanstack/react-query";
import { fetchSharedIngredients } from "@/lib/mead2026/ingredients";

const baseUrl =
  import.meta.env.VITE_MEADTOOLS_API_URL || "https://meadtools.com";

export function useIngredients2026() {
  return useQuery({
    queryKey: ["ingredients", "2026", baseUrl],
    queryFn: ({ signal }) => fetchSharedIngredients(baseUrl, signal),
    staleTime: 15 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: false
  });
}
