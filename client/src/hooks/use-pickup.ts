import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { PickupRequest, InsertPickupRequest } from "@shared/schema";

interface PickupSlot {
  date: string;
  day: string;
  slots: string[];
}

export function usePickupSlots() {
  return useQuery<PickupSlot[]>({
    queryKey: ["/api/pickup/slots"],
  });
}

export function usePickupRequests() {
  return useQuery<PickupRequest[]>({
    queryKey: ["/api/pickup"],
  });
}

export function useSubmitPickup() {
  return useMutation({
    mutationFn: async (data: Omit<InsertPickupRequest, "confirmationNumber">) => {
      const response = await apiRequest("POST", "/api/pickup", data);
      return response.json() as Promise<PickupRequest>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pickup"] });
    },
  });
}

export function useUpdatePickupStatus() {
  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const response = await apiRequest("PATCH", `/api/pickup/${id}/status`, { status });
      return response.json() as Promise<PickupRequest>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pickup"] });
    },
  });
}
