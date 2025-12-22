import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useMetrics() {
  return useQuery({
    queryKey: [api.metrics.get.path],
    queryFn: async () => {
      const res = await fetch(api.metrics.get.path);
      if (!res.ok) throw new Error("Failed to fetch metrics");
      // Validate with Zod schema from routes
      return api.metrics.get.responses[200].parse(await res.json());
    },
  });
}
