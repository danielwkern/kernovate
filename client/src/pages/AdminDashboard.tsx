import { useState, useEffect, useMemo, useCallback } from "react";
import { Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import type { DateSelectArg, EventClickArg, DatesSetArg } from "@fullcalendar/core";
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
  Plus,
  Minus,
  X,
  Ban,
  CalendarOff,
  Repeat,
  Trash2,
  ChevronRight,
  Key,
  FileText,
  AlertTriangle,
  Users,
  Shield,
  CreditCard,
  Receipt,
  Warehouse,
  Weight,
  ClipboardList,
  Scale,
  Newspaper,
  Pencil,
  ExternalLink,
  Award,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { usePickupRequests, useUpdatePickupStatus } from "@/hooks/use-pickup";
import { useReferralRequests, useUpdateReferralStatus } from "@/hooks/use-referral";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import type { PickupRequest, AgencyReferral, InventoryItem, BlockedSlot, WarehouseIntake, NewsItem, Pickup, PickupItem, RecyclingCertificate } from "@shared/schema";
import WarehouseIntakeTab from "@/components/WarehouseIntakeTab";

import PickupIntakeModal from "@/components/PickupIntakeModal";
import FinancialStats from "@/components/FinancialStats";
import BillingManager from "@/pages/BillingManager";

interface ImpactStats {
  lifetimeTonnageDiverted: number;
  totalWeightLbs: number;
  totalHouseholdsHelped: number;
  totalItemsProcessed: number;
  bedsDelivered: number;
  totalReferrals: number;
  totalPickups: number;
  totalIntakes: number;
}

type TabKey = "calendar" | "recycling" | "referrals" | "warehouse" | "billing" | "news" | "settings";

interface CalendarEvent {
  id: string;
  type: "recycling" | "dropoff" | "delivery" | "agency_pickup";
  title: string;
  date: string;
  time: string;
  status: string;
  address: string;
  confirmationNumber: string;
  details: any;
}

const CHICAGO_TZ = "America/Chicago";

function formatDate(dateStr: string) {
  return new Date(dateStr + "T12:00:00").toLocaleDateString("en-US", {
    timeZone: CHICAGO_TZ,
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function formatFullDate(dateStr: string) {
  return new Date(dateStr + "T12:00:00").toLocaleDateString("en-US", {
    timeZone: CHICAGO_TZ,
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

function getReferralPiecesCompact(r: any): string {
  const parts: string[] = [];
  const total = (t: number, f: number, q: number, k: number) => {
    if (t > 0) parts.push(`${t}T`);
    if (f > 0) parts.push(`${f}F`);
    if (q > 0) parts.push(`${q}Q`);
    if (k > 0) parts.push(`${k}K`);
  };
  total(r.mattressTwin || 0, r.mattressFull || 0, r.mattressQueen || 0, r.mattressKing || 0);
  const bsParts: string[] = [];
  if ((r.boxspringTwin || 0) > 0) bsParts.push(`${r.boxspringTwin}T-BS`);
  if ((r.boxspringFull || 0) > 0) bsParts.push(`${r.boxspringFull}F-BS`);
  if ((r.boxspringQueen || 0) > 0) bsParts.push(`${r.boxspringQueen}Q-BS`);
  if ((r.boxspringKing || 0) > 0) bsParts.push(`${r.boxspringKing}K-BS`);
  return [...parts, ...bsParts].join(", ") || "0 pcs";
}

function normalizeTimeStr(timeStr: string): string {
  // Handle range strings like "9-10 AM", "11 AM-12 PM" by extracting just the start time.
  // Pattern: optional start hour with optional meridiem, dash, end hour with meridiem
  // e.g. "9-10 AM" → "9 AM", "11 AM-12 PM" → "11 AM", "9:00 AM" → "9:00 AM" (unchanged)
  const rangeMatch = timeStr.match(/^(\d+)(?::(\d+))?\s*(AM|PM)?\s*-\s*\d+/i);
  if (rangeMatch) {
    const hour = rangeMatch[1];
    const minute = rangeMatch[2] || null;
    const startMeridiem = rangeMatch[3];
    // If the start side has no meridiem, get meridiem from the end side (e.g. "9-10 AM")
    const endMeridiemMatch = timeStr.match(/-\s*\d+(?::\d+)?\s*(AM|PM)/i);
    const meridiem = startMeridiem || (endMeridiemMatch ? endMeridiemMatch[1] : "");
    return minute ? `${hour}:${minute} ${meridiem}` : `${hour}:00 ${meridiem}`;
  }
  return timeStr;
}

function parseTimeToDate(dateStr: string, timeStr: string): Date {
  const normalized = normalizeTimeStr(timeStr);
  const [timePart, rawMeridiem] = normalized.split(" ");
  const meridiem = rawMeridiem?.toUpperCase();
  const [hourStr, minuteStr] = timePart.split(":");
  let hour = parseInt(hourStr);
  const minute = parseInt(minuteStr);
  if (meridiem === "PM" && hour !== 12) hour += 12;
  if (meridiem === "AM" && hour === 12) hour = 0;
  // Build as an explicit local-time string — FullCalendar renders in browser local time.
  // T12:00:00 on the date anchors us safely within the Chicago calendar day (avoids UTC bleed).
  const hh = String(hour).padStart(2, "0");
  const mm = String(minute).padStart(2, "0");
  return new Date(`${dateStr}T${hh}:${mm}:00`);
}

function getItemCount(details: any): number {
  let count = 0;
  if (details.hasMattress) count++;
  if (details.hasBoxSpring) count++;
  if (details.hasBedFrame) count++;
  if (details.hasMattressTopper) count++;
  if (details.hasAdjustableBase) count++;
  return count;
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
    case "delivered":
      return (
        <Badge variant="outline" className="bg-purple-100 text-purple-700 border-purple-200 no-default-hover-elevate no-default-active-elevate">
          <Truck className="w-3 h-3 mr-1" />
          Delivered
        </Badge>
      );
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

function PaymentBadge({ status }: { status: string }) {
  if (status === "paid") {
    return (
      <Badge variant="outline" className="bg-green-100 text-green-700 border-green-200 no-default-hover-elevate no-default-active-elevate" data-testid={`badge-payment-${status}`}>
        <DollarSign className="w-3 h-3 mr-1" />
        Paid
      </Badge>
    );
  }
  if (status === "pending_invoice") {
    return (
      <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-200 no-default-hover-elevate no-default-active-elevate" data-testid={`badge-payment-${status}`}>
        <Receipt className="w-3 h-3 mr-1" />
        Pending Invoice
      </Badge>
    );
  }
  if (status === "waiver_pending_review") {
    return (
      <Badge variant="outline" className="bg-purple-100 text-purple-700 border-purple-200 no-default-hover-elevate no-default-active-elevate" data-testid={`badge-payment-${status}`}>
        <Shield className="w-3 h-3 mr-1" />
        Waiver Pending
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="bg-yellow-100 text-yellow-700 border-yellow-200 no-default-hover-elevate no-default-active-elevate" data-testid={`badge-payment-${status}`}>
      <DollarSign className="w-3 h-3 mr-1" />
      Pending
    </Badge>
  );
}

function FundingSourceBadge({ source }: { source: string }) {
  switch (source) {
    case "credit_card":
      return (
        <Badge variant="outline" className="bg-slate-100 text-slate-700 border-slate-200 no-default-hover-elevate no-default-active-elevate" data-testid="badge-funding-credit-card">
          <CreditCard className="w-3 h-3 mr-1" />
          Credit/Debit
        </Badge>
      );
    case "agency_invoice":
      return (
        <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-200 no-default-hover-elevate no-default-active-elevate" data-testid="badge-funding-agency-invoice">
          <Receipt className="w-3 h-3 mr-1" />
          Agency Invoice
        </Badge>
      );
    case "hardship_waiver":
      return (
        <Badge variant="outline" className="bg-purple-100 text-purple-700 border-purple-200 no-default-hover-elevate no-default-active-elevate" data-testid="badge-funding-hardship-waiver">
          <Shield className="w-3 h-3 mr-1" />
          Hardship Waiver
        </Badge>
      );
    default:
      return (
        <Badge variant="outline" className="no-default-hover-elevate no-default-active-elevate" data-testid="badge-funding-unknown">
          {source}
        </Badge>
      );
  }
}

function UrgencyBadge({ level }: { level: string }) {
  switch (level) {
    case "High":
      return (
        <Badge variant="outline" className="bg-red-100 text-red-700 border-red-200 no-default-hover-elevate no-default-active-elevate" data-testid="badge-urgency-high">
          <AlertTriangle className="w-3 h-3 mr-1" />
          High
        </Badge>
      );
    case "Medium":
      return (
        <Badge variant="outline" className="bg-yellow-100 text-yellow-700 border-yellow-200 no-default-hover-elevate no-default-active-elevate" data-testid="badge-urgency-medium">
          <AlertTriangle className="w-3 h-3 mr-1" />
          Medium
        </Badge>
      );
    case "Low":
      return (
        <Badge variant="outline" className="bg-green-100 text-green-700 border-green-200 no-default-hover-elevate no-default-active-elevate" data-testid="badge-urgency-low">
          <AlertTriangle className="w-3 h-3 mr-1" />
          Low
        </Badge>
      );
    default:
      return level ? <Badge variant="outline" className="no-default-hover-elevate no-default-active-elevate">{level}</Badge> : null;
  }
}

const calendarStyles = `
  .fc {
    --fc-border-color: #e2e8f0;
    --fc-today-bg-color: #fef3c7;
    --fc-page-bg-color: #ffffff;
    --fc-neutral-bg-color: #f8fafc;
    font-family: inherit;
  }
  .fc .fc-toolbar-title {
    font-size: 1.1rem;
    font-weight: 600;
    color: #1e293b;
  }
  .fc .fc-button {
    background-color: #1B2A4A;
    border-color: #1B2A4A;
    font-size: 0.8rem;
    padding: 0.3rem 0.6rem;
    border-radius: 0.375rem;
  }
  .fc .fc-button:hover {
    background-color: #2d3f5e;
    border-color: #2d3f5e;
  }
  .fc .fc-button-active {
    background-color: #FF6B35 !important;
    border-color: #FF6B35 !important;
  }
  .fc .fc-event {
    border-radius: 0.375rem;
    font-size: 0.75rem;
    padding: 2px 4px;
    cursor: pointer;
  }
  .fc .fc-timegrid-slot {
    height: 3em;
  }
  .fc .fc-col-header-cell {
    background-color: #f8fafc;
    font-weight: 600;
    font-size: 0.8rem;
    color: #475569;
  }
  .fc .fc-scrollgrid {
    border-radius: 0.5rem;
    overflow: hidden;
  }
  .fc .fc-daygrid-day-number {
    font-size: 0.85rem;
    color: #475569;
  }
  .fc-bg-event {
    opacity: 0.25;
  }
`;

function CalendarTab() {
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [showBlockDayDialog, setShowBlockDayDialog] = useState(false);
  const [showBlockRecurringDialog, setShowBlockRecurringDialog] = useState(false);
  const [showSelectBlockDialog, setShowSelectBlockDialog] = useState(false);
  const [selectInfo, setSelectInfo] = useState<{ startStr: string; endStr: string; allDay: boolean } | null>(null);
  const [blockReason, setBlockReason] = useState("");
  const [blockDayDate, setBlockDayDate] = useState("");
  const [blockDayReason, setBlockDayReason] = useState("");
  const [recurringDay, setRecurringDay] = useState(1);
  const [recurringReason, setRecurringReason] = useState("");
  const [recurringStartDate, setRecurringStartDate] = useState("");
  const [recurringEndDate, setRecurringEndDate] = useState("");
  const [visibleRange, setVisibleRange] = useState<{ start: Date; end: Date } | null>(null);

  const { data: events = [], isLoading: loadingEvents } = useQuery<CalendarEvent[]>({
    queryKey: ["/api/calendar/unified"],
  });

  const { data: blockedSlots = [], isLoading: loadingBlocked } = useQuery<BlockedSlot[]>({
    queryKey: ["/api/slots/blocked"],
  });

  const blockSlotMutation = useMutation({
    mutationFn: async (payload: { date: string; time: string; reason?: string }) => {
      const response = await apiRequest("POST", "/api/slots/block", payload);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/slots/blocked"] });
      queryClient.invalidateQueries({ queryKey: ["/api/calendar/unified"] });
      queryClient.invalidateQueries({ queryKey: ["/api/pickup/slots"] });
    },
  });

  const blockDayMutation = useMutation({
    mutationFn: async (payload: { date: string; reason?: string }) => {
      const response = await apiRequest("POST", "/api/slots/block-day", payload);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/slots/blocked"] });
      queryClient.invalidateQueries({ queryKey: ["/api/calendar/unified"] });
      queryClient.invalidateQueries({ queryKey: ["/api/pickup/slots"] });
    },
  });

  const blockRecurringMutation = useMutation({
    mutationFn: async (payload: { dayOfWeek: number; reason?: string; startDate: string; endDate?: string }) => {
      const response = await apiRequest("POST", "/api/slots/block-recurring", payload);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/slots/blocked"] });
      queryClient.invalidateQueries({ queryKey: ["/api/calendar/unified"] });
      queryClient.invalidateQueries({ queryKey: ["/api/pickup/slots"] });
    },
  });

  const deleteBlockMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("DELETE", `/api/slots/block/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/slots/blocked"] });
      queryClient.invalidateQueries({ queryKey: ["/api/calendar/unified"] });
      queryClient.invalidateQueries({ queryKey: ["/api/pickup/slots"] });
    },
  });

  const updatePickupStatus = useUpdatePickupStatus();
  const updateReferralStatus = useUpdateReferralStatus();

  const fcEvents = useMemo(() => {
    const result: any[] = [];

    for (const evt of events) {
      const start = parseTimeToDate(evt.date, evt.time);
      if (isNaN(start.getTime())) {
        console.warn(`[Calendar] Skipping event ${evt.id} — invalid date from time string: "${evt.time}"`);
        continue;
      }
      const durationHours = (evt.type === "recycling" || evt.type === "dropoff") ? 1 : 2;
      const end = new Date(start.getTime() + durationHours * 60 * 60 * 1000);

      let title = "";
      const paymentStatus = evt.details?.paymentStatus || "pending";
      if (evt.type === "recycling") {
        const customerName = evt.details?.fullName || "Unknown";
        const itemCount = getItemCount(evt.details || {});
        title = `REC: ${customerName} (${itemCount} pcs) - [${paymentStatus}]`;
      } else if (evt.type === "dropoff") {
        const customerName = evt.details?.fullName || "Unknown";
        const itemCount = getItemCount(evt.details || {});
        title = `DROP-OFF: ${customerName} (${itemCount} pcs) - [${paymentStatus}]`;
      } else if (evt.type === "agency_pickup") {
        const agencyName = evt.details?.agencyName || "Agency";
        title = `AGENCY PICKUP: ${agencyName} - [${paymentStatus}]`;
      } else {
        // delivery
        const clientName = evt.details?.clientName || "Unknown";
        const piecesSummary = getReferralPiecesCompact(evt.details || {});
        title = `BEDS: ${clientName} (${piecesSummary}) - [${paymentStatus}]`;
      }

      const bgColor =
        evt.type === "recycling" ? "#FF6B35" :
        evt.type === "dropoff"   ? "#6FA34D" :
        evt.type === "agency_pickup" ? "#6B46C1" :
        "#1B2A4A";

      result.push({
        id: evt.id,
        title,
        start,
        end,
        backgroundColor: bgColor,
        borderColor: bgColor,
        textColor: "#ffffff",
        extendedProps: { calendarEvent: evt },
      });
    }

    for (const slot of blockedSlots) {
      if (slot.isRecurring && slot.recurringDay !== null && slot.recurringDay !== undefined) {
        if (visibleRange) {
          const current = new Date(visibleRange.start);
          const rangeEnd = new Date(visibleRange.end);
          while (current < rangeEnd) {
            if (current.getDay() === slot.recurringDay) {
              const dateStr = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, "0")}-${String(current.getDate()).padStart(2, "0")}`;
              if (dateStr >= slot.date && (!slot.endDate || dateStr <= slot.endDate)) {
                result.push({
                  id: `blocked-recurring-${slot.id}-${dateStr}`,
                  title: "",
                  start: dateStr,
                  allDay: true,
                  display: "background",
                  backgroundColor: "#EF4444",
                  extendedProps: { isBlock: true, blockId: slot.id },
                });
              }
            }
            current.setDate(current.getDate() + 1);
          }
        }
      } else if (slot.isFullDay) {
        result.push({
          id: `blocked-day-${slot.id}`,
          title: "",
          start: slot.date,
          allDay: true,
          display: "background",
          backgroundColor: "#EF4444",
          extendedProps: { isBlock: true, blockId: slot.id },
        });
      } else {
        const start = parseTimeToDate(slot.date, slot.time);
        const end = new Date(start.getTime() + 60 * 60 * 1000);
        result.push({
          id: `blocked-slot-${slot.id}`,
          title: `BLOCKED: ${slot.reason || "No reason"}`,
          start,
          end,
          backgroundColor: "#EF4444",
          borderColor: "#EF4444",
          textColor: "#ffffff",
          extendedProps: { isBlock: true, blockId: slot.id },
        });
      }
    }

    return result;
  }, [events, blockedSlots, visibleRange]);

  const handleSelect = useCallback((info: DateSelectArg) => {
    setSelectInfo({ startStr: info.startStr, endStr: info.endStr, allDay: info.allDay });
    setBlockReason("");
    setShowSelectBlockDialog(true);
  }, []);

  const handleEventClick = useCallback((info: EventClickArg) => {
    const props = info.event.extendedProps;
    if (props.isBlock) return;
    if (props.calendarEvent) {
      setSelectedEvent(props.calendarEvent as CalendarEvent);
    }
  }, []);

  const handleDatesSet = useCallback((info: DatesSetArg) => {
    setVisibleRange({ start: info.start, end: info.end });
  }, []);

  const handleConfirmSelectBlock = () => {
    if (!selectInfo) return;
    if (selectInfo.allDay) {
      const date = selectInfo.startStr.split("T")[0] || selectInfo.startStr;
      blockDayMutation.mutate({ date, reason: blockReason || undefined });
    } else {
      const startDate = new Date(selectInfo.startStr);
      const dateStr = `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, "0")}-${String(startDate.getDate()).padStart(2, "0")}`;
      const hours = startDate.getHours();
      const minutes = startDate.getMinutes();
      const ampm = hours >= 12 ? "PM" : "AM";
      const displayHour = hours % 12 || 12;
      const timeStr = `${displayHour}:${minutes.toString().padStart(2, "0")} ${ampm}`;
      blockSlotMutation.mutate({ date: dateStr, time: timeStr, reason: blockReason || undefined });
    }
    setShowSelectBlockDialog(false);
    setSelectInfo(null);
  };

  const handleConfirmBlockDay = () => {
    if (!blockDayDate) return;
    blockDayMutation.mutate({ date: blockDayDate, reason: blockDayReason || undefined });
    setShowBlockDayDialog(false);
    setBlockDayDate("");
    setBlockDayReason("");
  };

  const handleConfirmBlockRecurring = () => {
    if (!recurringStartDate) return;
    blockRecurringMutation.mutate({
      dayOfWeek: recurringDay,
      reason: recurringReason || undefined,
      startDate: recurringStartDate,
      endDate: recurringEndDate || undefined,
    });
    setShowBlockRecurringDialog(false);
    setRecurringReason("");
    setRecurringStartDate("");
    setRecurringEndDate("");
  };

  const handleStatusUpdate = async (evt: CalendarEvent, status: "completed" | "cancelled") => {
    if (evt.id.startsWith("intake-")) {
      const numericId = parseInt(evt.id.replace("intake-", ""));
      await apiRequest("PATCH", `/api/pickups/${numericId}/status`, { status });
      queryClient.invalidateQueries({ queryKey: ["/api/pickups"] });
    } else if (evt.type === "recycling" || evt.type === "dropoff") {
      const numericId = parseInt(evt.id.replace("pickup-", ""));
      await updatePickupStatus.mutateAsync({ id: numericId, status });
    } else {
      const numericId = parseInt(evt.id.replace("referral-", ""));
      await updateReferralStatus.mutateAsync({ id: numericId, status });
    }
    queryClient.invalidateQueries({ queryKey: ["/api/calendar/unified"] });
    setSelectedEvent(null);
  };

  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const fullDayBlocks = blockedSlots.filter((s) => s.isFullDay && !s.isRecurring);
  const recurringBlocks = blockedSlots.filter((s) => s.isRecurring);

  if (loadingEvents || loadingBlocked) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-[#FF6B35] animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <style>{calendarStyles}</style>

      <div className="flex flex-wrap gap-2" data-testid="calendar-toolbar">
        <Button
          variant="outline"
          className="bg-white text-slate-700 border-slate-300"
          onClick={() => setShowBlockDayDialog(true)}
          data-testid="button-block-day"
        >
          <CalendarOff className="w-4 h-4 mr-2" />
          Block Day
        </Button>
        <Button
          variant="outline"
          className="bg-white text-slate-700 border-slate-300"
          onClick={() => setShowBlockRecurringDialog(true)}
          data-testid="button-block-recurring"
        >
          <Repeat className="w-4 h-4 mr-2" />
          Block Recurring
        </Button>
      </div>

      <Card className="p-4 bg-white" data-testid="calendar-container">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="timeGridWeek"
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,timeGridWeek,timeGridDay",
          }}
          events={fcEvents}
          selectable={true}
          selectMirror={true}
          select={handleSelect}
          eventClick={handleEventClick}
          datesSet={handleDatesSet}
          height="auto"
          slotMinTime="07:00:00"
          slotMaxTime="19:00:00"
          allDaySlot={true}
          nowIndicator={true}
          weekends={true}
          businessHours={{
            daysOfWeek: [1, 2, 3, 4, 5],
            startTime: "08:00",
            endTime: "18:00",
          }}
        />
      </Card>

      {(fullDayBlocks.length > 0 || recurringBlocks.length > 0) && (
        <Card className="p-4 bg-white" data-testid="active-blocks-list">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Active Blocks</h3>
          <div className="space-y-2">
            {fullDayBlocks.map((block) => (
              <div key={block.id} className="flex items-center justify-between gap-2 p-2 bg-red-50 rounded-md" data-testid={`block-day-${block.id}`}>
                <div className="flex items-center gap-2 text-sm">
                  <Ban className="w-4 h-4 text-red-500" />
                  <span className="font-medium text-slate-700">{formatDate(block.date)}</span>
                  {block.reason && <span className="text-slate-500">- {block.reason}</span>}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => deleteBlockMutation.mutate(block.id)}
                  disabled={deleteBlockMutation.isPending}
                  data-testid={`button-delete-block-${block.id}`}
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </Button>
              </div>
            ))}
            {recurringBlocks.map((block) => (
              <div key={block.id} className="flex items-center justify-between gap-2 p-2 bg-red-50 rounded-md" data-testid={`block-recurring-${block.id}`}>
                <div className="flex items-center gap-2 text-sm">
                  <Repeat className="w-4 h-4 text-red-500" />
                  <span className="font-medium text-slate-700">
                    Every {block.recurringDay !== null && block.recurringDay !== undefined ? dayNames[block.recurringDay] : "?"}
                  </span>
                  <span className="text-slate-500">from {formatDate(block.date)}</span>
                  {block.endDate && <span className="text-slate-500">to {formatDate(block.endDate)}</span>}
                  {block.reason && <span className="text-slate-500">- {block.reason}</span>}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => deleteBlockMutation.mutate(block.id)}
                  disabled={deleteBlockMutation.isPending}
                  data-testid={`button-delete-recurring-${block.id}`}
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {showSelectBlockDialog && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4" onClick={() => setShowSelectBlockDialog(false)}>
          <Card className="max-w-sm w-full bg-white" onClick={(e) => e.stopPropagation()}>
            <div className="p-5 border-b border-slate-200 flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-800">Block Time Slot</h2>
              <Button variant="ghost" size="icon" onClick={() => setShowSelectBlockDialog(false)} data-testid="button-close-select-block">
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-slate-600">
                {selectInfo?.allDay ? "Block the entire day?" : "Block this time slot?"}
              </p>
              <Input
                placeholder="Reason (optional)"
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                data-testid="input-select-block-reason"
              />
            </div>
            <div className="p-5 border-t border-slate-200 flex gap-3 flex-wrap">
              <Button
                className="flex-1 bg-red-600 text-white border-red-600"
                onClick={handleConfirmSelectBlock}
                disabled={blockSlotMutation.isPending || blockDayMutation.isPending}
                data-testid="button-confirm-select-block"
              >
                {(blockSlotMutation.isPending || blockDayMutation.isPending) && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Block
              </Button>
              <Button variant="ghost" onClick={() => setShowSelectBlockDialog(false)} data-testid="button-cancel-select-block">
                Cancel
              </Button>
            </div>
          </Card>
        </div>
      )}

      {showBlockDayDialog && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4" onClick={() => setShowBlockDayDialog(false)}>
          <Card className="max-w-sm w-full bg-white" onClick={(e) => e.stopPropagation()}>
            <div className="p-5 border-b border-slate-200 flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-800">Block Entire Day</h2>
              <Button variant="ghost" size="icon" onClick={() => setShowBlockDayDialog(false)} data-testid="button-close-block-day-dialog">
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1 block">Date</label>
                <Input
                  type="date"
                  value={blockDayDate}
                  onChange={(e) => setBlockDayDate(e.target.value)}
                  data-testid="input-block-day-date"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1 block">Reason (optional)</label>
                <Input
                  placeholder="e.g., Holiday, Team event"
                  value={blockDayReason}
                  onChange={(e) => setBlockDayReason(e.target.value)}
                  data-testid="input-block-day-reason"
                />
              </div>
            </div>
            <div className="p-5 border-t border-slate-200 flex gap-3 flex-wrap">
              <Button
                className="flex-1 bg-red-600 text-white border-red-600"
                onClick={handleConfirmBlockDay}
                disabled={!blockDayDate || blockDayMutation.isPending}
                data-testid="button-confirm-block-day"
              >
                {blockDayMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Block Day
              </Button>
              <Button variant="ghost" onClick={() => setShowBlockDayDialog(false)} data-testid="button-cancel-block-day">
                Cancel
              </Button>
            </div>
          </Card>
        </div>
      )}

      {showBlockRecurringDialog && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4" onClick={() => setShowBlockRecurringDialog(false)}>
          <Card className="max-w-sm w-full bg-white" onClick={(e) => e.stopPropagation()}>
            <div className="p-5 border-b border-slate-200 flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-800">Block Recurring Day</h2>
              <Button variant="ghost" size="icon" onClick={() => setShowBlockRecurringDialog(false)} data-testid="button-close-block-recurring-dialog">
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1 block">Day of Week</label>
                <select
                  value={recurringDay}
                  onChange={(e) => setRecurringDay(parseInt(e.target.value))}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  data-testid="select-recurring-day"
                >
                  {dayNames.map((name, idx) => (
                    <option key={idx} value={idx}>{name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1 block">Reason (optional)</label>
                <Input
                  placeholder="e.g., No deliveries on Fridays"
                  value={recurringReason}
                  onChange={(e) => setRecurringReason(e.target.value)}
                  data-testid="input-recurring-reason"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1 block">Start Date</label>
                <Input
                  type="date"
                  value={recurringStartDate}
                  onChange={(e) => setRecurringStartDate(e.target.value)}
                  data-testid="input-recurring-start-date"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1 block">End Date (optional)</label>
                <Input
                  type="date"
                  value={recurringEndDate}
                  onChange={(e) => setRecurringEndDate(e.target.value)}
                  data-testid="input-recurring-end-date"
                />
              </div>
            </div>
            <div className="p-5 border-t border-slate-200 flex gap-3 flex-wrap">
              <Button
                className="flex-1 bg-red-600 text-white border-red-600"
                onClick={handleConfirmBlockRecurring}
                disabled={!recurringStartDate || blockRecurringMutation.isPending}
                data-testid="button-confirm-block-recurring"
              >
                {blockRecurringMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Block Recurring
              </Button>
              <Button variant="ghost" onClick={() => setShowBlockRecurringDialog(false)} data-testid="button-cancel-block-recurring">
                Cancel
              </Button>
            </div>
          </Card>
        </div>
      )}

      {selectedEvent && (
        <div className="fixed inset-0 z-[9999] flex" onClick={() => setSelectedEvent(null)}>
          <div className="flex-1 bg-black/50" />
          <div
            className="w-full max-w-md bg-white shadow-xl overflow-y-auto animate-in slide-in-from-right"
            onClick={(e) => e.stopPropagation()}
            data-testid="event-side-panel"
          >
            <div className="p-5 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge
                    variant="outline"
                    className={`no-default-hover-elevate no-default-active-elevate ${
                      selectedEvent.type === "recycling"
                        ? "bg-orange-100 text-orange-700 border-orange-200"
                        : selectedEvent.type === "dropoff"
                        ? "bg-green-100 text-green-700 border-green-200"
                        : selectedEvent.type === "agency_pickup"
                        ? "bg-purple-100 text-purple-700 border-purple-200"
                        : "bg-blue-100 text-blue-700 border-blue-200"
                    }`}
                  >
                    {selectedEvent.type === "recycling" ? <Recycle className="w-3 h-3 mr-1" /> : <Building2 className="w-3 h-3 mr-1" />}
                    {selectedEvent.type === "recycling" ? "Recycling Pickup" :
                     selectedEvent.type === "dropoff" ? "Drop-Off" :
                     selectedEvent.type === "agency_pickup" ? "Agency Pickup" :
                     "BEDS Delivery"}
                  </Badge>
                  <StatusBadge status={selectedEvent.status} />
                </div>
                <p className="font-mono text-sm text-slate-500">{selectedEvent.confirmationNumber}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setSelectedEvent(null)} data-testid="button-close-side-panel">
                <X className="w-4 h-4" />
              </Button>
            </div>

            <div className="p-5 space-y-5">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Schedule</p>
                <div className="flex items-center gap-4 text-sm text-slate-700">
                  <span className="flex items-center gap-1"><Calendar className="w-4 h-4 text-slate-400" />{formatFullDate(selectedEvent.date)}</span>
                  <span className="flex items-center gap-1"><Clock className="w-4 h-4 text-slate-400" />{selectedEvent.time}</span>
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Payment</p>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-slate-800">${selectedEvent.details?.amount || 0}.00</span>
                  <PaymentBadge status={selectedEvent.details?.paymentStatus || "pending"} />
                </div>
              </div>

              {(selectedEvent.type === "recycling" || selectedEvent.type === "dropoff") && (
                <>
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Customer</p>
                    <div className="space-y-1 text-sm text-slate-700">
                      <div className="flex items-center gap-2"><User className="w-4 h-4 text-slate-400" />{selectedEvent.details?.fullName}</div>
                      <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-slate-400" />{selectedEvent.details?.email}</div>
                      <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-slate-400" />{selectedEvent.details?.phone}</div>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Address</p>
                    <div className="flex items-start gap-2 text-sm text-slate-700">
                      <MapPin className="w-4 h-4 text-slate-400 mt-0.5" />
                      <div>
                        <p>{selectedEvent.details?.address1}</p>
                        {selectedEvent.details?.address2 && <p>{selectedEvent.details.address2}</p>}
                        <p>{selectedEvent.details?.city}, {selectedEvent.details?.state} {selectedEvent.details?.zip}</p>
                      </div>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Items</p>
                    <div className="flex flex-wrap gap-2">
                      {getPickupItemsList(selectedEvent.details).map((item, idx) => (
                        <span key={idx} className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 rounded-md text-sm text-slate-700">
                          <Package className="w-3 h-3" />{item}
                        </span>
                      ))}
                    </div>
                  </div>
                  {selectedEvent.details?.accessType && (
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Access</p>
                      <div className="space-y-1 text-sm text-slate-700">
                        <div className="flex items-center gap-2"><ChevronRight className="w-4 h-4 text-slate-400" />Type: {selectedEvent.details.accessType}</div>
                        {selectedEvent.details.gateCode && (
                          <div className="flex items-center gap-2"><Key className="w-4 h-4 text-slate-400" />Gate Code: {selectedEvent.details.gateCode}</div>
                        )}
                      </div>
                    </div>
                  )}
                  {selectedEvent.details?.instructions && (
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Instructions</p>
                      <div className="flex items-start gap-2 text-sm text-slate-700">
                        <FileText className="w-4 h-4 text-slate-400 mt-0.5" />
                        <p>{selectedEvent.details.instructions}</p>
                      </div>
                    </div>
                  )}
                </>
              )}

              {selectedEvent.type === "delivery" && (
                <>
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Agency</p>
                    <div className="space-y-1 text-sm text-slate-700">
                      <div className="flex items-center gap-2"><Building2 className="w-4 h-4 text-slate-400" />{selectedEvent.details?.agencyName}</div>
                      <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-slate-400" />{selectedEvent.details?.agencyEmail}</div>
                      <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-slate-400" />{selectedEvent.details?.agencyPhone}</div>
                      {selectedEvent.details?.caseManagerName && (
                        <div className="flex items-center gap-2"><User className="w-4 h-4 text-slate-400" />Case Manager: {selectedEvent.details.caseManagerName}</div>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Client & Address</p>
                    <div className="space-y-1 text-sm text-slate-700">
                      <div className="flex items-center gap-2"><User className="w-4 h-4 text-slate-400" />{selectedEvent.details?.clientName}</div>
                      {selectedEvent.details?.clientPhone && (
                        <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-slate-400" />{selectedEvent.details.clientPhone}</div>
                      )}
                      {selectedEvent.details?.householdType && (
                        <div className="flex items-center gap-2"><Users className="w-4 h-4 text-slate-400" />{selectedEvent.details.householdType}</div>
                      )}
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-slate-400 mt-0.5" />
                        <div>
                          <p>{selectedEvent.details?.address1}</p>
                          {selectedEvent.details?.address2 && <p>{selectedEvent.details.address2}</p>}
                          <p>{selectedEvent.details?.city}, {selectedEvent.details?.state} {selectedEvent.details?.zip}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  {(selectedEvent.details?.urgencyLevel || selectedEvent.details?.reasonForReferral) && (
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Assessment</p>
                      <div className="space-y-2">
                        {selectedEvent.details?.urgencyLevel && (
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-slate-500">Urgency:</span>
                            <UrgencyBadge level={selectedEvent.details.urgencyLevel} />
                          </div>
                        )}
                        {selectedEvent.details?.reasonForReferral && (
                          <div className="flex items-center gap-2 text-sm text-slate-700">
                            <FileText className="w-4 h-4 text-slate-400" />
                            Reason: {selectedEvent.details.reasonForReferral}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  {selectedEvent.details?.deliveryChallenges && selectedEvent.details.deliveryChallenges.length > 0 && (
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Delivery Challenges</p>
                      <div className="flex flex-wrap gap-1">
                        {selectedEvent.details.deliveryChallenges.map((challenge: string, idx: number) => (
                          <Badge key={idx} variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 no-default-hover-elevate no-default-active-elevate" data-testid={`badge-challenge-${idx}`}>
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            {challenge}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Funding</p>
                    <div className="flex items-center gap-2">
                      <FundingSourceBadge source={selectedEvent.details?.fundingSource || "credit_card"} />
                      <PaymentBadge status={selectedEvent.details?.paymentStatus || "pending"} />
                    </div>
                    {selectedEvent.details?.fundingSource === "agency_invoice" && selectedEvent.details?.billingContactEmail && (
                      <div className="flex items-center gap-2 mt-1 text-sm text-slate-700">
                        <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                        <span>Billing: <a href={`mailto:${selectedEvent.details.billingContactEmail}`} className="text-blue-600 hover:underline">{selectedEvent.details.billingContactEmail}</a></span>
                      </div>
                    )}
                    {selectedEvent.details?.confirmationSentAt ? (
                      <div className="flex items-center gap-1.5 mt-1 text-xs text-green-600">
                        <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                        Confirmation email sent {new Date(selectedEvent.details.confirmationSentAt).toLocaleDateString()}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 mt-1">No confirmation email sent</p>
                    )}
                    {selectedEvent.details?.fundingSource === "hardship_waiver" && selectedEvent.details?.waiverReason && (
                      <p className="text-sm text-slate-600 mt-1">Waiver Reason: {selectedEvent.details.waiverReason}</p>
                    )}
                  </div>
                  {selectedEvent.details?.remoteAccess && (
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Access Info</p>
                      <div className="space-y-1 text-sm text-slate-700">
                        <div className="flex items-center gap-2"><Key className="w-4 h-4 text-slate-400" />Method: {selectedEvent.details.accessMethod}</div>
                        {selectedEvent.details.accessDetail && (
                          <div className="flex items-center gap-2"><ChevronRight className="w-4 h-4 text-slate-400" />Detail: {selectedEvent.details.accessDetail}</div>
                        )}
                      </div>
                    </div>
                  )}
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Manifest</p>
                    <p className="text-sm text-slate-700">{getReferralPieces(selectedEvent.details)}</p>
                  </div>
                </>
              )}
            </div>

            <div className="p-5 border-t border-slate-200 flex gap-3 flex-wrap">
              {selectedEvent.status === "upcoming" && (
                <>
                  <Button
                    className="flex-1 bg-green-600 text-white border-green-600"
                    onClick={() => handleStatusUpdate(selectedEvent, "completed")}
                    disabled={updatePickupStatus.isPending || updateReferralStatus.isPending}
                    data-testid="button-mark-complete"
                  >
                    {(updatePickupStatus.isPending || updateReferralStatus.isPending) ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <CheckCircle className="w-4 h-4 mr-2" />
                    )}
                    Mark Complete
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 text-red-600 border-red-300"
                    onClick={() => handleStatusUpdate(selectedEvent, "cancelled")}
                    disabled={updatePickupStatus.isPending || updateReferralStatus.isPending}
                    data-testid="button-cancel-event"
                  >
                    <XCircle className="w-4 h-4 mr-2" />Cancel
                  </Button>
                </>
              )}
              <Button variant="ghost" onClick={() => setSelectedEvent(null)} data-testid="button-close-event-detail">
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const MANUAL_SOURCE_LABELS: Record<string, string> = {
  phone: "Phone Call",
  soft_block_form: "Soft-Block Form",
  walk_in: "Walk-In",
  referral: "Referral",
};
const MANUAL_STATUS_LABELS: Record<string, string> = {
  scheduled: "Scheduled",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
  no_show: "No Show",
};

type UnifiedPickupRow = {
  key: string;
  id: number;
  source: "online" | "manual";
  confirmationNumber: string;
  fullName: string;
  email: string;
  phone: string;
  address1: string;
  address2?: string;
  city: string;
  state: string;
  zip: string;
  scheduledDate: string;
  scheduledTime: string;
  items: string[];
  status: string;
  paymentStatus: string;
  amount: number;
  pickupSource?: string;
  pickupNotes?: string;
  internalNotes?: string;
};

function RecyclingTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedRow, setSelectedRow] = useState<UnifiedPickupRow | null>(null);
  const [showPickupModal, setShowPickupModal] = useState(false);
  const queryClient = useQueryClient();

  const { data: bookings = [], isLoading: loadingOnline } = usePickupRequests();
  const { data: manualPickups = [], isLoading: loadingManual } = useQuery<(Pickup & { items: PickupItem[] })[]>({
    queryKey: ["/api/pickups"],
  });
  const updateStatus = useUpdatePickupStatus();

  const allRows: UnifiedPickupRow[] = useMemo(() => {
    const online: UnifiedPickupRow[] = bookings.map((b) => ({
      key: `online-${b.id}`,
      id: b.id,
      source: "online" as const,
      confirmationNumber: b.confirmationNumber,
      fullName: b.fullName,
      email: b.email,
      phone: b.phone,
      address1: b.address1,
      address2: b.address2 ?? undefined,
      city: b.city,
      state: b.state,
      zip: b.zip,
      scheduledDate: b.scheduledDate,
      scheduledTime: b.scheduledTime,
      items: getPickupItemsList(b),
      status: b.status,
      paymentStatus: b.paymentStatus,
      amount: b.amount,
    }));

    const manual: UnifiedPickupRow[] = manualPickups.map((p) => {
      const windowLabel =
        p.scheduledWindow === "afternoon"
          ? "Afternoon (1 PM)"
          : p.scheduledWindow === "morning"
          ? "Morning (9 AM)"
          : p.scheduledWindow === "anytime"
          ? "Anytime"
          : p.scheduledWindow;
      return {
        key: `manual-${p.id}`,
        id: p.id,
        source: "manual" as const,
        confirmationNumber: `INT-${String(p.id).padStart(5, "0")}`,
        fullName: p.customerName,
        email: p.customerEmail ?? "",
        phone: p.customerPhone,
        address1: p.pickupAddressLine1,
        address2: p.pickupAddressLine2 ?? undefined,
        city: p.pickupCity,
        state: p.pickupState,
        zip: p.pickupZip,
        scheduledDate: p.scheduledDate,
        scheduledTime: windowLabel,
        items: p.items.map(
          (i) => `${i.itemType.replace(/_/g, " ")} (${i.size.replace(/_/g, " ")})`
        ),
        status: p.status,
        paymentStatus: p.paymentMethod === "waived" ? "waived" : "pending",
        amount: parseFloat(p.totalAmount ?? "0"),
        pickupSource: p.source,
        pickupNotes: p.pickupNotes ?? undefined,
        internalNotes: p.internalNotes ?? undefined,
      };
    });

    return [...online, ...manual].sort((a, b) =>
      b.scheduledDate.localeCompare(a.scheduledDate)
    );
  }, [bookings, manualPickups]);

  const filteredRows = allRows.filter((row) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      row.fullName.toLowerCase().includes(q) ||
      row.confirmationNumber.toLowerCase().includes(q) ||
      row.address1.toLowerCase().includes(q);
    const matchesStatus =
      statusFilter === "all" ||
      row.status === statusFilter ||
      (statusFilter === "upcoming" && row.status === "scheduled");
    return matchesSearch && matchesStatus;
  });

  const handleStatusUpdate = async (id: number, status: "completed" | "cancelled", source: "online" | "manual") => {
    if (source === "manual") {
      await apiRequest("PATCH", `/api/pickups/${id}/status`, { status });
      queryClient.invalidateQueries({ queryKey: ["/api/pickups"] });
    } else {
      await updateStatus.mutateAsync({ id, status });
    }
    queryClient.invalidateQueries({ queryKey: ["/api/calendar/unified"] });
    if (selectedRow && selectedRow.id === id && selectedRow.source === source) {
      setSelectedRow({ ...selectedRow, status });
    }
  };

  const isLoading = loadingOnline || loadingManual;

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
        <div className="flex items-center justify-between mb-3">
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
          <Button
            size="sm"
            onClick={() => setShowPickupModal(true)}
            className="bg-springs border-springs text-white hover:bg-springs/90 shrink-0"
            data-testid="button-log-pickup"
          >
            <Plus className="w-4 h-4 mr-1" /> Log Pickup
          </Button>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Search by name, ID, or address..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search-recycling"
          />
        </div>
      </Card>

      <PickupIntakeModal
        open={showPickupModal}
        onOpenChange={setShowPickupModal}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["/api/calendar/unified"] });
          queryClient.invalidateQueries({ queryKey: ["/api/pickup"] });
          queryClient.invalidateQueries({ queryKey: ["/api/pickups"] });
        }}
      />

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
              {filteredRows.map((row) => (
                <tr
                  key={row.key}
                  className="hover:bg-slate-50 cursor-pointer transition-colors"
                  onClick={() => setSelectedRow(row)}
                  data-testid={`row-pickup-${row.confirmationNumber}`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <p className="font-mono text-sm font-medium text-slate-800">{row.confirmationNumber}</p>
                      {row.source === "manual" && (
                        <span className="text-xs px-1.5 py-0.5 bg-green-100 text-green-700 rounded font-medium">Manual</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 md:hidden">{row.fullName}</p>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <p className="text-sm font-medium text-slate-800">{row.fullName}</p>
                    <p className="text-xs text-slate-500">{row.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm text-slate-800">{formatDate(row.scheduledDate)}</p>
                    <p className="text-xs text-slate-500">{row.scheduledTime}</p>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <div className="flex flex-wrap gap-1">
                      {row.items.map((item, idx) => (
                        <span key={idx} className="inline-block px-2 py-0.5 bg-slate-100 rounded text-xs text-slate-600">{item}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={row.status} /></td>
                  <td className="px-4 py-3 hidden sm:table-cell"><PaymentBadge status={row.paymentStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredRows.length === 0 && (
          <div className="p-12 text-center">
            <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">No pickups found</p>
          </div>
        )}
      </Card>

      {selectedRow && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4" onClick={() => setSelectedRow(null)}>
          <Card className="max-w-lg w-full max-h-[90vh] overflow-y-auto bg-white" onClick={(e) => e.stopPropagation()}>
            <div className="p-5 border-b border-slate-200 flex items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-800">Pickup Details</h2>
                  {selectedRow.source === "manual" && (
                    <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded font-medium">Manual</span>
                  )}
                </div>
                <p className="text-sm text-slate-500 font-mono">{selectedRow.confirmationNumber}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setSelectedRow(null)} data-testid="button-close-pickup-modal">
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Customer</p>
                <div className="space-y-1 text-sm text-slate-700">
                  <div className="flex items-center gap-2"><User className="w-4 h-4 text-slate-400" />{selectedRow.fullName}</div>
                  {selectedRow.email && <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-slate-400" />{selectedRow.email}</div>}
                  <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-slate-400" />{selectedRow.phone}</div>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Address</p>
                <div className="flex items-start gap-2 text-sm text-slate-700">
                  <MapPin className="w-4 h-4 text-slate-400 mt-0.5" />
                  <div>
                    <p>{selectedRow.address1}</p>
                    {selectedRow.address2 && <p>{selectedRow.address2}</p>}
                    <p>{selectedRow.city}, {selectedRow.state} {selectedRow.zip}</p>
                  </div>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Schedule</p>
                <div className="flex items-center gap-4 text-sm text-slate-700">
                  <span className="flex items-center gap-1"><Calendar className="w-4 h-4 text-slate-400" />{formatDate(selectedRow.scheduledDate)}</span>
                  <span className="flex items-center gap-1"><Clock className="w-4 h-4 text-slate-400" />{selectedRow.scheduledTime}</span>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Items</p>
                <div className="flex flex-wrap gap-2">
                  {selectedRow.items.map((item, idx) => (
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
                    <span className="text-lg font-bold text-slate-800">${selectedRow.amount.toFixed(2)}</span>
                    <PaymentBadge status={selectedRow.paymentStatus} />
                  </div>
                </div>
                <StatusBadge status={selectedRow.status} />
              </div>
              {selectedRow.source === "manual" && selectedRow.pickupSource && (
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Source</p>
                  <p className="text-sm text-slate-700">{MANUAL_SOURCE_LABELS[selectedRow.pickupSource] ?? selectedRow.pickupSource}</p>
                </div>
              )}
              {selectedRow.pickupNotes && (
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Pickup Notes</p>
                  <p className="text-sm text-slate-700">{selectedRow.pickupNotes}</p>
                </div>
              )}
              {selectedRow.internalNotes && (
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Internal Notes</p>
                  <p className="text-sm text-slate-600 italic">{selectedRow.internalNotes}</p>
                </div>
              )}
            </div>
            <div className="p-5 border-t border-slate-200 flex gap-2 flex-wrap">
              {selectedRow.source === "manual" ? (
                Object.entries(MANUAL_STATUS_LABELS).map(([s, label]) => (
                  <Button
                    key={s}
                    size="sm"
                    variant={selectedRow.status === s ? "default" : "outline"}
                    disabled={updateStatus.isPending || selectedRow.status === s}
                    onClick={() => handleStatusUpdate(selectedRow.id, s as any, "manual")}
                    data-testid={`button-status-${s}-${selectedRow.id}`}
                  >
                    {label}
                  </Button>
                ))
              ) : (
                (selectedRow.status === "upcoming" || selectedRow.status === "scheduled") && (
                  <>
                    <Button
                      className="flex-1 bg-green-600 text-white border-green-600"
                      onClick={() => handleStatusUpdate(selectedRow.id, "completed", selectedRow.source)}
                      disabled={updateStatus.isPending}
                      data-testid="button-mark-complete"
                    >
                      {updateStatus.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                      Mark Complete
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1 text-red-600 border-red-300"
                      onClick={() => handleStatusUpdate(selectedRow.id, "cancelled", selectedRow.source)}
                      disabled={updateStatus.isPending}
                      data-testid="button-cancel-pickup"
                    >
                      <XCircle className="w-4 h-4 mr-2" />Cancel
                    </Button>
                  </>
                )
              )}
              <Button variant="ghost" onClick={() => setSelectedRow(null)} data-testid="button-close-pickup-detail">Close</Button>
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

  const handleStatusUpdate = async (id: number, status: "completed" | "cancelled" | "delivered") => {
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
            {(["all", "upcoming", "completed", "cancelled", "delivered"] as const).map((s) => (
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
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-3 hidden sm:table-cell">Payment</th>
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
                  <td className="px-4 py-3 hidden sm:table-cell"><PaymentBadge status={r.paymentStatus} /></td>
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
                  {selectedReferral.agencyAddress && (
                    <div className="flex items-center gap-2" data-testid="text-agency-address"><MapPin className="w-4 h-4 text-slate-400" />{selectedReferral.agencyAddress}</div>
                  )}
                  {selectedReferral.caseManagerName && (
                    <div className="flex items-center gap-2" data-testid="text-case-manager"><User className="w-4 h-4 text-slate-400" />Case Manager: {selectedReferral.caseManagerName}</div>
                  )}
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Client & Address</p>
                <div className="space-y-1 text-sm text-slate-700">
                  <div className="flex items-center gap-2"><User className="w-4 h-4 text-slate-400" />{selectedReferral.clientName}</div>
                  {selectedReferral.clientPhone && (
                    <div className="flex items-center gap-2" data-testid="text-client-phone"><Phone className="w-4 h-4 text-slate-400" />{selectedReferral.clientPhone}</div>
                  )}
                  {selectedReferral.householdType && (
                    <div className="flex items-center gap-2" data-testid="text-household-type"><Users className="w-4 h-4 text-slate-400" />{selectedReferral.householdType}</div>
                  )}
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
              {(selectedReferral.urgencyLevel || selectedReferral.reasonForReferral) && (
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Assessment</p>
                  <div className="space-y-2">
                    {selectedReferral.urgencyLevel && (
                      <div className="flex items-center gap-2" data-testid="text-urgency-level">
                        <span className="text-sm text-slate-500">Urgency:</span>
                        <UrgencyBadge level={selectedReferral.urgencyLevel} />
                      </div>
                    )}
                    {selectedReferral.reasonForReferral && (
                      <div className="flex items-center gap-2 text-sm text-slate-700" data-testid="text-reason-for-referral">
                        <FileText className="w-4 h-4 text-slate-400" />
                        Reason: {selectedReferral.reasonForReferral}
                      </div>
                    )}
                  </div>
                </div>
              )}
              {selectedReferral.deliveryChallenges && selectedReferral.deliveryChallenges.length > 0 && (
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Delivery Challenges</p>
                  <div className="flex flex-wrap gap-1" data-testid="list-delivery-challenges">
                    {selectedReferral.deliveryChallenges.map((challenge, idx) => (
                      <Badge key={idx} variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 no-default-hover-elevate no-default-active-elevate" data-testid={`badge-delivery-challenge-${idx}`}>
                        <AlertTriangle className="w-3 h-3 mr-1" />
                        {challenge}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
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
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Funding & Payment</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <FundingSourceBadge source={selectedReferral.fundingSource} />
                    <span className="text-lg font-bold text-slate-800">${selectedReferral.amount}.00</span>
                    <PaymentBadge status={selectedReferral.paymentStatus} />
                  </div>
                  {selectedReferral.fundingSource === "agency_invoice" && selectedReferral.billingContactEmail && (
                    <div className="flex items-center gap-2 mt-1 text-sm text-slate-700">
                      <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>Billing: <a href={`mailto:${selectedReferral.billingContactEmail}`} className="text-blue-600 hover:underline">{selectedReferral.billingContactEmail}</a></span>
                    </div>
                  )}
                  {selectedReferral.confirmationSentAt ? (
                    <div className="flex items-center gap-1.5 mt-1 text-xs text-green-600" data-testid="text-confirmation-sent">
                      <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                      Confirmation email sent {new Date(selectedReferral.confirmationSentAt).toLocaleDateString()}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 mt-1" data-testid="text-confirmation-not-sent">No confirmation email sent</p>
                  )}
                  {selectedReferral.fundingSource === "hardship_waiver" && selectedReferral.waiverReason && (
                    <p className="text-sm text-slate-600 mt-1" data-testid="text-waiver-reason">Waiver Reason: {selectedReferral.waiverReason}</p>
                  )}
                </div>
                <StatusBadge status={selectedReferral.status} />
              </div>
            </div>
            <div className="p-5 border-t border-slate-200 flex gap-3 flex-wrap">
              {selectedReferral.status === "upcoming" && (
                <>
                  <Button
                    className="flex-1 bg-blue-600 text-white border-blue-600"
                    onClick={() => handleStatusUpdate(selectedReferral.id, "delivered")}
                    disabled={updateStatus.isPending}
                    data-testid="button-mark-referral-delivered"
                  >
                    {updateStatus.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Truck className="w-4 h-4 mr-2" />}
                    Mark Delivered
                  </Button>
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

function ImpactStatsBar() {
  const { data: stats } = useQuery<ImpactStats>({
    queryKey: ["/api/impact-stats"],
  });

  if (!stats) return null;

  return (
    <div className="bg-[#0F1D36] border-b border-white/5 px-4 py-2.5 shrink-0" data-testid="admin-impact-bar">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-6 sm:gap-10 flex-wrap text-center">
        <div>
          <p className="text-xl sm:text-2xl font-bold text-[#FF6B35] leading-none">{stats.lifetimeTonnageDiverted.toFixed(1)}</p>
          <p className="text-[10px] text-white/50 uppercase tracking-wider">Tons Diverted</p>
        </div>
        <div className="w-px h-8 bg-white/10 hidden sm:block" />
        <div>
          <p className="text-xl sm:text-2xl font-bold text-green-400 leading-none">{stats.totalHouseholdsHelped}</p>
          <p className="text-[10px] text-white/50 uppercase tracking-wider">Households Helped</p>
        </div>
        <div className="w-px h-8 bg-white/10 hidden sm:block" />
        <div>
          <p className="text-xl sm:text-2xl font-bold text-blue-400 leading-none">{stats.totalItemsProcessed.toLocaleString()}</p>
          <p className="text-[10px] text-white/50 uppercase tracking-wider">Items Processed</p>
        </div>
        <div className="w-px h-8 bg-white/10 hidden sm:block" />
        <div>
          <p className="text-xl sm:text-2xl font-bold text-purple-400 leading-none">{stats.bedsDelivered}</p>
          <p className="text-[10px] text-white/50 uppercase tracking-wider">Beds Delivered</p>
        </div>
      </div>
    </div>
  );
}


interface WarehouseSourceRow {
  id: number;
  name: string;
  label: string;
  active: boolean;
  billable: boolean;
  billingRate: number;
}

function ManageSourcesSection() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [addLabel, setAddLabel] = useState("");
  const [addName, setAddName] = useState("");
  const [addBillable, setAddBillable] = useState(false);
  const [addActive, setAddActive] = useState(true);
  const [addRate, setAddRate] = useState("15");

  const { data: sources = [], isLoading } = useQuery<WarehouseSourceRow[]>({
    queryKey: ["/api/admin/warehouse/sources"],
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<WarehouseSourceRow> }) => {
      const res = await apiRequest("PATCH", `/api/admin/warehouse/sources/${id}`, data);
      if (!res.ok) throw new Error("Failed to update source");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/warehouse/sources"] });
      queryClient.invalidateQueries({ queryKey: ["/api/warehouse/sources"] });
      toast({ title: "Source updated" });
      setEditId(null);
    },
    onError: () => toast({ title: "Error", description: "Failed to update source", variant: "destructive" }),
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/admin/warehouse/sources", {
        label: addLabel.trim(),
        name: addName.trim() || addLabel.trim().toLowerCase().replace(/\s+/g, "_"),
        billable: addBillable,
        active: addActive,
        billingRate: parseInt(addRate) || 15,
      });
      if (!res.ok) throw new Error("Failed to create source");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/warehouse/sources"] });
      queryClient.invalidateQueries({ queryKey: ["/api/warehouse/sources"] });
      toast({ title: "Source created" });
      setAddLabel("");
      setAddName("");
      setAddBillable(false);
      setAddActive(true);
      setAddRate("15");
    },
    onError: () => toast({ title: "Error", description: "Failed to create source", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/admin/warehouse/sources/${id}`);
      if (!res.ok) throw new Error("Failed to delete source");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/warehouse/sources"] });
      queryClient.invalidateQueries({ queryKey: ["/api/warehouse/sources"] });
      toast({ title: "Source deleted" });
      setDeleteConfirmId(null);
    },
    onError: () => toast({ title: "Error", description: "Failed to delete source", variant: "destructive" }),
  });

  const deleteTarget = sources.find(s => s.id === deleteConfirmId);

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <button
        className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-slate-50 transition-colors"
        onClick={() => setOpen(!open)}
        data-testid="button-toggle-manage-sources"
      >
        <div className="flex items-center gap-2">
          <ClipboardList className="w-4 h-4 text-slate-400" />
          <span className="font-semibold text-slate-800 text-sm">Manage Sources</span>
          {sources.length > 0 && (
            <span className="text-xs text-slate-400 ml-1">({sources.length} sources)</span>
          )}
        </div>
        <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${open ? "rotate-90" : ""}`} />
      </button>

      {open && (
        <div className="border-t border-slate-100 px-4 py-4 space-y-4">
          {isLoading ? (
            <div className="flex justify-center py-4">
              <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left py-2 px-2 text-xs text-slate-500 font-medium uppercase tracking-wide">Name</th>
                    <th className="text-left py-2 px-2 text-xs text-slate-500 font-medium uppercase tracking-wide">Slug</th>
                    <th className="text-left py-2 px-2 text-xs text-slate-500 font-medium uppercase tracking-wide">Active</th>
                    <th className="text-left py-2 px-2 text-xs text-slate-500 font-medium uppercase tracking-wide">Billable</th>
                    <th className="text-left py-2 px-2 text-xs text-slate-500 font-medium uppercase tracking-wide">Rate (¢)</th>
                    <th className="py-2 px-2"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {sources.map(src => (
                    <tr key={src.id} className="hover:bg-slate-50" data-testid={`row-source-${src.id}`}>
                      {editId === src.id ? (
                        <>
                          <td className="py-2 px-2 text-slate-800 font-medium">{src.label}</td>
                          <td className="py-2 px-2 text-slate-500 font-mono text-xs">{src.name}</td>
                          <td className="py-2 px-2">
                            <input
                              type="checkbox"
                              defaultChecked={src.active}
                              id={`src-active-${src.id}`}
                              onChange={e => updateMutation.mutate({ id: src.id, data: { active: e.target.checked } })}
                              className="cursor-pointer"
                              data-testid={`checkbox-source-active-${src.id}`}
                            />
                          </td>
                          <td className="py-2 px-2">
                            <input
                              type="checkbox"
                              defaultChecked={src.billable}
                              id={`src-billable-${src.id}`}
                              onChange={e => updateMutation.mutate({ id: src.id, data: { billable: e.target.checked } })}
                              className="cursor-pointer"
                              data-testid={`checkbox-source-billable-${src.id}`}
                            />
                          </td>
                          <td className="py-2 px-2">
                            <Input
                              type="number"
                              defaultValue={src.billingRate}
                              className="w-20 h-7 text-xs"
                              onBlur={e => updateMutation.mutate({ id: src.id, data: { billingRate: parseInt(e.target.value) } })}
                              data-testid={`input-source-rate-${src.id}`}
                            />
                          </td>
                          <td className="py-2 px-2">
                            <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setEditId(null)}>Done</Button>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="py-2 px-2 text-slate-800 font-medium">{src.label}</td>
                          <td className="py-2 px-2 text-slate-500 font-mono text-xs">{src.name}</td>
                          <td className="py-2 px-2">
                            <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${src.active ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>
                              {src.active ? "Yes" : "No"}
                            </span>
                          </td>
                          <td className="py-2 px-2">
                            <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${src.billable ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-500"}`}>
                              {src.billable ? "Yes" : "No"}
                            </span>
                          </td>
                          <td className="py-2 px-2 text-slate-600">${src.billingRate.toFixed ? src.billingRate.toFixed(2) : src.billingRate}/piece</td>
                          <td className="py-2 px-2">
                            <div className="flex items-center gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 text-xs text-slate-400 hover:text-slate-700"
                                onClick={() => setEditId(src.id)}
                                data-testid={`button-edit-source-${src.id}`}
                              >
                                Edit
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 w-7 p-0 text-red-400 hover:text-red-600 hover:bg-red-50"
                                onClick={() => setDeleteConfirmId(src.id)}
                                data-testid={`button-delete-source-${src.id}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Delete confirmation dialog */}
          {deleteConfirmId !== null && deleteTarget && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" data-testid="dialog-delete-source">
              <div className="bg-white rounded-xl shadow-xl border border-slate-200 p-6 max-w-sm w-full mx-4">
                <h3 className="font-semibold text-slate-800 text-base mb-2">Delete "{deleteTarget.label}"?</h3>
                {deleteTarget.billable && (
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-3 py-2 mb-3">
                    This source has active billing — deleting it will remove it from B2B invoicing.
                  </p>
                )}
                <p className="text-sm text-slate-500 mb-4">This cannot be undone.</p>
                <div className="flex gap-2 justify-end">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-slate-600"
                    onClick={() => setDeleteConfirmId(null)}
                    data-testid="button-cancel-delete-source"
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => deleteMutation.mutate(deleteConfirmId)}
                    disabled={deleteMutation.isPending}
                    data-testid="button-confirm-delete-source"
                  >
                    {deleteMutation.isPending ? "Deleting…" : "Delete"}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Add New Source */}
          <div className="border-t border-slate-100 pt-3">
            <p className="text-xs font-medium text-slate-600 mb-2">Add New Source</p>
            <div className="flex flex-wrap gap-2 items-end">
              <div className="space-y-1">
                <Label className="text-xs text-slate-500">Label (display)</Label>
                <Input
                  value={addLabel}
                  onChange={e => setAddLabel(e.target.value)}
                  placeholder="e.g. Waste Management"
                  className="h-8 text-sm w-44"
                  data-testid="input-new-source-label"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-slate-500">Name (internal key)</Label>
                <Input
                  value={addName}
                  onChange={e => setAddName(e.target.value)}
                  placeholder="auto-generated"
                  className="h-8 text-sm w-32"
                  data-testid="input-new-source-name"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-slate-500">Rate ($/piece)</Label>
                <Input
                  type="number"
                  value={addRate}
                  onChange={e => setAddRate(e.target.value)}
                  className="h-8 text-sm w-20"
                  data-testid="input-new-source-rate"
                />
              </div>
              <div className="flex items-center gap-1.5 pb-1">
                <input
                  type="checkbox"
                  id="new-source-billable"
                  checked={addBillable}
                  onChange={e => setAddBillable(e.target.checked)}
                  className="cursor-pointer"
                  data-testid="checkbox-new-source-billable"
                />
                <Label htmlFor="new-source-billable" className="text-xs text-slate-500 cursor-pointer">Billable</Label>
              </div>
              <div className="flex items-center gap-1.5 pb-1">
                <input
                  type="checkbox"
                  id="new-source-active"
                  checked={addActive}
                  onChange={e => setAddActive(e.target.checked)}
                  className="cursor-pointer"
                  data-testid="checkbox-new-source-active"
                />
                <Label htmlFor="new-source-active" className="text-xs text-slate-500 cursor-pointer">Active</Label>
              </div>
              <Button
                size="sm"
                className="h-8 bg-[#1B2A4A] text-white hover:bg-[#1B2A4A]/90 text-xs"
                disabled={!addLabel.trim() || createMutation.isPending}
                onClick={() => createMutation.mutate()}
                data-testid="button-add-source"
              >
                {createMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <><Plus className="w-3 h-3 mr-1" />Add</>}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// NEWS TAB
// ==========================================

// ─────────────────────────────────────────────────────────────────────────────
// CERTIFICATES TAB
// ─────────────────────────────────────────────────────────────────────────────

const CERT_DRIVE_URL = "https://drive.google.com/drive/folders/1B9i1F5tVNqB7xWC_lqyuNINb0GdvZ5FY";
const CERT_CLIENT_TYPES = ["University", "Hospitality", "Commercial", "Government", "Nonprofit"];
const EMPTY_CERT_FORM = {
  certNumber: "",
  clientName: "",
  clientType: "University",
  clientLocation: "",
  mattressesRecycled: "",
  poundsDiverted: "",
  issueDate: "",
};

function CertificatesTab() {
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_CERT_FORM });
  const [uploadingId, setUploadingId] = useState<number | null>(null);
  const fileInputRefs = useCallback(() => new Map<number, HTMLInputElement>(), []);
  const inputRefs = fileInputRefs();

  const { data: certs = [], isLoading } = useQuery<RecyclingCertificate[]>({
    queryKey: ["/api/certificates"],
  });

  const createMutation = useMutation({
    mutationFn: (data: typeof EMPTY_CERT_FORM) =>
      apiRequest("POST", "/api/certificates", {
        ...data,
        mattressesRecycled: Number(data.mattressesRecycled),
        poundsDiverted: Number(data.poundsDiverted),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/certificates"] });
      toast({ title: "Certificate created" });
      setShowForm(false);
      setForm({ ...EMPTY_CERT_FORM });
    },
    onError: () => toast({ title: "Failed to create certificate", variant: "destructive" }),
  });

  async function handleUpload(id: number, file: File) {
    setUploadingId(id);
    try {
      const formData = new FormData();
      formData.append("pdf", file);
      const res = await fetch(`/api/certificates/${id}/pdf`, {
        method: "PATCH",
        body: formData,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Upload failed");
      queryClient.invalidateQueries({ queryKey: ["/api/certificates"] });
      toast({ title: "PDF uploaded" });
    } catch {
      toast({ title: "Upload failed", variant: "destructive" });
    } finally {
      setUploadingId(null);
    }
  }

  function triggerUpload(id: number) {
    const el = inputRefs.get(id);
    if (el) el.click();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    createMutation.mutate(form);
  }

  const totalMattresses = certs.reduce((s, c) => s + c.mattressesRecycled, 0);
  const totalLbs = certs.reduce((s, c) => s + c.poundsDiverted, 0);

  return (
    <div className="space-y-5">
      {/* header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h3 className="text-base font-semibold text-white">Recycling Certificates</h3>
          <p className="text-xs text-white/40 mt-0.5">
            {certs.length} clients · {totalMattresses.toLocaleString()} mattresses · {totalLbs.toLocaleString()} lbs diverted
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => { window.open(CERT_DRIVE_URL, "_blank"); setShowForm(true); }}
            className="bg-[#5a9e52] hover:bg-[#5a9e52]/90 text-white text-sm"
            data-testid="button-new-certificate"
          >
            <Award className="w-4 h-4 mr-2" />
            New Certificate
          </Button>
        </div>
      </div>

      {/* inline form */}
      {showForm && (
        <Card className="bg-slate-800 border-white/10 p-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-white font-semibold">Add Certificate Record</p>
            <Button variant="ghost" size="icon" className="text-white/50" onClick={() => { setShowForm(false); setForm({ ...EMPTY_CERT_FORM }); }}>
              <X className="w-4 h-4" />
            </Button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label className="text-white/60 text-xs">Cert #</Label>
                <Input value={form.certNumber} onChange={e => setForm({ ...form, certNumber: e.target.value })} required placeholder="e.g. 104" className="bg-slate-700 border-white/10 text-white placeholder:text-white/30 text-sm" data-testid="input-cert-number" />
              </div>
              <div className="space-y-1.5 col-span-2">
                <Label className="text-white/60 text-xs">Client Name</Label>
                <Input value={form.clientName} onChange={e => setForm({ ...form, clientName: e.target.value })} required placeholder="Organization name" className="bg-slate-700 border-white/10 text-white placeholder:text-white/30 text-sm" data-testid="input-cert-client-name" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label className="text-white/60 text-xs">Client Type</Label>
                <Select value={form.clientType} onValueChange={v => setForm({ ...form, clientType: v })}>
                  <SelectTrigger className="bg-slate-700 border-white/10 text-white text-sm" data-testid="select-cert-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CERT_CLIENT_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5 col-span-2">
                <Label className="text-white/60 text-xs">Location</Label>
                <Input value={form.clientLocation} onChange={e => setForm({ ...form, clientLocation: e.target.value })} required placeholder="City, IL" className="bg-slate-700 border-white/10 text-white placeholder:text-white/30 text-sm" data-testid="input-cert-location" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label className="text-white/60 text-xs">Mattresses</Label>
                <Input type="number" min="1" value={form.mattressesRecycled} onChange={e => setForm({ ...form, mattressesRecycled: e.target.value })} required className="bg-slate-700 border-white/10 text-white text-sm" data-testid="input-cert-mattresses" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-white/60 text-xs">Lbs Diverted</Label>
                <Input type="number" min="1" value={form.poundsDiverted} onChange={e => setForm({ ...form, poundsDiverted: e.target.value })} required className="bg-slate-700 border-white/10 text-white text-sm" data-testid="input-cert-lbs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-white/60 text-xs">Issue Date</Label>
                <Input type="date" value={form.issueDate} onChange={e => setForm({ ...form, issueDate: e.target.value })} required className="bg-slate-700 border-white/10 text-white text-sm" data-testid="input-cert-date" />
              </div>
            </div>
            <div className="flex gap-3">
              <Button type="submit" disabled={createMutation.isPending} className="bg-[#5a9e52] hover:bg-[#5a9e52]/90 text-white text-sm" data-testid="button-submit-cert">
                {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Save Certificate
              </Button>
              <Button type="button" variant="ghost" className="text-white/50 text-sm" onClick={() => { setShowForm(false); setForm({ ...EMPTY_CERT_FORM }); }}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}

      {/* table */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-white/30" /></div>
      ) : certs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center" data-testid="certs-empty">
          <Award className="w-10 h-10 text-white/20 mb-3" />
          <p className="text-white/40 text-sm">No certificates yet</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border border-white/10">
          <table className="w-full text-sm" data-testid="certs-table">
            <thead>
              <tr className="border-b border-white/10 bg-slate-800/60">
                {["Cert #", "Client", "Type", "Location", "Mattresses", "Lbs Diverted", "Date", "PDF", ""].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-white/40 uppercase tracking-wider px-4 py-3 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {certs.map(cert => (
                <tr key={cert.id} className="bg-slate-800/30 hover:bg-slate-800/60 transition-colors" data-testid={`row-cert-${cert.id}`}>
                  <td className="px-4 py-3 font-mono font-bold text-[#5a9e52] whitespace-nowrap">#{cert.certNumber}</td>
                  <td className="px-4 py-3 text-white font-medium whitespace-nowrap">{cert.clientName}</td>
                  <td className="px-4 py-3 text-white/60 whitespace-nowrap">{cert.clientType}</td>
                  <td className="px-4 py-3 text-white/60 whitespace-nowrap">{cert.clientLocation}</td>
                  <td className="px-4 py-3 text-white font-mono whitespace-nowrap">{cert.mattressesRecycled.toLocaleString()}</td>
                  <td className="px-4 py-3 text-white font-mono whitespace-nowrap">{cert.poundsDiverted.toLocaleString()}</td>
                  <td className="px-4 py-3 text-white/60 whitespace-nowrap">{cert.issueDate}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {cert.pdfUrl ? (
                      <a
                        href={cert.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#5a9e52] hover:text-[#5a9e52]/80 font-semibold text-xs"
                        data-testid={`link-cert-pdf-${cert.id}`}
                      >
                        <FileText className="w-3.5 h-3.5" />
                        View PDF
                      </a>
                    ) : (
                      <>
                        <input
                          type="file"
                          accept=".pdf,application/pdf"
                          className="hidden"
                          ref={el => { if (el) inputRefs.set(cert.id, el); }}
                          onChange={e => { const f = e.target.files?.[0]; if (f) handleUpload(cert.id, f); }}
                          data-testid={`input-cert-pdf-upload-${cert.id}`}
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => triggerUpload(cert.id)}
                          disabled={uploadingId === cert.id}
                          className="text-white/50 hover:text-white text-xs px-2 h-7"
                          data-testid={`button-upload-pdf-${cert.id}`}
                        >
                          {uploadingId === cert.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <><Upload className="w-3.5 h-3.5 mr-1" />Upload PDF</>
                          )}
                        </Button>
                      </>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {cert.pdfUrl && (
                      <>
                        <input
                          type="file"
                          accept=".pdf,application/pdf"
                          className="hidden"
                          ref={el => { if (el) inputRefs.set(cert.id, el); }}
                          onChange={e => { const f = e.target.files?.[0]; if (f) handleUpload(cert.id, f); }}
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => triggerUpload(cert.id)}
                          disabled={uploadingId === cert.id}
                          className="text-white/30 hover:text-white/60 text-xs px-2 h-7"
                          data-testid={`button-replace-pdf-${cert.id}`}
                        >
                          {uploadingId === cert.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
                        </Button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const EMPTY_NEWS_FORM = {
  category: "press-releases" as "press-releases" | "in-the-news",
  headline: "",
  date: "",
  dateSort: "",
  source: "",
  excerpt: "",
  fullText: "",
  linkUrl: "",
  linkLabel: "",
};

function ArticlesContent() {
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<NewsItem | null>(null);
  const [form, setForm] = useState({ ...EMPTY_NEWS_FORM });
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const { data: newsItems = [], isLoading } = useQuery<NewsItem[]>({
    queryKey: ["/api/news"],
  });

  const createMutation = useMutation({
    mutationFn: (data: typeof EMPTY_NEWS_FORM) =>
      apiRequest("POST", "/api/news", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news"] });
      toast({ title: "News item created" });
      setShowForm(false);
      setForm({ ...EMPTY_NEWS_FORM });
    },
    onError: () => toast({ title: "Failed to create news item", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: typeof EMPTY_NEWS_FORM }) =>
      apiRequest("PATCH", `/api/news/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news"] });
      toast({ title: "News item updated" });
      setEditingItem(null);
      setForm({ ...EMPTY_NEWS_FORM });
    },
    onError: () => toast({ title: "Failed to update news item", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/news/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news"] });
      toast({ title: "News item deleted" });
      setDeleteConfirmId(null);
    },
    onError: () => toast({ title: "Failed to delete news item", variant: "destructive" }),
  });

  function openCreate() {
    setEditingItem(null);
    setForm({ ...EMPTY_NEWS_FORM });
    setShowForm(true);
  }

  function openEdit(item: NewsItem) {
    setEditingItem(item);
    setForm({
      category: item.category as "press-releases" | "in-the-news",
      headline: item.headline,
      date: item.date,
      dateSort: item.dateSort,
      source: item.source,
      excerpt: item.excerpt,
      fullText: item.fullText ?? "",
      linkUrl: item.linkUrl ?? "",
      linkLabel: item.linkLabel ?? "",
    });
    setShowForm(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      ...form,
      fullText: form.fullText || undefined,
      linkUrl: form.linkUrl || undefined,
      linkLabel: form.linkLabel || undefined,
    } as typeof EMPTY_NEWS_FORM;
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  }

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">News &amp; Press</h2>
          <p className="text-sm text-white/50 mt-0.5">Manage press releases and media coverage</p>
        </div>
        {!showForm && (
          <Button
            onClick={openCreate}
            className="bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white"
            data-testid="button-add-news"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Article
          </Button>
        )}
      </div>
      {showForm && (
        <Card className="bg-slate-800 border-white/10 p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-white font-semibold text-lg">
              {editingItem ? "Edit Article" : "New Article"}
            </h3>
            <Button
              variant="ghost"
              size="icon"
              className="text-white/60"
              onClick={() => { setShowForm(false); setEditingItem(null); setForm({ ...EMPTY_NEWS_FORM }); }}
              data-testid="button-cancel-news-form"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-white/70 text-sm">Category</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm({ ...form, category: v as "press-releases" | "in-the-news" })}
                >
                  <SelectTrigger className="bg-slate-700 border-white/10 text-white" data-testid="select-news-category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="press-releases">Press Release</SelectItem>
                    <SelectItem value="in-the-news">In The News</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-white/70 text-sm">Source</Label>
                <Input
                  value={form.source}
                  onChange={(e) => setForm({ ...form, source: e.target.value })}
                  placeholder="e.g. Kernovate, Pantagraph"
                  required
                  className="bg-slate-700 border-white/10 text-white placeholder:text-white/30"
                  data-testid="input-news-source"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-white/70 text-sm">Headline</Label>
              <Input
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
                placeholder="Article headline"
                required
                className="bg-slate-700 border-white/10 text-white placeholder:text-white/30"
                data-testid="input-news-headline"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-white/70 text-sm">Display Date</Label>
                <Input
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  placeholder="e.g. January 14, 2026"
                  required
                  className="bg-slate-700 border-white/10 text-white placeholder:text-white/30"
                  data-testid="input-news-date"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-white/70 text-sm">Sort Date (YYYY-MM-DD)</Label>
                <Input
                  value={form.dateSort}
                  onChange={(e) => setForm({ ...form, dateSort: e.target.value })}
                  placeholder="e.g. 2026-01-14"
                  required
                  pattern="\d{4}-\d{2}-\d{2}"
                  className="bg-slate-700 border-white/10 text-white placeholder:text-white/30"
                  data-testid="input-news-date-sort"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-white/70 text-sm">Excerpt</Label>
              <Textarea
                value={form.excerpt}
                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                placeholder="Short summary shown on the news page"
                required
                rows={3}
                className="bg-slate-700 border-white/10 text-white placeholder:text-white/30 resize-none"
                data-testid="textarea-news-excerpt"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-white/70 text-sm">Full Text <span className="text-white/30">(optional — leave blank to use a link instead)</span></Label>
              <Textarea
                value={form.fullText}
                onChange={(e) => setForm({ ...form, fullText: e.target.value })}
                placeholder="Full article body — will show a 'Read Full Article' toggle on the news page"
                rows={5}
                className="bg-slate-700 border-white/10 text-white placeholder:text-white/30 resize-none"
                data-testid="textarea-news-full-text"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-white/70 text-sm">External Link URL <span className="text-white/30">(optional)</span></Label>
                <Input
                  value={form.linkUrl}
                  onChange={(e) => setForm({ ...form, linkUrl: e.target.value })}
                  placeholder="https://..."
                  className="bg-slate-700 border-white/10 text-white placeholder:text-white/30"
                  data-testid="input-news-link-url"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-white/70 text-sm">Link Label <span className="text-white/30">(optional)</span></Label>
                <Input
                  value={form.linkLabel}
                  onChange={(e) => setForm({ ...form, linkLabel: e.target.value })}
                  placeholder="Read the full story"
                  className="bg-slate-700 border-white/10 text-white placeholder:text-white/30"
                  data-testid="input-news-link-label"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                type="submit"
                disabled={isPending}
                className="bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white"
                data-testid="button-submit-news"
              >
                {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {editingItem ? "Save Changes" : "Publish Article"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="text-white/60"
                onClick={() => { setShowForm(false); setEditingItem(null); setForm({ ...EMPTY_NEWS_FORM }); }}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 text-white/40 animate-spin" />
        </div>
      ) : newsItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center" data-testid="news-admin-empty">
          <Newspaper className="w-10 h-10 text-white/20 mb-3" />
          <p className="text-white/40 text-base">No news articles yet</p>
          <p className="text-white/25 text-sm mt-1">Click "Add Article" to publish the first one.</p>
        </div>
      ) : (
        <div className="space-y-3" data-testid="news-admin-list">
          {newsItems.map((item) => (
            <Card
              key={item.id}
              className="bg-slate-800 border-white/10 p-4"
              data-testid={`news-admin-card-${item.id}`}
            >
              <div className="flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className={`text-xs font-semibold uppercase px-2 py-0.5 rounded-full ${
                      item.category === "press-releases"
                        ? "bg-[#FF6B35]/20 text-[#FF6B35]"
                        : "bg-blue-500/20 text-blue-400"
                    }`}>
                      {item.category === "press-releases" ? "Press Release" : "In The News"}
                    </span>
                    <span className="text-white/40 text-xs">{item.date}</span>
                    <span className="text-white/40 text-xs">· {item.source}</span>
                    {item.linkUrl && (
                      <a
                        href={item.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:text-blue-300"
                        data-testid={`news-admin-link-${item.id}`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                  <p className="text-white font-semibold text-sm leading-snug truncate" data-testid={`news-admin-headline-${item.id}`}>
                    {item.headline}
                  </p>
                  <p className="text-white/40 text-xs mt-1 line-clamp-2">{item.excerpt}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-white/50 hover:text-white"
                    onClick={() => openEdit(item)}
                    data-testid={`button-edit-news-${item.id}`}
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  {deleteConfirmId === item.id ? (
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-400 hover:text-red-300 text-xs px-2"
                        onClick={() => deleteMutation.mutate(item.id)}
                        disabled={deleteMutation.isPending}
                        data-testid={`button-confirm-delete-news-${item.id}`}
                      >
                        {deleteMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : "Confirm"}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-white/50 text-xs px-2"
                        onClick={() => setDeleteConfirmId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-white/50 hover:text-red-400"
                      onClick={() => setDeleteConfirmId(item.id)}
                      data-testid={`button-delete-news-${item.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function NewsTab() {
  const [subTab, setSubTab] = useState<"articles" | "certificates">("articles");
  return (
    <div className="space-y-5">
      <div className="flex gap-1 p-1 rounded-md w-fit" style={{ backgroundColor: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
        {([["articles", "Articles", Newspaper], ["certificates", "Certificates", Award]] as const).map(([key, label, Icon]) => (
          <button
            key={key}
            onClick={() => setSubTab(key)}
            data-testid={`tab-news-${key}`}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded transition-colors ${
              subTab === key
                ? "bg-slate-700 text-white"
                : "text-white/50 hover:text-white/80"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>
      {subTab === "articles" ? <ArticlesContent /> : <CertificatesTab />}
    </div>
  );
}

function SettingsTab() {
  const { toast } = useToast();
  const [newEmail, setNewEmail] = useState("");

  const { data: adminUsersList = [], isLoading } = useQuery<{ id: number; email: string; addedBy: string | null; createdAt: string | null }[]>({
    queryKey: ["/api/admin/users"],
  });

  const addMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/admin/users", { email: newEmail.trim() });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to add admin");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "Admin added", description: `${newEmail.trim()} can now access the admin dashboard.` });
      setNewEmail("");
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/admin/users/${id}`);
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to remove admin");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "Admin removed" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim()) return;
    addMutation.mutate();
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-xl font-bold text-white mb-1">Admin Users</h2>
        <p className="text-sm text-white/50">
          Add or remove people who can log in to the admin dashboard. They must have a Replit account with the email you enter here.
        </p>
      </div>

      <Card className="bg-slate-800 border-white/10 p-5 space-y-4">
        <p className="text-xs font-semibold text-white/40 uppercase tracking-wider">Add New Admin</p>
        <form onSubmit={handleAdd} className="flex gap-2">
          <Input
            type="email"
            placeholder="name@example.com"
            value={newEmail}
            onChange={e => setNewEmail(e.target.value)}
            className="bg-slate-700 border-white/10 text-white placeholder:text-white/30 flex-1"
            data-testid="input-new-admin-email"
          />
          <Button
            type="submit"
            disabled={addMutation.isPending || !newEmail.trim()}
            className="bg-springs hover:bg-[#245a3e] text-white shrink-0"
            data-testid="button-add-admin"
          >
            {addMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Plus className="w-4 h-4 mr-1.5" />Add Admin</>}
          </Button>
        </form>
      </Card>

      <Card className="bg-slate-800 border-white/10 p-5 space-y-3">
        <p className="text-xs font-semibold text-white/40 uppercase tracking-wider">Current Admins (Database)</p>
        {isLoading ? (
          <div className="flex items-center gap-2 text-white/50 text-sm py-2">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading…
          </div>
        ) : adminUsersList.length === 0 ? (
          <p className="text-white/40 text-sm py-2">No additional admins added yet. Admins from the environment variable are always active.</p>
        ) : (
          <div className="divide-y divide-white/5">
            {adminUsersList.map(u => (
              <div key={u.id} className="flex items-center justify-between py-2.5 gap-3" data-testid={`row-admin-user-${u.id}`}>
                <div className="min-w-0">
                  <p className="text-white text-sm font-medium truncate" data-testid={`text-admin-email-${u.id}`}>{u.email}</p>
                  {u.addedBy && (
                    <p className="text-white/30 text-xs truncate">Added by {u.addedBy}{u.createdAt ? ` · ${new Date(u.createdAt).toLocaleDateString()}` : ""}</p>
                  )}
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => removeMutation.mutate(u.id)}
                  disabled={removeMutation.isPending}
                  className="text-red-400/60 hover:text-red-400 hover:bg-red-400/10 shrink-0"
                  data-testid={`button-remove-admin-${u.id}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="bg-slate-700/30 border-white/5 p-4">
        <div className="flex gap-2.5 items-start">
          <Key className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
          <div className="space-y-1">
            <p className="text-white/70 text-sm font-medium">Environment Variable Admins</p>
            <p className="text-white/40 text-xs leading-relaxed">
              Admins listed in the <code className="bg-white/10 px-1 rounded text-white/60">ADMIN_EMAILS</code> environment variable always have access and do not appear in this list. They cannot be removed from here.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

const tabs: { key: TabKey; label: string; icon: typeof Calendar }[] = [
  { key: "calendar", label: "Calendar", icon: CalendarDays },
  { key: "recycling", label: "Recycling", icon: Recycle },
  { key: "referrals", label: "Referrals", icon: Building2 },
  { key: "warehouse", label: "Warehouse", icon: Warehouse },
  { key: "billing", label: "Billing", icon: Receipt },
  { key: "news", label: "News", icon: Newspaper },
  { key: "settings", label: "Settings", icon: Shield },
];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<TabKey>("calendar");
  const { user, isLoading: authLoading, isAuthenticated: isAuthed } = useAuth();
  const { toast } = useToast();
  const today = new Date().toLocaleDateString("en-US", {
    timeZone: CHICAGO_TZ,
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  useEffect(() => {
    if (!authLoading && !isAuthed) {
      toast({ title: "Unauthorized", description: "Please log in to access the admin dashboard.", variant: "destructive" });
      setTimeout(() => { window.location.href = "/api/login"; }, 500);
    }
  }, [isAuthed, authLoading]);

  if (authLoading) {
    return (
      <div className="fixed inset-0 z-[100] bg-slate-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-white animate-spin" />
      </div>
    );
  }

  if (!isAuthed) {
    return null;
  }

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
        <div className="flex items-center gap-2">
          {user && (
            <span className="text-xs text-white/60" data-testid="text-admin-user">
              {user.firstName || user.email}
            </span>
          )}
          <a href="/api/logout" data-testid="link-logout">
            <Button variant="ghost" size="sm" className="text-white/60 hover:text-white text-xs">
              Log out
            </Button>
          </a>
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

      <ImpactStatsBar />

      {activeTab === "billing" ? (
        <div className="flex-1 overflow-hidden flex flex-col">
          <BillingManager embedded />
        </div>
      ) : (
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-900">
          <div className="max-w-7xl mx-auto">
            <FinancialStats />
            {activeTab === "calendar" && <CalendarTab />}
            {activeTab === "recycling" && <RecyclingTab />}
            {activeTab === "referrals" && <ReferralsTab />}
            {activeTab === "news" && <NewsTab />}
            {activeTab === "settings" && <SettingsTab />}
            {activeTab === "warehouse" && (
              <div className="space-y-8">
                <WarehouseIntakeTab />
                <InventoryTab />
                <ManageSourcesSection />
              </div>
            )}
          </div>
        </main>
      )}
    </div>
  );
}