import { useState } from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Calendar,
  Clock,
  MapPin,
  User,
  Phone,
  Mail,
  DollarSign,
  Package,
  Search,
  CheckCircle,
  XCircle,
  Truck,
  ArrowLeft,
  Loader2,
  Recycle,
  Building2,
  Boxes,
  CalendarDays,
  Lock,
  Unlock,
  Plus,
  Minus,
  X,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { usePickupRequests, useUpdatePickupStatus } from "@/hooks/use-pickup";
import { useReferralRequests, useUpdateReferralStatus } from "@/hooks/use-referral";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { PickupRequest, AgencyReferral, InventoryItem, BlockedSlot } from "@shared/schema";

type TabKey = "calendar" | "recycling" | "referrals" | "inventory" | "slots";

interface CalendarEvent {
  id: string;
  type: "recycling" | "delivery";
  title: string;
  date: string;
  time: string;
  status: string;
  address: string;
  confirmationNumber: string;
  details: unknown;
}

interface PickupSlot {
  date: string;
  day: string;
  slots: string[];
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function formatFullDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function getPickupItemsList(booking: PickupRequest): string[] {
  const items: string[] = [];
  if (booking.hasMattress) items.push(`${booking.mattressSize || ""} Mattress`.trim());
  if (booking.hasBoxSpring) items.push(`${booking.boxSpringSize || ""} Box Spring`.trim());
  if (booking.hasBedFrame) items.push(`${booking.bedFrameSize || ""} Bed Frame`.trim());
  if (booking.hasMattressTopper) items.push(`${booking.mattressTopperSize || ""} Mattress Topper`.trim());
  if (booking.hasAdjustableBase) items.push(`${booking.adjustableBaseSize || ""} Adjustable Base`.trim());
  return items;
}

function getReferralPieces(r: AgencyReferral): string {
  const parts: string[] = [];
  if (r.mattressTwin && r.mattressTwin > 0) parts.push(`${r.mattressTwin} Twin M`);
  if (r.mattressFull && r.mattressFull > 0) parts.push(`${r.mattressFull} Full M`);
  if (r.mattressQueen && r.mattressQueen > 0) parts.push(`${r.mattressQueen} Queen M`);
  if (r.mattressKing && r.mattressKing > 0) parts.push(`${r.mattressKing} King M`);
  if (r.boxspringTwin && r.boxspringTwin > 0) parts.push(`${r.boxspringTwin} Twin BS`);
  if (r.boxspringFull && r.boxspringFull > 0) parts.push(`${r.boxspringFull} Full BS`);
  if (r.boxspringQueen && r.boxspringQueen > 0) parts.push(`${r.boxspringQueen} Queen BS`);
  if (r.boxspringKing && r.boxspringKing > 0) parts.push(`${r.boxspringKing} King BS`);
  return parts.join(", ") || "None";
}

function getReferralAddons(r: AgencyReferral): string[] {
  const addons: string[] = [];
  if (r.addonSmallMove) addons.push("Small Move");
  if (r.addonEvictionRescue) addons.push("Eviction Rescue");
  if (r.addonApplianceHookup) addons.push("Appliance Hookup");
  if (r.addonBareBoneToolkit) addons.push("Bare Bone Toolkit");
  return addons;
}

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case "upcoming":
      return (
        <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-200 no-default-hover-elevate no-default-active-elevate">
          <Truck className="w-3 h-3 mr-1" />
          Upcoming
        </Badge>
      );
    case "completed":
      return (
        <Badge variant="outline" className="bg-green-100 text-green-700 border-green-200 no-default-hover-elevate no-default-active-elevate">
          <CheckCircle className="w-3 h-3 mr-1" />
          Completed
        </Badge>
      );
    case "cancelled":
      return (
        <Badge variant="outline" className="bg-red-100 text-red-700 border-red-200 no-default-hover-elevate no-default-active-elevate">
          <XCircle className="w-3 h-3 mr-1" />
          Cancelled
        </Badge>
      );
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

function PaymentBadge({ status }: { status: string }) {
  if (status === "paid") {
    return (
      <Badge variant="outline" className="bg-green-100 text-green-700 border-green-200 no-default-hover-elevate no-default-active-elevate">
        <DollarSign className="w-3 h-3 mr-1" />
        Paid
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="bg-yellow-100 text-yellow-700 border-yellow-200 no-default-hover-elevate no-default-active-elevate">
      <DollarSign className="w-3 h-3 mr-1" />
      Pending
    </Badge>
  );
}

function CalendarTab() {
  const [typeFilter, setTypeFilter] = useState<"all" | "recycling" | "delivery">("all");
  const { data: events = [], isLoading } = useQuery<CalendarEvent[]>({
    queryKey: ["/api/calendar/unified"],
  });

  const filtered = events.filter((e) => typeFilter === "all" || e.type === typeFilter);
  const grouped = filtered.reduce<Record<string, CalendarEvent[]>>((acc, evt) => {
    if (!acc[evt.date]) acc[evt.date] = [];
    acc[evt.date].push(evt);
    return acc;
  }, {});
  const sortedDates = Object.keys(grouped).sort();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-[#FF6B35] animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" data-testid="calendar-filters">
        {(["all", "recycling", "delivery"] as const).map((f) => (
          <Button
            key={f}
            variant={typeFilter === f ? "default" : "outline"}
            size="sm"
            onClick={() => setTypeFilter(f)}
            className={typeFilter === f ? "bg-[#FF6B35] border-[#FF6B35] text-white" : "bg-white text-slate-700 border-slate-300"}
            data-testid={`button-filter-${f}`}
          >
            {f === "all" ? "All Events" : f === "recycling" ? "Recycling Only" : "Deliveries Only"}
          </Button>
        ))}
      </div>

      {sortedDates.length === 0 && (
        <Card className="p-8 text-center bg-white">
          <CalendarDays className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">No events found</p>
        </Card>
      )}

      {sortedDates.map((date) => (
        <div key={date} className="space-y-2">
          <h3 className="text-sm font-semibold text-white/80 uppercase tracking-wider px-1">
            {formatFullDate(date)}
          </h3>
          <div className="space-y-2">
            {grouped[date].map((evt) => (
              <Card
                key={evt.id}
                className={`p-4 bg-white border-l-4 ${evt.type === "recycling" ? "border-l-[#FF6B35]" : "border-l-blue-500"}`}
                data-testid={`card-event-${evt.id}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="outline"
                        className={`no-default-hover-elevate no-default-active-elevate ${evt.type === "recycling" ? "bg-orange-100 text-orange-700 border-orange-200" : "bg-blue-100 text-blue-700 border-blue-200"}`}
                      >
                        {evt.type === "recycling" ? <Recycle className="w-3 h-3 mr-1" /> : <Building2 className="w-3 h-3 mr-1" />}
                        {evt.type === "recycling" ? "Recycling" : "Delivery"}
                      </Badge>
                      <StatusBadge status={evt.status} />
                    </div>
                    <p className="font-semibold text-slate-800 truncate">{evt.title}</p>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {evt.time}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {evt.address}
                      </span>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-slate-400">{evt.confirmationNumber}</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function RecyclingTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedBooking, setSelectedBooking] = useState<PickupRequest | null>(null);

  const { data: bookings = [], isLoading } = usePickupRequests();
  const updateStatus = useUpdatePickupStatus();

  const filteredBookings = bookings.filter((booking) => {
    const matchesSearch =
      booking.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.confirmationNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.address1.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || booking.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleStatusUpdate = async (id: number, status: "completed" | "cancelled") => {
    await updateStatus.mutateAsync({ id, status });
    if (selectedBooking && selectedBooking.id === id) {
      setSelectedBooking({ ...selectedBooking, status });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-[#FF6B35] animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Card className="p-4 bg-white">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Search by name, ID, or address..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              data-testid="input-search-recycling"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {(["all", "upcoming", "completed", "cancelled"] as const).map((s) => (
              <Button
                key={s}
                variant={statusFilter === s ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter(s)}
                className={statusFilter === s ? "bg-[#FF6B35] border-[#FF6B35] text-white" : "bg-white text-slate-700 border-slate-300"}
                data-testid={`button-filter-recycling-${s}`}
              >
                {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
              </Button>
            ))}
          </div>
        </div>
      </Card>

      <Card className="bg-white overflow-visible">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-3">Confirmation</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-3 hidden md:table-cell">Customer</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-3">Date/Time</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-3 hidden lg:table-cell">Items</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-3">Status</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-3 hidden sm:table-cell">Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBookings.map((booking) => (
                <tr
                  key={booking.id}
                  className="hover:bg-slate-50 cursor-pointer transition-colors"
                  onClick={() => setSelectedBooking(booking)}
                  data-testid={`row-pickup-${booking.confirmationNumber}`}
                >
                  <td className="px-4 py-3">
                    <p className="font-mono text-sm font-medium text-slate-800">{booking.confirmationNumber}</p>
                    <p className="text-xs text-slate-500 md:hidden">{booking.fullName}</p>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <p className="text-sm font-medium text-slate-800">{booking.fullName}</p>
                    <p className="text-xs text-slate-500">{booking.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm text-slate-800">{formatDate(booking.scheduledDate)}</p>
                    <p className="text-xs text-slate-500">{booking.scheduledTime}</p>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <div className="flex flex-wrap gap-1">
                      {getPickupItemsList(booking).map((item, idx) => (
                        <span key={idx} className="inline-block px-2 py-0.5 bg-slate-100 rounded text-xs text-slate-600">{item}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={booking.status} /></td>
                  <td className="px-4 py-3 hidden sm:table-cell"><PaymentBadge status={booking.paymentStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredBookings.length === 0 && (
          <div className="p-12 text-center">
            <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">No pickups found</p>
          </div>
        )}
      </Card>

      {selectedBooking && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4" onClick={() => setSelectedBooking(null)}>
          <Card className="max-w-lg w-full max-h-[90vh] overflow-y-auto bg-white" onClick={(e) => e.stopPropagation()}>
            <div className="p-5 border-b border-slate-200 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-slate-800">Pickup Details</h2>
                <p className="text-sm text-slate-500 font-mono">{selectedBooking.confirmationNumber}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setSelectedBooking(null)} data-testid="button-close-pickup-modal">
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Customer</p>
                <div className="space-y-1 text-sm text-slate-700">
                  <div className="flex items-center gap-2"><User className="w-4 h-4 text-slate-400" />{selectedBooking.fullName}</div>
                  <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-slate-400" />{selectedBooking.email}</div>
                  <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-slate-400" />{selectedBooking.phone}</div>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Address</p>
                <div className="flex items-start gap-2 text-sm text-slate-700">
                  <MapPin className="w-4 h-4 text-slate-400 mt-0.5" />
                  <div>
                    <p>{selectedBooking.address1}</p>
                    {selectedBooking.address2 && <p>{selectedBooking.address2}</p>}
                    <p>{selectedBooking.city}, {selectedBooking.state} {selectedBooking.zip}</p>
                    {selectedBooking.instructions && <p className="text-slate-500 mt-1">Note: {selectedBooking.instructions}</p>}
                  </div>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Schedule</p>
                <div className="flex items-center gap-4 text-sm text-slate-700">
                  <span className="flex items-center gap-1"><Calendar className="w-4 h-4 text-slate-400" />{formatDate(selectedBooking.scheduledDate)}</span>
                  <span className="flex items-center gap-1"><Clock className="w-4 h-4 text-slate-400" />{selectedBooking.scheduledTime}</span>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Items</p>
                <div className="flex flex-wrap gap-2">
                  {getPickupItemsList(selectedBooking).map((item, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 rounded-md text-sm text-slate-700">
                      <Package className="w-3 h-3" />{item}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Payment</p>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-slate-800">${selectedBooking.amount}.00</span>
                    <PaymentBadge status={selectedBooking.paymentStatus} />
                  </div>
                </div>
                <StatusBadge status={selectedBooking.status} />
              </div>
            </div>
            <div className="p-5 border-t border-slate-200 flex gap-3 flex-wrap">
              {selectedBooking.status === "upcoming" && (
                <>
                  <Button
                    className="flex-1 bg-green-600 text-white border-green-600"
                    onClick={() => handleStatusUpdate(selectedBooking.id, "completed")}
                    disabled={updateStatus.isPending}
                    data-testid="button-mark-complete"
                  >
                    {updateStatus.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                    Mark Complete
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 text-red-600 border-red-300"
                    onClick={() => handleStatusUpdate(selectedBooking.id, "cancelled")}
                    disabled={updateStatus.isPending}
                    data-testid="button-cancel-pickup"
                  >
                    <XCircle className="w-4 h-4 mr-2" />Cancel
                  </Button>
                </>
              )}
              <Button variant="ghost" onClick={() => setSelectedBooking(null)} data-testid="button-close-pickup-detail">Close</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

function ReferralsTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedReferral, setSelectedReferral] = useState<AgencyReferral | null>(null);

  const { data: referrals = [], isLoading } = useReferralRequests();
  const updateStatus = useUpdateReferralStatus();

  const filteredReferrals = referrals.filter((r) => {
    const matchesSearch =
      r.agencyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.confirmationNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleStatusUpdate = async (id: number, status: "completed" | "cancelled") => {
    await updateStatus.mutateAsync({ id, status });
    if (selectedReferral && selectedReferral.id === id) {
      setSelectedReferral({ ...selectedReferral, status });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-[#FF6B35] animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Card className="p-4 bg-white">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Search by agency, client, or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              data-testid="input-search-referrals"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {(["all", "upcoming", "completed", "cancelled"] as const).map((s) => (
              <Button
                key={s}
                variant={statusFilter === s ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter(s)}
                className={statusFilter === s ? "bg-[#FF6B35] border-[#FF6B35] text-white" : "bg-white text-slate-700 border-slate-300"}
                data-testid={`button-filter-referral-${s}`}
              >
                {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
              </Button>
            ))}
          </div>
        </div>
      </Card>

      <Card className="bg-white overflow-visible">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-3">Confirmation</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-3 hidden md:table-cell">Agency</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-3">Client</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-3 hidden lg:table-cell">Date/Time</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-3 hidden xl:table-cell">Pieces</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredReferrals.map((r) => (
                <tr
                  key={r.id}
                  className="hover:bg-slate-50 cursor-pointer transition-colors"
                  onClick={() => setSelectedReferral(r)}
                  data-testid={`row-referral-${r.confirmationNumber}`}
                >
                  <td className="px-4 py-3">
                    <p className="font-mono text-sm font-medium text-slate-800">{r.confirmationNumber}</p>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <p className="text-sm font-medium text-slate-800">{r.agencyName}</p>
                    <p className="text-xs text-slate-500">{r.agencyEmail}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-slate-800">{r.clientName}</p>
                    <p className="text-xs text-slate-500 md:hidden">{r.agencyName}</p>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <p className="text-sm text-slate-800">{formatDate(r.scheduledDate)}</p>
                    <p className="text-xs text-slate-500">{r.scheduledTime}</p>
                  </td>
                  <td className="px-4 py-3 hidden xl:table-cell">
                    <p className="text-xs text-slate-600 max-w-[200px] truncate">{getReferralPieces(r)}</p>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredReferrals.length === 0 && (
          <div className="p-12 text-center">
            <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">No referrals found</p>
          </div>
        )}
      </Card>

      {selectedReferral && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4" onClick={() => setSelectedReferral(null)}>
          <Card className="max-w-lg w-full max-h-[90vh] overflow-y-auto bg-white" onClick={(e) => e.stopPropagation()}>
            <div className="p-5 border-b border-slate-200 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-slate-800">Referral Details</h2>
                <p className="text-sm text-slate-500 font-mono">{selectedReferral.confirmationNumber}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setSelectedReferral(null)} data-testid="button-close-referral-modal">
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Agency</p>
                <div className="space-y-1 text-sm text-slate-700">
                  <div className="flex items-center gap-2"><Building2 className="w-4 h-4 text-slate-400" />{selectedReferral.agencyName}</div>
                  <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-slate-400" />{selectedReferral.agencyEmail}</div>
                  <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-slate-400" />{selectedReferral.agencyPhone}</div>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Client & Address</p>
                <div className="space-y-1 text-sm text-slate-700">
                  <div className="flex items-center gap-2"><User className="w-4 h-4 text-slate-400" />{selectedReferral.clientName}</div>
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-slate-400 mt-0.5" />
                    <div>
                      <p>{selectedReferral.address1}</p>
                      {selectedReferral.address2 && <p>{selectedReferral.address2}</p>}
                      <p>{selectedReferral.city}, {selectedReferral.state} {selectedReferral.zip}</p>
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Schedule</p>
                <div className="flex items-center gap-4 text-sm text-slate-700">
                  <span className="flex items-center gap-1"><Calendar className="w-4 h-4 text-slate-400" />{formatDate(selectedReferral.scheduledDate)}</span>
                  <span className="flex items-center gap-1"><Clock className="w-4 h-4 text-slate-400" />{selectedReferral.scheduledTime}</span>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Pieces</p>
                <p className="text-sm text-slate-700">{getReferralPieces(selectedReferral)}</p>
              </div>
              {getReferralAddons(selectedReferral).length > 0 && (
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Add-ons</p>
                  <div className="flex flex-wrap gap-2">
                    {getReferralAddons(selectedReferral).map((addon, idx) => (
                      <Badge key={idx} variant="secondary" className="no-default-hover-elevate no-default-active-elevate">{addon}</Badge>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Payment</p>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-slate-800">${selectedReferral.amount}.00</span>
                    <PaymentBadge status={selectedReferral.paymentStatus} />
                  </div>
                </div>
                <StatusBadge status={selectedReferral.status} />
              </div>
            </div>
            <div className="p-5 border-t border-slate-200 flex gap-3 flex-wrap">
              {selectedReferral.status === "upcoming" && (
                <>
                  <Button
                    className="flex-1 bg-green-600 text-white border-green-600"
                    onClick={() => handleStatusUpdate(selectedReferral.id, "completed")}
                    disabled={updateStatus.isPending}
                    data-testid="button-mark-referral-complete"
                  >
                    {updateStatus.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                    Mark Complete
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 text-red-600 border-red-300"
                    onClick={() => handleStatusUpdate(selectedReferral.id, "cancelled")}
                    disabled={updateStatus.isPending}
                    data-testid="button-cancel-referral"
                  >
                    <XCircle className="w-4 h-4 mr-2" />Cancel
                  </Button>
                </>
              )}
              <Button variant="ghost" onClick={() => setSelectedReferral(null)} data-testid="button-close-referral-detail">Close</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

function InventoryTab() {
  const { data: items = [], isLoading } = useQuery<InventoryItem[]>({
    queryKey: ["/api/inventory"],
  });

  const adjustMutation = useMutation({
    mutationFn: async (payload: { itemType: string; size: string; condition: string; delta: number }) => {
      const response = await apiRequest("POST", "/api/inventory/adjust", payload);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
    },
  });

  const rehomeItems = items.filter((i) => i.condition === "rehome_ready");
  const recycleItems = items.filter((i) => i.condition === "to_recycle");
  const totalRehome = rehomeItems.reduce((sum, i) => sum + i.quantity, 0);
  const totalRecycle = recycleItems.reduce((sum, i) => sum + i.quantity, 0);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-[#FF6B35] animate-spin" />
      </div>
    );
  }

  const renderSection = (title: string, sectionItems: InventoryItem[], accentColor: string) => (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold text-white flex items-center gap-2">
        {title}
        <Badge variant="outline" className="bg-white/10 text-white border-white/20 no-default-hover-elevate no-default-active-elevate">
          {sectionItems.reduce((sum, i) => sum + i.quantity, 0)} total
        </Badge>
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {sectionItems.map((item) => (
          <Card key={item.id} className="p-4 bg-white" data-testid={`card-inventory-${item.id}`}>
            <div className="flex items-center justify-between gap-2 mb-2">
              <div>
                <p className="font-semibold text-slate-800 capitalize">{item.itemType}</p>
                <p className="text-sm text-slate-500 capitalize">{item.size}</p>
              </div>
              <span className={`text-2xl font-bold ${accentColor}`}>{item.quantity}</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => adjustMutation.mutate({ itemType: item.itemType, size: item.size, condition: item.condition, delta: -1 })}
                disabled={adjustMutation.isPending || item.quantity <= 0}
                data-testid={`button-decrease-${item.id}`}
              >
                <Minus className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => adjustMutation.mutate({ itemType: item.itemType, size: item.size, condition: item.condition, delta: 1 })}
                disabled={adjustMutation.isPending}
                data-testid={`button-increase-${item.id}`}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </Card>
        ))}
        {sectionItems.length === 0 && (
          <Card className="p-8 text-center bg-white col-span-full">
            <Boxes className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-slate-500 text-sm">No items in this category</p>
          </Card>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <Card className="p-4 bg-white" data-testid="stat-rehome-total">
          <p className="text-sm text-slate-500">Ready to Re-home</p>
          <p className="text-3xl font-bold text-green-600">{totalRehome}</p>
        </Card>
        <Card className="p-4 bg-white" data-testid="stat-recycle-total">
          <p className="text-sm text-slate-500">To Be Recycled</p>
          <p className="text-3xl font-bold text-[#FF6B35]">{totalRecycle}</p>
        </Card>
      </div>
      {renderSection("Ready to Re-home", rehomeItems, "text-green-600")}
      {renderSection("To Be Recycled", recycleItems, "text-[#FF6B35]")}
    </div>
  );
}

function SlotsTab() {
  const [blockReason, setBlockReason] = useState("");

  const { data: blockedSlots = [], isLoading: loadingBlocked } = useQuery<BlockedSlot[]>({
    queryKey: ["/api/slots/blocked"],
  });

  const { data: availableSlots = [], isLoading: loadingSlots } = useQuery<PickupSlot[]>({
    queryKey: ["/api/pickup/slots"],
  });

  const blockMutation = useMutation({
    mutationFn: async (payload: { date: string; time: string; reason?: string }) => {
      const response = await apiRequest("POST", "/api/slots/block", payload);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/slots/blocked"] });
      queryClient.invalidateQueries({ queryKey: ["/api/pickup/slots"] });
      setBlockReason("");
    },
  });

  const unblockMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("DELETE", `/api/slots/block/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/slots/blocked"] });
      queryClient.invalidateQueries({ queryKey: ["/api/pickup/slots"] });
    },
  });

  const allTimeSlots = ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM"];

  const today = new Date();
  const businessDays: { date: string; day: string }[] = [];
  let daysAdded = 0;
  const tempDate = new Date(today);
  while (daysAdded < 5) {
    tempDate.setDate(tempDate.getDate() + 1);
    const dow = tempDate.getDay();
    if (dow === 0 || dow === 6) continue;
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    businessDays.push({
      date: tempDate.toISOString().split("T")[0],
      day: dayNames[dow],
    });
    daysAdded++;
  }

  if (loadingBlocked || loadingSlots) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-[#FF6B35] animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Card className="p-4 bg-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <Input
            placeholder="Reason for blocking (optional)"
            value={blockReason}
            onChange={(e) => setBlockReason(e.target.value)}
            className="flex-1"
            data-testid="input-block-reason"
          />
          <p className="text-sm text-slate-500">Click a green slot to block it</p>
        </div>
      </Card>

      <div className="space-y-4">
        {businessDays.map((bd) => {
          const availableDay = availableSlots.find((s) => s.date === bd.date);
          const availableTimes = availableDay?.slots || [];

          return (
            <Card key={bd.date} className="p-4 bg-white" data-testid={`card-day-${bd.date}`}>
              <h4 className="font-semibold text-slate-800 mb-3">
                {bd.day}, {formatDate(bd.date)}
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {allTimeSlots.map((time) => {
                  const blockedSlot = blockedSlots.find((b) => b.date === bd.date && b.time === time);
                  const isAvailable = availableTimes.includes(time);
                  const isBlocked = !!blockedSlot;

                  return (
                    <button
                      key={time}
                      className={`relative flex flex-col items-center gap-1 p-3 rounded-md text-sm font-medium transition-colors ${
                        isBlocked
                          ? "bg-red-100 text-red-700 border border-red-200"
                          : isAvailable
                            ? "bg-green-100 text-green-700 border border-green-200"
                            : "bg-slate-100 text-slate-400 border border-slate-200"
                      }`}
                      onClick={() => {
                        if (isBlocked && blockedSlot) {
                          unblockMutation.mutate(blockedSlot.id);
                        } else if (isAvailable || !isBlocked) {
                          blockMutation.mutate({ date: bd.date, time, reason: blockReason || undefined });
                        }
                      }}
                      disabled={blockMutation.isPending || unblockMutation.isPending}
                      data-testid={`button-slot-${bd.date}-${time.replace(/\s/g, "-")}`}
                    >
                      {isBlocked ? <Lock className="w-4 h-4" /> : isAvailable ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                      {time}
                      {isBlocked && blockedSlot?.reason && (
                        <span className="text-xs text-red-500 truncate max-w-full">{blockedSlot.reason}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

const tabs: { key: TabKey; label: string; icon: typeof Calendar }[] = [
  { key: "calendar", label: "Calendar", icon: CalendarDays },
  { key: "recycling", label: "Recycling", icon: Recycle },
  { key: "referrals", label: "Referrals", icon: Building2 },
  { key: "inventory", label: "Inventory", icon: Boxes },
  { key: "slots", label: "Slots", icon: Shield },
];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<TabKey>("calendar");
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900 flex flex-col overflow-hidden">
      <header className="bg-[#1B2A4A] border-b border-white/10 px-4 py-3 flex items-center justify-between gap-3 flex-wrap shrink-0">
        <div className="flex items-center gap-3">
          <Link href="/" data-testid="link-back-to-site">
            <Button variant="ghost" size="icon" className="text-white/70">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight" data-testid="text-dashboard-title">
              Kernovate Command Center
            </h1>
            <p className="text-xs text-white/50" data-testid="text-current-date">{today}</p>
          </div>
        </div>
      </header>

      <nav className="bg-[#1B2A4A] border-b border-white/10 px-2 shrink-0 overflow-x-auto" data-testid="nav-tabs">
        <div className="flex gap-1 min-w-max">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors rounded-t-md ${
                  isActive
                    ? "bg-slate-900 text-[#FF6B35] border-b-2 border-[#FF6B35]"
                    : "text-white/60 hover:text-white/90"
                }`}
                data-testid={`tab-${tab.key}`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-900">
        <div className="max-w-7xl mx-auto">
          {activeTab === "calendar" && <CalendarTab />}
          {activeTab === "recycling" && <RecyclingTab />}
          {activeTab === "referrals" && <ReferralsTab />}
          {activeTab === "inventory" && <InventoryTab />}
          {activeTab === "slots" && <SlotsTab />}
        </div>
      </main>
    </div>
  );
}