import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Truck, ChevronDown, ChevronUp, Plus,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Pickup, PickupItem } from "@shared/schema";
import PickupIntakeModal from "@/components/PickupIntakeModal";

// ─── Helpers ─────────────────────────────────────────────────────────────────
type PickupWithItems = Pickup & { items: PickupItem[] };

const SOURCE_LABELS: Record<string, string> = {
  phone: "Phone call",
  soft_block_form: "Soft-block form",
  walk_in: "Walk-in",
  referral: "Referral",
};
const STATUS_LABELS: Record<string, string> = {
  scheduled: "Scheduled",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
  no_show: "No show",
};
const STATUS_COLORS: Record<string, string> = {
  scheduled: "bg-blue-100 text-blue-800",
  in_progress: "bg-yellow-100 text-yellow-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  no_show: "bg-gray-100 text-gray-800",
};

// ─── Existing pickup card ─────────────────────────────────────────────────────
function PickupCard({ pickup }: { pickup: PickupWithItems }) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const statusMutation = useMutation({
    mutationFn: (status: string) =>
      apiRequest("PATCH", `/api/pickups/${pickup.id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pickups"] });
      queryClient.invalidateQueries({ queryKey: ["/api/calendar/unified"] });
      toast({ title: "Status updated" });
    },
    onError: () => toast({ title: "Failed to update status", variant: "destructive" }),
  });

  return (
    <Card className="overflow-hidden">
      <button
        type="button"
        className="w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-muted/30 transition-colors"
        onClick={() => setOpen((o) => !o)}
        data-testid={`button-pickup-toggle-${pickup.id}`}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium truncate">{pickup.customerName}</span>
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[pickup.status] ?? "bg-gray-100 text-gray-800"}`}
            >
              {STATUS_LABELS[pickup.status] ?? pickup.status}
            </span>
            <span className="text-xs text-muted-foreground">
              {SOURCE_LABELS[pickup.source] ?? pickup.source}
            </span>
          </div>
          <div className="text-sm text-muted-foreground mt-0.5">
            {pickup.scheduledDate} · {pickup.pickupAddressLine1}, {pickup.pickupCity}
          </div>
        </div>
        <div className="shrink-0 text-sm font-medium">${pickup.totalAmount}</div>
        {open ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
      </button>

      {open && (
        <CardContent className="pt-0 pb-4 border-t space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 pt-3 text-sm">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Phone</p>
              <p>{pickup.customerPhone}</p>
            </div>
            {pickup.customerEmail && (
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Email</p>
                <p>{pickup.customerEmail}</p>
              </div>
            )}
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Window</p>
              <p className="capitalize">{pickup.scheduledWindow}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Payment</p>
              <p className="capitalize">{pickup.paymentMethod?.replace(/_/g, " ")}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Total</p>
              <p>${pickup.totalAmount}</p>
            </div>
          </div>

          {pickup.items.length > 0 && (
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Items</p>
              <ul className="space-y-1 text-sm">
                {pickup.items.map((item) => (
                  <li key={item.id} className="flex gap-2">
                    <span className="capitalize">{item.itemType.replace(/_/g, " ")}</span>
                    <span className="text-muted-foreground capitalize">
                      ({item.size.replace(/_/g, " ")})
                    </span>
                    {item.conditionNotes && (
                      <span className="text-muted-foreground">— {item.conditionNotes}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {pickup.pickupNotes && (
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Pickup notes</p>
              <p className="text-sm">{pickup.pickupNotes}</p>
            </div>
          )}
          {pickup.internalNotes && (
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Internal notes</p>
              <p className="text-sm">{pickup.internalNotes}</p>
            </div>
          )}

          <div className="flex gap-2 flex-wrap pt-1">
            {Object.keys(STATUS_LABELS).map((s) => (
              <Button
                key={s}
                size="sm"
                variant={pickup.status === s ? "default" : "outline"}
                disabled={statusMutation.isPending || pickup.status === s}
                onClick={() => statusMutation.mutate(s)}
                data-testid={`button-status-${s}-${pickup.id}`}
              >
                {STATUS_LABELS[s]}
              </Button>
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
}

// ─── Main tab ────────────────────────────────────────────────────────────────
export default function PickupsTab() {
  const [modalOpen, setModalOpen] = useState(false);

  const { data: existingPickups = [], isLoading } = useQuery<PickupWithItems[]>({
    queryKey: ["/api/pickups"],
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Truck className="w-6 h-6 text-orange-500" />
          <div>
            <h2 className="text-2xl font-semibold">Pickups</h2>
            <p className="text-sm text-muted-foreground">
              Manual intake log for phone calls, walk-ins, and referrals.
            </p>
          </div>
        </div>
        <Button onClick={() => setModalOpen(true)} data-testid="button-new-pickup">
          <Plus className="w-4 h-4 mr-1" /> New pickup
        </Button>
      </div>

      {/* Pickups list */}
      <div className="space-y-2 max-w-3xl">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-medium">All pickups</h3>
          {existingPickups.length > 0 && (
            <Badge variant="secondary">{existingPickups.length}</Badge>
          )}
        </div>

        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : existingPickups.length === 0 ? (
          <p className="text-sm text-muted-foreground">No pickups recorded yet.</p>
        ) : (
          <div className="space-y-2">
            {existingPickups.map((p) => (
              <PickupCard key={p.id} pickup={p} />
            ))}
          </div>
        )}
      </div>

      <PickupIntakeModal open={modalOpen} onOpenChange={setModalOpen} />
    </div>
  );
}
