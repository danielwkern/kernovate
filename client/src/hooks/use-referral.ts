import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { AgencyReferral, InsertAgencyReferral, Agency } from "@shared/schema";

interface PickupSlot {
  date: string;
  day: string;
  slots: string[];
}

export function useAgencyLookup() {
  const lookup = async (email: string): Promise<{ found: boolean; agency?: Agency }> => {
    const response = await fetch(`/api/agency/lookup?email=${encodeURIComponent(email)}`);
    if (!response.ok) throw new Error("Failed to look up agency");
    return response.json();
  };
  return { lookup };
}

export function useReferralSlots(fulfillmentType: string = "delivery") {
  const serviceType = fulfillmentType === "warehouse_pickup" ? "warehouse_pickup" : "delivery";
  return useQuery<PickupSlot[]>({
    queryKey: ["/api/pickup/slots", serviceType],
    queryFn: async () => {
      const response = await fetch(`/api/pickup/slots?serviceType=${serviceType}`);
      if (!response.ok) throw new Error("Failed to fetch slots");
      return response.json();
    },
  });
}

export function useSubmitReferral() {
  return useMutation({
    mutationFn: async (data: Omit<InsertAgencyReferral, "confirmationNumber">) => {
      const response = await apiRequest("POST", "/api/referral", data);
      return response.json() as Promise<AgencyReferral>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/referral"] });
    },
  });
}

export function useReferralRequests() {
  return useQuery<AgencyReferral[]>({
    queryKey: ["/api/referral"],
    refetchInterval: 30000,
  });
}

export function useUpdateReferralStatus() {
  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const response = await apiRequest("PATCH", `/api/referral/${id}/status`, { status });
      return response.json() as Promise<AgencyReferral>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/referral"] });
    },
  });
}
