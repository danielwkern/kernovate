import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Trash2, Printer, Warehouse, ClipboardList, Scale, RotateCcw, CheckCircle, Scan, Paperclip, Upload, Download, X, Pencil, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import JsBarcode from "jsbarcode";
import type { WarehouseIntake } from "@shared/schema";

// ─── Constants ────────────────────────────────────────────────────────────────

type ItemSize = "Twin" | "Full" | "Queen" | "King";
type ItemType = "mattress" | "boxspring" | "appliance" | "grill" | "plasticBags" | "custom";
type ItemDest = "recycle" | "beds";

const WEIGHTS: Record<ItemSize, number> = { Twin: 45, Full: 55, Queen: 65, King: 75 };

const SIZES: { label: string; value: ItemSize; short: string }[] = [
  { label: "Twin", value: "Twin", short: "T" },
  { label: "Full", value: "Full", short: "F" },
  { label: "Queen", value: "Queen", short: "Q" },
  { label: "King", value: "King", short: "K" },
];

const TYPES: { label: string; value: ItemType; short: string }[] = [
  { label: "Mattress", value: "mattress", short: "Matt" },
  { label: "Box Spring", value: "boxspring", short: "Box" },
];

type WarehouseSource = { id: number; name: string; label: string; active: boolean; billable: boolean; billingRate: number };

function getSourceLabel(val: string, sources: WarehouseSource[]) {
  const found = sources.find(s => s.name === val);
  return found?.label ?? val;
}

// ─── Unique ID generator ──────────────────────────────────────────────────────

let _counter = 0;
function uid() {
  return `${Date.now().toString(36)}-${(++_counter).toString(36)}`;
}

function genTrackingId(size: ItemSize, type: ItemType, dest: ItemDest) {
  const prefix = dest === "beds" ? "BEDS" : "REC";
  const s = size[0];
  const t = type === "mattress" ? "M" : "BS";
  const ts = Date.now().toString(36).toUpperCase().slice(-5);
  return `KW-${prefix}-${s}${t}-${ts}`;
}

// ─── Beep utility ─────────────────────────────────────────────────────────────

function beep(freq = 880, durationMs = 120) {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = "square";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + durationMs / 1000);
    osc.onended = () => ctx.close();
  } catch {}
}

// ─── Session item type ────────────────────────────────────────────────────────

interface SessionItem {
  localId: string;
  size: ItemSize;
  type: ItemType;
  dest: ItemDest;
  weight: number;
  trackingId: string;
  scannedCode?: string;
}

// ─── BarcodeLabel print component (renders to SVG via JsBarcode) ──────────────

function BarcodeLabel({ item }: { item: SessionItem }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const today = new Date().toLocaleDateString("en-US", {
    timeZone: "America/Chicago",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  useEffect(() => {
    if (svgRef.current) {
      try {
        JsBarcode(svgRef.current, item.trackingId, {
          format: "CODE128",
          width: 2,
          height: 50,
          displayValue: false,
          margin: 0,
        });
      } catch {}
    }
  }, [item.trackingId]);

  const typeLabel = item.type === "mattress" ? "Mattress" : "Box Spring";
  const destLabel = item.dest === "beds" ? "BEDS Program" : "Recycle";
  const destColor = item.dest === "beds" ? "#1B2A4A" : "#FF6B35";

  return (
    <div className="label-page" style={{ pageBreakAfter: "always" }}>
      <div style={{ fontFamily: "Arial, sans-serif", padding: "8px 12px", width: "100%", boxSizing: "border-box" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
          <span style={{ fontSize: "11px", fontWeight: "bold", color: "#2F6F4E" }}>KERNOVATE</span>
          <span style={{ fontSize: "9px", color: "#666" }}>McLean County, IL</span>
        </div>
        <div style={{ borderTop: "1px solid #ccc", paddingTop: "6px", marginBottom: "6px" }}>
          <div style={{ fontSize: "22px", fontWeight: "bold", color: "#1B2A4A" }}>
            {item.size} {typeLabel}
          </div>
          <div style={{ fontSize: "12px", marginTop: "2px" }}>
            <span style={{
              display: "inline-block",
              background: destColor,
              color: "#fff",
              padding: "2px 8px",
              borderRadius: "3px",
              fontWeight: "bold",
              fontSize: "11px",
            }}>
              {destLabel}
            </span>
          </div>
        </div>
        <div style={{ textAlign: "center", marginBottom: "4px" }}>
          <svg ref={svgRef} style={{ width: "100%", maxWidth: "240px" }} />
        </div>
        <div style={{ textAlign: "center" }}>
          <span style={{ fontFamily: "monospace", fontSize: "9px", color: "#444", letterSpacing: "0.5px" }}>
            {item.trackingId}
          </span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "6px", fontSize: "9px", color: "#888", borderTop: "1px solid #eee", paddingTop: "4px" }}>
          <span>{today}</span>
          <span>{item.weight} lbs</span>
        </div>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function WarehouseIntakeTab() {
  const { toast } = useToast();

  // Fetch sources from API — always refetch on mount so newly added sources appear immediately
  const { data: warehouseSources = [] } = useQuery<WarehouseSource[]>({
    queryKey: ["/api/warehouse/sources"],
    staleTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });

  // session state
  const [customCategory, setCustomCategory] = useState("");
  const [source, setSource] = useState("");
  const [customSource, setCustomSource] = useState("");
  const [bolNumber, setBolNumber] = useState("");
  const [loggedBy, setLoggedBy] = useState("");
  const [notes, setNotes] = useState("");
  const [sourceError, setSourceError] = useState(false);

  // BOL file upload state
  const [lastSavedIntakeId, setLastSavedIntakeId] = useState<number | null>(null);
  const [bolFile, setBolFile] = useState<File | null>(null);
  const [bolUploading, setBolUploading] = useState(false);
  const [bolUploaded, setBolUploaded] = useState(false);
  const bolFileInputRef = useRef<HTMLInputElement>(null);

  // Edit / Delete state
  const [editingIntake, setEditingIntake] = useState<WarehouseIntake | null>(null);
  const [deletingIntake, setDeletingIntake] = useState<WarehouseIntake | null>(null);
  const [editForm, setEditForm] = useState<Record<string, any>>({});

  // Invoiced batch IDs — fetched so we can disable edit/delete on invoiced batches
  const { data: invoicedIds = [] } = useQuery<number[]>({
    queryKey: ["/api/warehouse-intake/invoiced-ids"],
    staleTime: 30_000,
    refetchOnMount: true,
  });
  const invoicedSet = useMemo(() => new Set(invoicedIds), [invoicedIds]);

  // 3-tap drilldown
  const [drillStep, setDrillStep] = useState<"size" | "type" | "dest">("size");
  const [pendingSize, setPendingSize] = useState<ItemSize | null>(null);
  const [pendingType, setPendingType] = useState<ItemType | null>(null);
  const [pendingQty, setPendingQty] = useState(1);

  // Other-items quantity
  const [otherQty, setOtherQty] = useState(1);

  // session items
  const [sessionItems, setSessionItems] = useState<SessionItem[]>([]);

  // scan feedback
  const [scanning, setScanning] = useState(false);
  const [flashGreen, setFlashGreen] = useState(false);

  // print mode
  const [printItems, setPrintItems] = useState<SessionItem[]>([]);
  const printTriggerRef = useRef(false);

  // barcode scanner buffer
  const scanBuffer = useRef("");
  const scanTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastKeyTime = useRef(0);

  const { data: intakes = [], isLoading } = useQuery<WarehouseIntake[]>({
    queryKey: ["/api/warehouse-intake"],
  });

  // ── Inventory adjust call ──────────────────────────────────────────────────
  const adjustInventory = useCallback(async (
    itemType: string,
    size: string,
    condition: "rehome_ready" | "to_recycle",
    delta: number
  ) => {
    await apiRequest("POST", "/api/inventory/adjust", { itemType, size: size.toLowerCase(), condition, delta });
  }, []);

  // ── Process batch mutation ────────────────────────────────────────────────
  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!source) throw new Error("SELECT_SOURCE");
      if (sessionItems.length === 0) throw new Error("NO_ITEMS");

      // Tally counts per size/type for warehouse intake log
      const counts: Record<string, number> = {
        mattressTwin: 0, mattressFull: 0, mattressQueen: 0, mattressKing: 0,
        boxspringTwin: 0, boxspringFull: 0, boxspringQueen: 0, boxspringKing: 0,
        appliance: 0, grill: 0, plasticBags: 0, custom: 0,
      };

      for (const item of sessionItems) {
        if (item.type === "appliance" || item.type === "grill" || item.type === "plasticBags" || item.type === "custom") {
          counts[item.type] = (counts[item.type] ?? 0) + 1;
        } else {
          const key = `${item.type}${item.size}` as keyof typeof counts;
          counts[key] = (counts[key] ?? 0) + 1;
        }
      }

      const totalWeight = sessionItems.reduce((s, i) => s + i.weight, 0);

      // POST warehouse intake (server syncs all items to to_recycle)
      const intakeRes = await apiRequest("POST", "/api/warehouse-intake", {
        source,
        customSource: source === "other" ? customSource : null,
        bolNumber: bolNumber.trim() || null,
        loggedBy: loggedBy || null,
        notes: notes || null,
        totalWeight,
        status: "completed",
        ...counts,
      });
      const savedIntake = await intakeRes.json().catch(() => null) as { id: number } | null;

      // Re-route BEDS items: add to rehome_ready, subtract from to_recycle
      const bedsItems = sessionItems.filter(i => i.dest === "beds");
      const bedsBySizeType = bedsItems.reduce<Record<string, { type: ItemType; size: string; count: number }>>(
        (acc, item) => {
          const key = `${item.type}-${item.size.toLowerCase()}`;
          if (!acc[key]) acc[key] = { type: item.type, size: item.size.toLowerCase(), count: 0 };
          acc[key].count++;
          return acc;
        }, {}
      );

      for (const { type, size, count } of Object.values(bedsBySizeType)) {
        await adjustInventory(type, size, "rehome_ready", count);
        await adjustInventory(type, size, "to_recycle", -count);
      }

      return { items: sessionItems, intakeId: savedIntake?.id ?? null };
    },
    onSuccess: ({ items: processedItems, intakeId }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/warehouse-intake"] });
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      queryClient.invalidateQueries({ queryKey: ["/api/impact-stats"] });

      const bedsForPrint = processedItems.filter(i => i.dest === "beds");
      if (bedsForPrint.length > 0) {
        setPrintItems(bedsForPrint);
        printTriggerRef.current = true;
      }

      toast({
        title: "Batch processed",
        description: `${processedItems.length} item${processedItems.length !== 1 ? "s" : ""} saved. Attach a BOL scan below.`,
      });

      // Offer BOL file upload after successful save
      if (intakeId) {
        setLastSavedIntakeId(intakeId);
        setBolFile(null);
        setBolUploaded(false);
      }

      resetSession();
    },
    onError: (err: any) => {
      const msg = err?.message ?? "";
      if (msg === "SELECT_SOURCE") {
        setSourceError(true);
        toast({ title: "Source required", description: "Please select a source before processing.", variant: "destructive" });
      } else if (msg === "NO_ITEMS") {
        toast({ title: "No items", description: "Add at least one item to the session.", variant: "destructive" });
      } else {
        toast({ title: "Error", description: "Failed to process batch. Please try again.", variant: "destructive" });
      }
    },
  });

  // ── Print trigger after React re-render with print items ──────────────────
  useEffect(() => {
    if (printTriggerRef.current && printItems.length > 0) {
      printTriggerRef.current = false;
      // Small delay so SVGs render before printing
      setTimeout(() => window.print(), 700);
    }
  }, [printItems]);

  // ── Add item(s) to session ────────────────────────────────────────────────
  const addItem = useCallback((size: ItemSize, type: ItemType, dest: ItemDest, scannedCode?: string) => {
    const item: SessionItem = {
      localId: uid(),
      size,
      type,
      dest,
      weight: WEIGHTS[size],
      trackingId: genTrackingId(size, type, dest),
      scannedCode,
    };
    setSessionItems(prev => [...prev, item]);
    beep();
    setFlashGreen(true);
    setTimeout(() => setFlashGreen(false), 600);
  }, []);

  const addItems = useCallback((size: ItemSize, type: ItemType, dest: ItemDest, count: number, scannedCode?: string) => {
    const newItems: SessionItem[] = Array.from({ length: Math.max(1, count) }, () => ({
      localId: uid(),
      size,
      type,
      dest,
      weight: WEIGHTS[size],
      trackingId: genTrackingId(size, type, dest),
      scannedCode,
    }));
    setSessionItems(prev => [...prev, ...newItems]);
    beep();
    setFlashGreen(true);
    setTimeout(() => setFlashGreen(false), 600);
  }, []);

  // ── 3-tap drilldown handlers ──────────────────────────────────────────────
  const handleSizeSelect = (size: ItemSize) => {
    setPendingSize(size);
    setDrillStep("type");
  };

  const handleTypeSelect = (type: ItemType) => {
    setPendingType(type);
    setDrillStep("dest");
  };

  const handleDestSelect = (dest: ItemDest) => {
    if (pendingSize && pendingType) {
      addItems(pendingSize, pendingType, dest, pendingQty);
    }
    resetDrill();
  };

  const resetDrill = () => {
    setDrillStep("size");
    setPendingSize(null);
    setPendingType(null);
    setPendingQty(1);
  };

  const resetSession = () => {
    setSource("");
    setCustomSource("");
    setBolNumber("");
    setLoggedBy("");
    setNotes("");
    setSessionItems([]);
    setSourceError(false);
    resetDrill();
  };

  const removeItem = (localId: string) => {
    setSessionItems(prev => prev.filter(i => i.localId !== localId));
  };

  // ── Barcode scanner listener ──────────────────────────────────────────────
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in a text field
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;

      const now = Date.now();
      const timeSinceLast = now - lastKeyTime.current;
      lastKeyTime.current = now;

      if (e.key === "Enter") {
        const code = scanBuffer.current.trim();
        scanBuffer.current = "";
        if (scanTimeout.current) clearTimeout(scanTimeout.current);

        if (code.length >= 4) {
          // Try to parse structured barcode: KW-TWIN-MATTRESS-BEDS etc.
          parseScan(code);
        }
        return;
      }

      // Fast typing = scanner (< 50ms between chars). Accumulate.
      if (timeSinceLast < 80 || scanBuffer.current.length > 0) {
        if (e.key.length === 1) {
          scanBuffer.current += e.key;
        }
        if (scanTimeout.current) clearTimeout(scanTimeout.current);
        scanTimeout.current = setTimeout(() => {
          // Stale buffer — scanner stopped mid-code; clear it
          scanBuffer.current = "";
        }, 300);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const parseScan = useCallback((code: string) => {
    // Expected format: KW-{DEST}-{SIZE_INITIAL}{TYPE_INITIAL}-{TS}
    // e.g. KW-BEDS-QM-X3F2A  or  KW-REC-TBS-Y2Z1B
    // Also accept free-form: will just log as "scanned" and prompt type selection
    const upper = code.toUpperCase();
    const sizeMap: Record<string, ItemSize> = { T: "Twin", F: "Full", Q: "Queen", K: "King" };
    const typeMap: Record<string, ItemType> = { M: "mattress", BS: "boxspring" };

    // Try structured parse
    const match = upper.match(/^KW-(BEDS|REC)-([TFQK])(M|BS)-/);
    if (match) {
      const dest: ItemDest = match[1] === "BEDS" ? "beds" : "recycle";
      const size = sizeMap[match[2]];
      const type = typeMap[match[3]];
      if (size && type) {
        setScanning(true);
        setTimeout(() => setScanning(false), 1200);
        addItem(size, type, dest, code);
        toast({ title: "Item scanned", description: `${size} ${type} → ${dest === "beds" ? "BEDS" : "Recycle"}` });
        return;
      }
    }

    // Unrecognized scan — just beep and show toast
    beep(440, 200);
    toast({ title: "Unrecognized scan", description: `Code: ${code}`, variant: "destructive" });
  }, [addItem, toast]);

  // ── Edit / Delete mutations ───────────────────────────────────────────────
  const editMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Record<string, any> }) => {
      const res = await apiRequest("PATCH", `/api/warehouse-intake/${id}`, data);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error((err as any).message || "Failed to update batch");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/warehouse-intake"] });
      queryClient.invalidateQueries({ queryKey: ["/api/billing/vendors/batches"] });
      setEditingIntake(null);
      toast({ title: "Batch updated", description: "The batch has been saved." });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/warehouse-intake/${id}`);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error((err as any).message || "Failed to delete batch");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/warehouse-intake"] });
      queryClient.invalidateQueries({ queryKey: ["/api/billing/vendors/batches"] });
      setDeletingIntake(null);
      toast({ title: "Batch deleted", description: "The batch and its BOL file have been removed." });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const openEditModal = useCallback((intake: WarehouseIntake) => {
    setEditForm({
      source: intake.source,
      customSource: intake.customSource || "",
      bolNumber: intake.bolNumber || "",
      mattressTwin: intake.mattressTwin,
      mattressFull: intake.mattressFull,
      mattressQueen: intake.mattressQueen,
      mattressKing: intake.mattressKing,
      boxspringTwin: intake.boxspringTwin,
      boxspringFull: intake.boxspringFull,
      boxspringQueen: intake.boxspringQueen,
      boxspringKing: intake.boxspringKing,
      appliance: intake.appliance,
      grill: intake.grill,
      plasticBags: intake.plasticBags ?? 0,
      custom: intake.custom,
      totalWeight: intake.totalWeight ?? "",
      loggedBy: intake.loggedBy || "",
      notes: intake.notes || "",
    });
    setEditingIntake(intake);
  }, []);

  const handleEditSave = useCallback(() => {
    if (!editingIntake) return;
    const data: Record<string, any> = { ...editForm };
    // Coerce number fields
    const numFields = [
      "mattressTwin","mattressFull","mattressQueen","mattressKing",
      "boxspringTwin","boxspringFull","boxspringQueen","boxspringKing",
      "appliance","grill","custom","totalWeight",
    ];
    for (const f of numFields) {
      data[f] = data[f] === "" || data[f] === undefined ? null : Number(data[f]);
    }
    if (data.source !== "other") data.customSource = null;
    editMutation.mutate({ id: editingIntake.id, data });
  }, [editingIntake, editForm, editMutation]);

  // ── BOL file upload handler ───────────────────────────────────────────────
  const uploadBolFile = useCallback(async (intakeId: number, file: File) => {
    setBolUploading(true);
    try {
      const fd = new FormData();
      fd.append("bolFile", file);
      const res = await fetch(`/api/warehouse-intake/${intakeId}/bol`, {
        method: "POST",
        credentials: "include",
        body: fd,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error((err as any).message || "Upload failed");
      }
      setBolUploaded(true);
      setBolFile(null);
      queryClient.invalidateQueries({ queryKey: ["/api/warehouse-intake"] });
      toast({ title: "BOL attached", description: "Bill of Lading saved to this batch." });
    } catch (err: any) {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    } finally {
      setBolUploading(false);
    }
  }, [toast]);

  // ── Derived: selected source info ─────────────────────────────────────────
  const selectedSource = warehouseSources.find(s => s.name === source);
  const isBillable = selectedSource?.billable === true;
  const bolValid = !isBillable || bolNumber.trim().length > 0;

  // ── Derived stats ─────────────────────────────────────────────────────────
  const totalWeightAll = intakes.reduce((s, i) => s + (i.totalWeight || 0), 0);
  const totalItemsAll = intakes.reduce((s, i) =>
    s + i.mattressTwin + i.mattressFull + i.mattressQueen + i.mattressKing
    + i.boxspringTwin + i.boxspringFull + i.boxspringQueen + i.boxspringKing
    + (i.appliance ?? 0) + (i.grill ?? 0) + (i.plasticBags ?? 0) + (i.custom ?? 0), 0);

  const sessionWeight = sessionItems.reduce((s, i) => s + i.weight, 0);
  const sessionBeds = sessionItems.filter(i => i.dest === "beds").length;
  const sessionRecycle = sessionItems.filter(i => i.dest === "recycle").length;

  const sourceBreakdown = useMemo(() => {
    const map: Record<string, { count: number; weight: number }> = {};
    for (const intake of intakes) {
      const key = intake.source === "other" ? (intake.customSource || "Other") : getSourceLabel(intake.source, warehouseSources);
      if (!map[key]) map[key] = { count: 0, weight: 0 };
      map[key].count += intake.mattressTwin + intake.mattressFull + intake.mattressQueen + intake.mattressKing
        + intake.boxspringTwin + intake.boxspringFull + intake.boxspringQueen + intake.boxspringKing
        + (intake.appliance ?? 0) + (intake.grill ?? 0) + (intake.plasticBags ?? 0) + (intake.custom ?? 0);
      map[key].weight += intake.totalWeight || 0;
    }
    return Object.entries(map).sort((a, b) => b[1].count - a[1].count);
  }, [intakes]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-[#FF6B35] animate-spin" />
      </div>
    );
  }

  // ── Drill-pad label ───────────────────────────────────────────────────────
  const drillLabel = () => {
    if (drillStep === "size") return "Select Size";
    if (drillStep === "type") return `${pendingSize} — Select Type`;
    return `${pendingSize} ${pendingType === "mattress" ? "Mattress" : "Box Spring"} — Route to:`;
  };

  const drillBack = () => {
    if (drillStep === "type") { setDrillStep("size"); setPendingSize(null); }
    else if (drillStep === "dest") { setDrillStep("type"); setPendingType(null); }
  };

  return (
    <div className="space-y-4">
      {/* ── Print stylesheet injected into <head> ────────────────────────── */}
      <style>{`
        #label-print-area {
          position: fixed;
          left: -9999px;
          top: 0;
          width: 4in;
          background: white;
        }
        @media print {
          body > * { visibility: hidden !important; }
          #label-print-area {
            visibility: visible !important;
            display: block !important;
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            width: 4in !important;
            background: white !important;
          }
          #label-print-area * { visibility: visible !important; }
          @page { size: 4in 6in; margin: 0; }
          .label-page {
            width: 4in;
            height: 6in;
            display: flex;
            align-items: center;
            justify-content: center;
            box-sizing: border-box;
          }
        }
      `}</style>

      {/* ── Off-screen print area (NOT display:none — SVGs need layout to render) */}
      <div id="label-print-area">
        {printItems.map(item => <BarcodeLabel key={item.localId} item={item} />)}
      </div>

      {/* ── Stats bar ────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 bg-white" data-testid="stat-total-intakes">
          <p className="text-sm text-slate-500">Total Batches</p>
          <p className="text-3xl font-bold text-[#1B2A4A]">{intakes.length}</p>
        </Card>
        <Card className="p-4 bg-white" data-testid="stat-total-items-intake">
          <p className="text-sm text-slate-500">Total Items Logged</p>
          <p className="text-3xl font-bold text-[#FF6B35]">{totalItemsAll}</p>
        </Card>
        <Card className="p-4 bg-white" data-testid="stat-total-weight">
          <p className="text-sm text-slate-500">Total Weight</p>
          <p className="text-3xl font-bold text-green-600">{totalWeightAll.toLocaleString()} lbs</p>
        </Card>
      </div>

      {/* ── Source breakdown ─────────────────────────────────────────────── */}
      {sourceBreakdown.length > 0 && (
        <Card className="p-4 bg-white">
          <h3 className="text-sm font-semibold text-slate-800 mb-3 flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-slate-400" />
            Source Breakdown
          </h3>
          <div className="space-y-2">
            {sourceBreakdown.map(([name, data]) => (
              <div key={name} className="flex items-center justify-between text-sm">
                <span className="text-slate-700">{name}</span>
                <div className="flex items-center gap-3">
                  <span className="text-slate-500">{data.count} items</span>
                  {data.weight > 0 && <span className="text-slate-400">{data.weight.toLocaleString()} lbs</span>}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* ── Main intake panel ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* ── Left: 3-tap pad + source + meta ─────────────────────────── */}
        <div className="space-y-4">

          {/* Scanner flash ring */}
          <Card className={`p-4 bg-white transition-all duration-300 ${flashGreen ? "ring-4 ring-green-400 ring-offset-1" : ""}`}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                <Scan className="w-4 h-4 text-slate-400" />
                Quick Add — {drillLabel()}
              </h3>
              {drillStep !== "size" && (
                <Button variant="ghost" size="sm" onClick={drillBack} className="text-slate-500 text-xs h-7">
                  ← Back
                </Button>
              )}
            </div>

            {/* Size step */}
            {drillStep === "size" && (
              <div className="grid grid-cols-4 gap-2">
                {SIZES.map(s => (
                  <button
                    key={s.value}
                    onClick={() => handleSizeSelect(s.value)}
                    data-testid={`button-size-${s.value.toLowerCase()}`}
                    className="flex flex-col items-center justify-center h-20 rounded-xl border-2 border-slate-200 bg-slate-50 hover:bg-[#2F6F4E] hover:border-[#2F6F4E] hover:text-white transition-all duration-150 active:scale-95 cursor-pointer"
                  >
                    <span className="text-2xl font-bold">{s.short}</span>
                    <span className="text-xs mt-1 opacity-70">{s.label}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Type step */}
            {drillStep === "type" && (
              <div className="grid grid-cols-2 gap-3">
                {TYPES.map(t => (
                  <button
                    key={t.value}
                    onClick={() => handleTypeSelect(t.value)}
                    data-testid={`button-type-${t.value}`}
                    className="flex flex-col items-center justify-center h-20 rounded-xl border-2 border-slate-200 bg-slate-50 hover:bg-[#2F6F4E] hover:border-[#2F6F4E] hover:text-white transition-all duration-150 active:scale-95 cursor-pointer"
                  >
                    <span className="text-xl font-bold">{t.short}</span>
                    <span className="text-xs mt-1 opacity-70">{t.label}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Destination step */}
            {drillStep === "dest" && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <label className="text-sm font-semibold text-slate-600 whitespace-nowrap">Qty:</label>
                  <input
                    type="number"
                    min={1}
                    max={9999}
                    value={pendingQty}
                    onChange={e => setPendingQty(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-24 h-9 px-3 rounded-lg border-2 border-slate-300 bg-white text-slate-800 text-sm font-bold text-center focus:border-[#2F6F4E] focus:outline-none"
                    data-testid="input-pending-qty"
                    autoFocus
                  />
                  <span className="text-xs text-slate-400">
                    {pendingSize} {pendingType} {pendingQty > 1 ? `× ${pendingQty}` : ""}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => handleDestSelect("recycle")}
                    data-testid="button-dest-recycle"
                    className="flex flex-col items-center justify-center h-20 rounded-xl border-2 border-[#FF6B35] bg-orange-50 hover:bg-[#FF6B35] hover:text-white transition-all duration-150 active:scale-95 cursor-pointer"
                  >
                    <span className="text-xl font-bold">♻️</span>
                    <span className="text-sm font-semibold mt-1">Recycle</span>
                    {pendingQty > 1 && <span className="text-xs opacity-75">×{pendingQty}</span>}
                  </button>
                  <button
                    onClick={() => handleDestSelect("beds")}
                    data-testid="button-dest-beds"
                    className="flex flex-col items-center justify-center h-20 rounded-xl border-2 border-[#1B2A4A] bg-blue-50 hover:bg-[#1B2A4A] hover:text-white transition-all duration-150 active:scale-95 cursor-pointer"
                  >
                    <span className="text-xl font-bold">🛏</span>
                    <span className="text-sm font-semibold mt-1">Route to BEDS</span>
                    {pendingQty > 1 && <span className="text-xs opacity-75">×{pendingQty}</span>}
                  </button>
                </div>
              </div>
            )}

            {/* Scanner active indicator */}
            {scanning && (
              <div className="mt-3 flex items-center gap-2 text-green-600 text-sm font-medium animate-pulse">
                <CheckCircle className="w-4 h-4" />
                Scan registered!
              </div>
            )}
          </Card>

          {/* ── Other item types ─────────────────────────────────────────── */}
          <Card className="p-4 bg-white">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-slate-800">Other Items</h3>
              <div className="flex items-center gap-1.5">
                <label className="text-xs font-semibold text-slate-500">Qty:</label>
                <input
                  type="number"
                  min={1}
                  max={9999}
                  value={otherQty}
                  onChange={e => setOtherQty(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-16 h-7 px-2 rounded-md border border-slate-300 bg-white text-slate-800 text-sm font-bold text-center focus:border-[#2F6F4E] focus:outline-none"
                  data-testid="input-other-qty"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => {
                  const newItems: SessionItem[] = Array.from({ length: Math.max(1, otherQty) }, () => ({ localId: uid(), size: "Twin" as ItemSize, type: "appliance" as ItemType, dest: "recycle" as ItemDest, weight: 0, trackingId: genTrackingId("Twin", "appliance", "recycle"), scannedCode: undefined }));
                  setSessionItems(prev => [...prev, ...newItems]);
                  beep();
                  setFlashGreen(true);
                  setTimeout(() => setFlashGreen(false), 600);
                }}
                className="flex flex-col items-center justify-center h-16 w-24 rounded-xl border-2 border-blue-300 bg-blue-50 hover:bg-blue-600 hover:border-blue-600 hover:text-white transition-all duration-150 active:scale-95 cursor-pointer"
                data-testid="button-add-appliance"
              >
                <span className="text-sm font-bold">🏠</span>
                <span className="text-xs mt-1">Appliance</span>
                {otherQty > 1 && <span className="text-xs opacity-70">×{otherQty}</span>}
              </button>
              <button
                onClick={() => {
                  const newItems: SessionItem[] = Array.from({ length: Math.max(1, otherQty) }, () => ({ localId: uid(), size: "Twin" as ItemSize, type: "grill" as ItemType, dest: "recycle" as ItemDest, weight: 0, trackingId: genTrackingId("Twin", "grill", "recycle"), scannedCode: undefined }));
                  setSessionItems(prev => [...prev, ...newItems]);
                  beep();
                  setFlashGreen(true);
                  setTimeout(() => setFlashGreen(false), 600);
                }}
                className="flex flex-col items-center justify-center h-16 w-24 rounded-xl border-2 border-blue-300 bg-blue-50 hover:bg-blue-600 hover:border-blue-600 hover:text-white transition-all duration-150 active:scale-95 cursor-pointer"
                data-testid="button-add-grill"
              >
                <span className="text-sm font-bold">🔥</span>
                <span className="text-xs mt-1">Grill</span>
                {otherQty > 1 && <span className="text-xs opacity-70">×{otherQty}</span>}
              </button>
              <button
                onClick={() => {
                  const newItems: SessionItem[] = Array.from({ length: Math.max(1, otherQty) }, () => ({ localId: uid(), size: "Twin" as ItemSize, type: "plasticBags" as ItemType, dest: "recycle" as ItemDest, weight: 0, trackingId: genTrackingId("Twin", "plasticBags", "recycle"), scannedCode: undefined }));
                  setSessionItems(prev => [...prev, ...newItems]);
                  beep();
                  setFlashGreen(true);
                  setTimeout(() => setFlashGreen(false), 600);
                }}
                className="flex flex-col items-center justify-center h-16 w-24 rounded-xl border-2 border-blue-300 bg-blue-50 hover:bg-blue-600 hover:border-blue-600 hover:text-white transition-all duration-150 active:scale-95 cursor-pointer"
                data-testid="button-add-plastic-bags"
              >
                <span className="text-sm font-bold">🛍️</span>
                <span className="text-xs mt-1">Plastic Bags</span>
                {otherQty > 1 && <span className="text-xs opacity-70">×{otherQty}</span>}
              </button>
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  value={customCategory}
                  onChange={e => setCustomCategory(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === "Enter" && customCategory.trim()) {
                      const item: SessionItem = { localId: uid(), size: "Twin", type: "custom", dest: "recycle", weight: 0, trackingId: genTrackingId("Twin", "custom", "recycle"), scannedCode: customCategory.trim() };
                      setSessionItems(prev => [...prev, item]);
                      beep();
                      setFlashGreen(true);
                      setTimeout(() => setFlashGreen(false), 600);
                      setCustomCategory("");
                    }
                  }}
                  placeholder="Custom..."
                  className="border rounded-lg px-2 py-1 text-sm w-28 h-10"
                  data-testid="input-custom-category"
                />
                <button
                  onClick={() => {
                    if (!customCategory.trim()) return;
                    const item: SessionItem = { localId: uid(), size: "Twin", type: "custom", dest: "recycle", weight: 0, trackingId: genTrackingId("Twin", "custom", "recycle"), scannedCode: customCategory.trim() };
                    setSessionItems(prev => [...prev, item]);
                    beep();
                    setFlashGreen(true);
                    setTimeout(() => setFlashGreen(false), 600);
                    setCustomCategory("");
                  }}
                  className="h-10 px-3 rounded-lg border-2 border-slate-300 bg-slate-50 hover:bg-slate-600 hover:text-white text-sm font-bold transition-all"
                  data-testid="button-add-custom"
                >+</button>
              </div>
            </div>
          </Card>

          {/* Source + meta fields */}
          <Card className="p-4 bg-white space-y-4">
            <h3 className="font-semibold text-slate-800">Batch Details</h3>

            <div className="space-y-1">
              <Label className="text-sm font-medium text-slate-700">
                Source <span className="text-red-500">*</span>
              </Label>
              <select
                value={source}
                onChange={(e) => { setSource(e.target.value); setSourceError(false); }}
                className={`w-full h-10 px-3 rounded-md border bg-white text-slate-800 text-sm cursor-pointer ${sourceError ? "border-red-500" : "border-slate-300"}`}
                data-testid="select-intake-source"
              >
                <option value="">Select source...</option>
                {warehouseSources.map(s => (
                  <option key={s.name} value={s.name}>{s.label}</option>
                ))}
                <option value="other">Other</option>
              </select>
              {sourceError && <p className="text-xs text-red-500">Source is required</p>}
              {source === "other" && (
                <Input
                  placeholder="Enter source name..."
                  value={customSource}
                  onChange={e => setCustomSource(e.target.value)}
                  className="mt-2"
                  data-testid="input-intake-custom-source"
                />
              )}
            </div>

            {isBillable && (
              <div className="space-y-1">
                <Label className="text-sm font-medium text-slate-700">
                  BOL # <span className="text-red-500">*</span>
                </Label>
                <Input
                  placeholder="e.g. 5231462"
                  value={bolNumber}
                  onChange={e => setBolNumber(e.target.value)}
                  data-testid="input-intake-bol-number"
                />
                {isBillable && !bolNumber.trim() && (
                  <p className="text-xs text-red-500">BOL # is required for billable sources</p>
                )}
              </div>
            )}

            <div className="space-y-1">
              <Label className="text-sm font-medium text-slate-700">Logged By</Label>
              <Input
                placeholder="Your name"
                value={loggedBy}
                onChange={e => setLoggedBy(e.target.value)}
                data-testid="input-intake-logged-by"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-sm font-medium text-slate-700">Notes</Label>
              <Textarea
                placeholder="Any additional details..."
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={2}
                data-testid="input-intake-notes"
              />
            </div>
          </Card>
        </div>

        {/* ── Right: Current session ───────────────────────────────────── */}
        <Card className="p-4 bg-white flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-800">
              Current Session
              {sessionItems.length > 0 && (
                <span className="ml-2 text-sm font-normal text-slate-500">
                  ({sessionItems.length} item{sessionItems.length !== 1 ? "s" : ""} · {sessionWeight} lbs)
                </span>
              )}
            </h3>
            {sessionItems.length > 0 && (
              <Button variant="ghost" size="sm" onClick={() => setSessionItems([])} className="text-slate-400 h-7 text-xs">
                <RotateCcw className="w-3 h-3 mr-1" />
                Clear all
              </Button>
            )}
          </div>

          {/* Session summary badges */}
          {sessionItems.length > 0 && (
            <div className="flex gap-2 mb-3">
              {sessionRecycle > 0 && (
                <Badge className="bg-orange-100 text-orange-700 border-orange-200 no-default-hover-elevate no-default-active-elevate">
                  ♻️ {sessionRecycle} Recycle
                </Badge>
              )}
              {sessionBeds > 0 && (
                <Badge className="bg-blue-100 text-blue-700 border-blue-200 no-default-hover-elevate no-default-active-elevate">
                  🛏 {sessionBeds} BEDS
                </Badge>
              )}
            </div>
          )}

          {/* Items list */}
          <div className="flex-1 overflow-y-auto space-y-2 min-h-[120px]">
            {sessionItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full py-8 text-center">
                <Warehouse className="w-10 h-10 text-slate-200 mb-2" />
                <p className="text-sm text-slate-400">No items yet</p>
                <p className="text-xs text-slate-300 mt-1">Tap Size → Type → Destination to add</p>
              </div>
            ) : (
              sessionItems.map((item, idx) => (
                <div
                  key={item.localId}
                  className={`flex items-center justify-between gap-2 p-2 rounded-lg border transition-all ${
                    item.dest === "beds" ? "bg-blue-50 border-blue-200" : "bg-orange-50 border-orange-200"
                  }`}
                  data-testid={`session-item-${idx}`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{item.dest === "beds" ? "🛏" : "♻️"}</span>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {item.type === "mattress" || item.type === "boxspring"
                          ? `${item.size} ${item.type === "mattress" ? "Mattress" : "Box Spring"}`
                          : item.type === "custom"
                            ? (item.scannedCode || "Custom")
                            : item.type === "appliance"
                              ? "Appliance"
                              : item.type === "plasticBags"
                                ? "Plastic Bags"
                                : "Grill"
                        }
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.weight > 0 ? `${item.weight} lbs · ` : ""}<span className="font-mono">{item.trackingId}</span>
                        {item.type !== "custom" && item.scannedCode && <span className="ml-1 text-green-600">· scanned</span>}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => removeItem(item.localId)}
                    className="text-slate-300 hover:text-red-400 transition-colors p-1"
                    data-testid={`button-remove-item-${idx}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Process batch button */}
          <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
            {sessionBeds > 0 && (
              <div className="flex items-center gap-2 text-xs text-blue-600 bg-blue-50 rounded-lg px-3 py-2">
                <Printer className="w-3 h-3" />
                {sessionBeds} label{sessionBeds !== 1 ? "s" : ""} will print for BEDS items
              </div>
            )}
            <Button
              className="w-full bg-[#1B2A4A] text-white hover:bg-[#1B2A4A]/90"
              onClick={() => submitMutation.mutate()}
              disabled={submitMutation.isPending || sessionItems.length === 0 || !bolValid}
              data-testid="button-process-batch"
            >
              {submitMutation.isPending ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Processing…</>
              ) : (
                <><CheckCircle className="w-4 h-4 mr-2" />Process Batch ({sessionItems.length} items)</>
              )}
            </Button>
          </div>
        </Card>
      </div>

      {/* ── BOL file upload panel (shown after a batch is saved) ─────────── */}
      {lastSavedIntakeId && !bolUploaded && (
        <Card className="bg-amber-50 border border-amber-200 p-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center">
              <Paperclip className="w-4 h-4 text-amber-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-amber-800 text-sm">Attach Bill of Lading (optional)</p>
              <p className="text-xs text-amber-600 mt-0.5">Upload a photo or scan of the signed BOL for Batch #{lastSavedIntakeId}.</p>
              <div className="mt-3 flex items-center gap-2 flex-wrap">
                <input
                  ref={bolFileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/heic,application/pdf"
                  className="hidden"
                  data-testid="input-bol-file"
                  onChange={e => setBolFile(e.target.files?.[0] ?? null)}
                />
                {!bolFile ? (
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-amber-300 text-amber-700 hover:bg-amber-100"
                    onClick={() => bolFileInputRef.current?.click()}
                    data-testid="button-choose-bol-file"
                  >
                    <Upload className="w-3.5 h-3.5 mr-1.5" />
                    Choose File
                  </Button>
                ) : (
                  <>
                    <span className="text-xs text-amber-700 truncate max-w-[160px]">{bolFile.name}</span>
                    <Button
                      size="sm"
                      className="bg-amber-600 hover:bg-amber-700 text-white"
                      disabled={bolUploading}
                      onClick={() => uploadBolFile(lastSavedIntakeId, bolFile)}
                      data-testid="button-upload-bol-file"
                    >
                      {bolUploading ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <Upload className="w-3.5 h-3.5 mr-1.5" />}
                      {bolUploading ? "Uploading…" : "Upload BOL"}
                    </Button>
                    <button
                      className="text-amber-500 hover:text-amber-700 p-1"
                      onClick={() => setBolFile(null)}
                      data-testid="button-clear-bol-file"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
                <button
                  className="text-amber-400 hover:text-amber-600 text-xs underline ml-auto"
                  onClick={() => setLastSavedIntakeId(null)}
                  data-testid="button-dismiss-bol-upload"
                >
                  Skip
                </button>
              </div>
            </div>
          </div>
        </Card>
      )}

      {lastSavedIntakeId && bolUploaded && (
        <Card className="bg-green-50 border border-green-200 p-4">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-green-800 text-sm">BOL attached successfully</p>
              <p className="text-xs text-green-600 mt-0.5">The signed Bill of Lading is saved to Batch #{lastSavedIntakeId}.</p>
            </div>
            <button
              className="text-green-400 hover:text-green-600 p-1"
              onClick={() => setLastSavedIntakeId(null)}
              data-testid="button-dismiss-bol-success"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </Card>
      )}

      {/* ── Intake log table ─────────────────────────────────────────────── */}
      <Card className="bg-white overflow-visible">
        <div className="px-4 pt-4 pb-2">
          <h3 className="font-semibold text-slate-800 flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-slate-400" />
            Batch Log
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-3">Batch #</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-3">Source</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-3 hidden sm:table-cell">Items</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-3 hidden md:table-cell">Weight</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-3 hidden lg:table-cell">Logged By</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-3">Date</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-3">BOL</th>
                <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {intakes.map((intake) => {
                const items = intake.mattressTwin + intake.mattressFull + intake.mattressQueen + intake.mattressKing
                  + intake.boxspringTwin + intake.boxspringFull + intake.boxspringQueen + intake.boxspringKing
                  + (intake.appliance ?? 0) + (intake.grill ?? 0) + (intake.custom ?? 0);
                const displaySource = intake.source === "other" ? (intake.customSource || "Other") : getSourceLabel(intake.source, warehouseSources);
                return (
                  <tr key={intake.id} className="hover:bg-slate-50 transition-colors" data-testid={`row-intake-${intake.intakeNumber}`}>
                    <td className="px-4 py-3">
                      <p className="font-mono text-sm font-medium text-slate-800">{intake.intakeNumber}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className="bg-slate-50 text-slate-700 border-slate-200 no-default-hover-elevate no-default-active-elevate">
                        {displaySource}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <span className="text-sm text-slate-800 font-semibold">{items}</span>
                      <span className="text-xs text-slate-500 ml-1">pieces</span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      {intake.totalWeight ? (
                        <span className="text-sm text-slate-800">{intake.totalWeight.toLocaleString()} lbs</span>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span className="text-sm text-slate-600">{intake.loggedBy || "—"}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-slate-600">
                        {intake.createdAt ? new Date(intake.createdAt).toLocaleDateString("en-US", { timeZone: "America/Chicago" }) : "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {intake.bolFilePath ? (
                        <a
                          href={`/api/warehouse-intake/${intake.id}/bol`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium"
                          data-testid={`link-bol-download-${intake.id}`}
                          onClick={e => e.stopPropagation()}
                        >
                          <Download className="w-3 h-3" />
                          BOL
                        </a>
                      ) : (
                        <button
                          className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-amber-600 transition-colors"
                          data-testid={`button-attach-bol-${intake.id}`}
                          onClick={() => {
                            setLastSavedIntakeId(intake.id);
                            setBolUploaded(false);
                            setBolFile(null);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          <Paperclip className="w-3 h-3" />
                          Attach
                        </button>
                      )}
                    </td>
                    {/* Edit / Delete actions */}
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        {invoicedSet.has(intake.id) ? (
                          <TooltipProvider delayDuration={100}>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="inline-flex items-center gap-1 text-xs text-slate-300 cursor-not-allowed px-2 py-1 rounded border border-slate-200">
                                  <Pencil className="w-3 h-3" /> Edit
                                </span>
                              </TooltipTrigger>
                              <TooltipContent side="top" className="max-w-[220px] text-center text-xs">
                                This batch cannot be modified because it has already been invoiced
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        ) : (
                          <button
                            onClick={() => openEditModal(intake)}
                            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-[#1B2A4A] hover:bg-slate-100 px-2 py-1 rounded transition-colors"
                            data-testid={`button-edit-intake-${intake.id}`}
                          >
                            <Pencil className="w-3 h-3" /> Edit
                          </button>
                        )}
                        {invoicedSet.has(intake.id) ? (
                          <TooltipProvider delayDuration={100}>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="inline-flex items-center gap-1 text-xs text-slate-300 cursor-not-allowed px-2 py-1 rounded border border-slate-200">
                                  <Trash2 className="w-3 h-3" /> Delete
                                </span>
                              </TooltipTrigger>
                              <TooltipContent side="top" className="max-w-[220px] text-center text-xs">
                                This batch cannot be modified because it has already been invoiced
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        ) : (
                          <button
                            onClick={() => setDeletingIntake(intake)}
                            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-red-600 hover:bg-red-50 px-2 py-1 rounded transition-colors"
                            data-testid={`button-delete-intake-${intake.id}`}
                          >
                            <Trash2 className="w-3 h-3" /> Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {intakes.length === 0 && (
          <div className="p-12 text-center">
            <Warehouse className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">No batches logged yet</p>
            <p className="text-sm text-slate-400 mt-1">Use the pad above to log your first intake</p>
          </div>
        )}
      </Card>

      {/* ── Edit Batch Modal ──────────────────────────────────────────────── */}
      <Dialog open={!!editingIntake} onOpenChange={open => { if (!open) setEditingIntake(null); }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Batch — {editingIntake?.intakeNumber}</DialogTitle>
          </DialogHeader>

          {editingIntake && (
            <div className="space-y-5 py-2">
              {/* Source */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium">Source</Label>
                  <Select
                    value={editForm.source}
                    onValueChange={v => setEditForm(f => ({ ...f, source: v }))}
                  >
                    <SelectTrigger data-testid="select-edit-source">
                      <SelectValue placeholder="Select source" />
                    </SelectTrigger>
                    <SelectContent>
                      {warehouseSources.map(s => (
                        <SelectItem key={s.name} value={s.name}>{s.label}</SelectItem>
                      ))}
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {editForm.source === "other" && (
                  <div className="space-y-1.5">
                    <Label className="text-sm font-medium">Custom Source</Label>
                    <Input
                      value={editForm.customSource}
                      onChange={e => setEditForm(f => ({ ...f, customSource: e.target.value }))}
                      placeholder="Describe the source"
                      data-testid="input-edit-custom-source"
                    />
                  </div>
                )}
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium">BOL #</Label>
                  <Input
                    value={editForm.bolNumber}
                    onChange={e => setEditForm(f => ({ ...f, bolNumber: e.target.value }))}
                    placeholder="e.g. 5231462"
                    data-testid="input-edit-bol-number"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium">Total Weight (lbs)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={editForm.totalWeight}
                    onChange={e => setEditForm(f => ({ ...f, totalWeight: e.target.value }))}
                    placeholder="e.g. 1240"
                    data-testid="input-edit-total-weight"
                  />
                </div>
              </div>

              {/* Item counts — Mattress */}
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Mattresses</p>
                <div className="grid grid-cols-4 gap-3">
                  {(["Twin","Full","Queen","King"] as const).map(size => (
                    <div key={size} className="space-y-1">
                      <Label className="text-xs text-slate-500">{size}</Label>
                      <Input
                        type="number" min={0}
                        value={editForm[`mattress${size}`]}
                        onChange={e => setEditForm(f => ({ ...f, [`mattress${size}`]: e.target.value }))}
                        data-testid={`input-edit-mattress-${size.toLowerCase()}`}
                        className="h-8 text-sm"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Item counts — Box Spring */}
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Box Springs</p>
                <div className="grid grid-cols-4 gap-3">
                  {(["Twin","Full","Queen","King"] as const).map(size => (
                    <div key={size} className="space-y-1">
                      <Label className="text-xs text-slate-500">{size}</Label>
                      <Input
                        type="number" min={0}
                        value={editForm[`boxspring${size}`]}
                        onChange={e => setEditForm(f => ({ ...f, [`boxspring${size}`]: e.target.value }))}
                        data-testid={`input-edit-boxspring-${size.toLowerCase()}`}
                        className="h-8 text-sm"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Item counts — Other */}
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Other Items</p>
                <div className="grid grid-cols-3 gap-3">
                  {(["appliance","grill","custom"] as const).map(type => (
                    <div key={type} className="space-y-1">
                      <Label className="text-xs text-slate-500 capitalize">{type}</Label>
                      <Input
                        type="number" min={0}
                        value={editForm[type]}
                        onChange={e => setEditForm(f => ({ ...f, [type]: e.target.value }))}
                        data-testid={`input-edit-${type}`}
                        className="h-8 text-sm"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium">Logged By</Label>
                  <Input
                    value={editForm.loggedBy}
                    onChange={e => setEditForm(f => ({ ...f, loggedBy: e.target.value }))}
                    placeholder="Staff name"
                    data-testid="input-edit-logged-by"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label className="text-sm font-medium">Notes</Label>
                  <Textarea
                    value={editForm.notes}
                    onChange={e => setEditForm(f => ({ ...f, notes: e.target.value }))}
                    rows={2}
                    data-testid="input-edit-notes"
                  />
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingIntake(null)}>Cancel</Button>
            <Button
              onClick={handleEditSave}
              disabled={editMutation.isPending}
              className="bg-[#1B2A4A] hover:bg-[#1B2A4A]/90 text-white"
              data-testid="button-save-edit-intake"
            >
              {editMutation.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving…</> : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Delete Confirmation Dialog ────────────────────────────────────── */}
      <Dialog open={!!deletingIntake} onOpenChange={open => { if (!open) setDeletingIntake(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              Delete Batch
            </DialogTitle>
          </DialogHeader>
          <div className="py-3 space-y-3">
            <p className="text-slate-700">
              Are you sure you want to delete batch{" "}
              <span className="font-mono font-semibold">{deletingIntake?.intakeNumber}</span>?
            </p>
            {deletingIntake?.bolFilePath && (
              <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
                <Paperclip className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>The attached BOL file will also be permanently deleted.</span>
              </div>
            )}
            <p className="text-sm text-slate-500">This action cannot be undone.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeletingIntake(null)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={() => deletingIntake && deleteMutation.mutate(deletingIntake.id)}
              disabled={deleteMutation.isPending}
              data-testid="button-confirm-delete-intake"
            >
              {deleteMutation.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Deleting…</> : "Delete Batch"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
