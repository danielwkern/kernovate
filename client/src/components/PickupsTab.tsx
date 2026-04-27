import { useMemo, useState } from "react";
import { useForm, useFieldArray, useWatch, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import {
  Truck, X, AlertCircle, CheckCircle2, ChevronDown, ChevronUp, RotateCcw, Plus,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Pickup, PickupItem } from "@shared/schema";

// ─── Service-area ZIPs ──────────────────────────────────────────────────────
// Bloomington-Normal core + outer McLean County. Expand or trim here as needed.
const IN_SERVICE_AREA_ZIPS = new Set<string>([
  "61701", "61702", "61704", "61705", "61709", // Bloomington
  "61761", "61790",                              // Normal
  "61731", "61744", "61748", "61774",            // outer McLean County
]);

// ─── Local form schema ───────────────────────────────────────────────────────
const formSchema = z.object({
  source: z.enum(["phone", "soft_block_form", "walk_in", "referral"]),
  customerName: z.string().min(1, "Name required"),
  customerPhone: z.string().min(10, "Valid phone required"),
  customerEmail: z.string().email("Invalid email").optional().or(z.literal("")),
  pickupAddressLine1: z.string().min(1, "Address required"),
  pickupAddressLine2: z.string().optional(),
  pickupCity: z.string().min(1, "City required"),
  pickupState: z.string().min(2).default("IL"),
  pickupZip: z.string().regex(/^\d{5}$/, "5-digit ZIP required"),
  scheduledDate: z.string().min(1, "Date required"),
  scheduledTime: z.enum(["9-10 AM", "10-11 AM", "11 AM-12 PM", "12-1 PM", "1-2 PM", "2-3 PM", "3-4 PM", "4-5 PM"], {
    required_error: "Time slot required",
  }),
  pickupNotes: z.string().optional(),
  baseFee: z.coerce.number().min(0, "Must be ≥ 0"),
  distanceFee: z.coerce.number().min(0).default(0),
  extrasFee: z.coerce.number().min(0).default(0),
  paymentMethod: z.enum(["stripe_link", "cash_on_pickup", "invoice", "waived"]),
  sendEmail: z.boolean().default(false),
  sendSms: z.boolean().default(true),
  internalNotes: z.string().optional(),
  items: z
    .array(
      z.object({
        itemType: z.enum(["mattress", "box_spring", "foundation", "frame", "other"]),
        size: z.enum(["twin", "twin_xl", "full", "queen", "king", "cal_king", "crib", "other"]),
        conditionNotes: z.string().optional(),
      })
    )
    .min(1, "At least one item required"),
});

type FormValues = z.infer<typeof formSchema>;

const DEFAULT_VALUES: FormValues = {
  source: "phone",
  customerName: "",
  customerPhone: "",
  customerEmail: "",
  pickupAddressLine1: "",
  pickupAddressLine2: "",
  pickupCity: "",
  pickupState: "IL",
  pickupZip: "",
  scheduledDate: "",
  scheduledTime: "9-10 AM",
  pickupNotes: "",
  baseFee: 40,
  distanceFee: 0,
  extrasFee: 0,
  paymentMethod: "cash_on_pickup",
  sendEmail: false,
  sendSms: true,
  internalNotes: "",
  items: [{ itemType: "mattress", size: "queen", conditionNotes: "" }],
};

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
              <p>{pickup.scheduledTime ?? pickup.scheduledWindow}</p>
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
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [lastSaved, setLastSaved] = useState<{ total: number; customer: string } | null>(null);
  const [showForm, setShowForm] = useState(true);

  const { data: existingPickups = [], isLoading } = useQuery<PickupWithItems[]>({
    queryKey: ["/api/pickups"],
  });

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const { fields, append, remove } = useFieldArray({ control, name: "items" });

  const baseFee = useWatch({ control, name: "baseFee" });
  const distanceFee = useWatch({ control, name: "distanceFee" });
  const extrasFee = useWatch({ control, name: "extrasFee" });
  const zip = useWatch({ control, name: "pickupZip" });

  const total = useMemo(
    () => Number(baseFee || 0) + Number(distanceFee || 0) + Number(extrasFee || 0),
    [baseFee, distanceFee, extrasFee]
  );

  const showServiceWarning = zip?.length === 5 && !IN_SERVICE_AREA_ZIPS.has(zip);

  const createMutation = useMutation({
    mutationFn: (data: FormValues) => {
      const confirmationMethod =
        data.sendEmail && data.sendSms ? "both" :
        data.sendEmail ? "email" :
        data.sendSms ? "sms" : "none";

      return apiRequest("POST", "/api/pickups", {
        source: data.source,
        status: "scheduled",
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerEmail: data.customerEmail || null,
        pickupAddressLine1: data.pickupAddressLine1,
        pickupAddressLine2: data.pickupAddressLine2 || null,
        pickupCity: data.pickupCity,
        pickupState: data.pickupState,
        pickupZip: data.pickupZip,
        inServiceArea: IN_SERVICE_AREA_ZIPS.has(data.pickupZip),
        scheduledDate: data.scheduledDate,
        scheduledTime: data.scheduledTime,
        pickupNotes: data.pickupNotes || null,
        baseFee: String(Number(data.baseFee).toFixed(2)),
        distanceFee: String(Number(data.distanceFee || 0).toFixed(2)),
        extrasFee: String(Number(data.extrasFee || 0).toFixed(2)),
        totalAmount: String(total.toFixed(2)),
        paymentMethod: data.paymentMethod,
        stripePaymentStatus: "not_applicable",
        confirmationMethod,
        internalNotes: data.internalNotes || null,
        items: data.items.map((item) => ({
          itemType: item.itemType,
          size: item.size,
          conditionNotes: item.conditionNotes || null,
        })),
      });
    },
    onSuccess: (_res, data) => {
      setLastSaved({ total, customer: data.customerName });
      queryClient.invalidateQueries({ queryKey: ["/api/pickups"] });
      reset(DEFAULT_VALUES);
      toast({ title: "Pickup scheduled", description: `Saved for ${data.customerName}.` });
    },
    onError: () => {
      toast({ title: "Failed to schedule pickup", variant: "destructive" });
    },
  });

  function onSubmit(data: FormValues) {
    createMutation.mutate(data);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Truck className="w-6 h-6 text-orange-500" />
          <div>
            <h2 className="text-2xl font-semibold">Pickups</h2>
            <p className="text-sm text-muted-foreground">
              Schedule a mattress recycling pickup from a phone call, soft-block form, walk-in, or referral.
            </p>
          </div>
        </div>
        <Button
          variant={showForm ? "outline" : "default"}
          onClick={() => setShowForm((s) => !s)}
          data-testid="button-toggle-form"
        >
          {showForm ? "Hide form" : "New pickup"}
        </Button>
      </div>

      {/* Success banner */}
      {lastSaved && (
        <div className="max-w-3xl rounded-md bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 px-4 py-3 text-sm text-green-900 dark:text-green-200 flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>
            Pickup scheduled for <strong>{lastSaved.customer}</strong> — total ${lastSaved.total.toFixed(2)}.
          </span>
        </div>
      )}

      {/* Form */}
      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)}>
          <Card className="max-w-3xl">
            <CardContent className="pt-6 space-y-6">

              {/* Source */}
              <div className="flex items-center justify-between pb-3 border-b">
                <h3 className="text-lg font-medium">New pickup</h3>
                <Controller
                  name="source"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-44" data-testid="select-source">
                        <SelectValue placeholder="Source" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="phone">Phone call</SelectItem>
                        <SelectItem value="soft_block_form">Soft-block form</SelectItem>
                        <SelectItem value="walk_in">Walk-in</SelectItem>
                        <SelectItem value="referral">Referral</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              {/* Customer */}
              <section className="space-y-2">
                <Label className="text-xs uppercase tracking-wide text-muted-foreground">Customer</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div>
                    <Input
                      placeholder="Full name"
                      data-testid="input-customer-name"
                      {...register("customerName")}
                    />
                    {errors.customerName && (
                      <p className="text-xs text-red-500 mt-1">{errors.customerName.message}</p>
                    )}
                  </div>
                  <div>
                    <Input
                      type="tel"
                      placeholder="Phone"
                      data-testid="input-customer-phone"
                      {...register("customerPhone")}
                    />
                    {errors.customerPhone && (
                      <p className="text-xs text-red-500 mt-1">{errors.customerPhone.message}</p>
                    )}
                  </div>
                </div>
                <div>
                  <Input
                    type="email"
                    placeholder="Email (optional)"
                    data-testid="input-customer-email"
                    {...register("customerEmail")}
                  />
                  {errors.customerEmail && (
                    <p className="text-xs text-red-500 mt-1">{errors.customerEmail.message}</p>
                  )}
                </div>
              </section>

              {/* Address */}
              <section className="space-y-2">
                <Label className="text-xs uppercase tracking-wide text-muted-foreground">Pickup address</Label>
                <div>
                  <Input
                    placeholder="Street address"
                    data-testid="input-address-line1"
                    {...register("pickupAddressLine1")}
                  />
                  {errors.pickupAddressLine1 && (
                    <p className="text-xs text-red-500 mt-1">{errors.pickupAddressLine1.message}</p>
                  )}
                </div>
                <Input
                  placeholder="Apartment / suite / unit (optional)"
                  data-testid="input-address-line2"
                  {...register("pickupAddressLine2")}
                />
                <div className="grid grid-cols-12 gap-2">
                  <div className="col-span-7">
                    <Input placeholder="City" data-testid="input-city" {...register("pickupCity")} />
                    {errors.pickupCity && (
                      <p className="text-xs text-red-500 mt-1">{errors.pickupCity.message}</p>
                    )}
                  </div>
                  <Input className="col-span-2" data-testid="input-state" {...register("pickupState")} />
                  <div className="col-span-3">
                    <Input
                      placeholder="ZIP"
                      maxLength={5}
                      data-testid="input-zip"
                      {...register("pickupZip")}
                    />
                    {errors.pickupZip && (
                      <p className="text-xs text-red-500 mt-1">{errors.pickupZip.message}</p>
                    )}
                  </div>
                </div>
                {showServiceWarning && (
                  <div className="rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 px-3 py-2 text-sm text-amber-900 dark:text-amber-200 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>
                      ZIP {zip} is outside the standard service area. Booking is allowed; consider adding a distance fee below.
                    </span>
                  </div>
                )}
              </section>

              {/* Items */}
              <section className="space-y-2">
                <Label className="text-xs uppercase tracking-wide text-muted-foreground">Items</Label>
                {fields.map((field, idx) => (
                  <div key={field.id} className="grid grid-cols-12 gap-2 items-center">
                    <Controller
                      name={`items.${idx}.itemType`}
                      control={control}
                      render={({ field: f }) => (
                        <Select value={f.value} onValueChange={f.onChange}>
                          <SelectTrigger className="col-span-4" data-testid={`select-item-type-${idx}`}>
                            <SelectValue placeholder="Type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="mattress">Mattress</SelectItem>
                            <SelectItem value="box_spring">Box spring</SelectItem>
                            <SelectItem value="foundation">Foundation</SelectItem>
                            <SelectItem value="frame">Frame</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                    <Controller
                      name={`items.${idx}.size`}
                      control={control}
                      render={({ field: f }) => (
                        <Select value={f.value} onValueChange={f.onChange}>
                          <SelectTrigger className="col-span-3" data-testid={`select-item-size-${idx}`}>
                            <SelectValue placeholder="Size" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="twin">Twin</SelectItem>
                            <SelectItem value="twin_xl">Twin XL</SelectItem>
                            <SelectItem value="full">Full</SelectItem>
                            <SelectItem value="queen">Queen</SelectItem>
                            <SelectItem value="king">King</SelectItem>
                            <SelectItem value="cal_king">Cal King</SelectItem>
                            <SelectItem value="crib">Crib</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                    <Input
                      className="col-span-4"
                      placeholder="Notes (optional)"
                      data-testid={`input-item-notes-${idx}`}
                      {...register(`items.${idx}.conditionNotes`)}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="col-span-1"
                      onClick={() => remove(idx)}
                      disabled={fields.length === 1}
                      data-testid={`button-remove-item-${idx}`}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                {errors.items?.message && (
                  <p className="text-xs text-red-500 mt-1">{errors.items.message}</p>
                )}
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => append({ itemType: "mattress", size: "queen", conditionNotes: "" })}
                  data-testid="button-add-item"
                >
                  <Plus className="w-4 h-4 mr-1" /> Add item
                </Button>
              </section>

              {/* Schedule */}
              <section className="space-y-2">
                <Label className="text-xs uppercase tracking-wide text-muted-foreground">Schedule</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div>
                    <Input
                      type="date"
                      data-testid="input-scheduled-date"
                      {...register("scheduledDate")}
                    />
                    {errors.scheduledDate && (
                      <p className="text-xs text-red-500 mt-1">{errors.scheduledDate.message}</p>
                    )}
                  </div>
                  <Controller
                    name="scheduledTime"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger data-testid="select-time-slot">
                          <SelectValue placeholder="Time slot" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="9-10 AM">9–10 AM</SelectItem>
                          <SelectItem value="10-11 AM">10–11 AM</SelectItem>
                          <SelectItem value="11 AM-12 PM">11 AM–12 PM</SelectItem>
                          <SelectItem value="12-1 PM">12–1 PM</SelectItem>
                          <SelectItem value="1-2 PM">1–2 PM</SelectItem>
                          <SelectItem value="2-3 PM">2–3 PM</SelectItem>
                          <SelectItem value="3-4 PM">3–4 PM</SelectItem>
                          <SelectItem value="4-5 PM">4–5 PM</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                <Textarea
                  placeholder="Pickup notes — gate codes, access instructions, etc. (optional)"
                  rows={2}
                  data-testid="textarea-pickup-notes"
                  {...register("pickupNotes")}
                />
              </section>

              {/* Pricing */}
              <section className="space-y-2">
                <Label className="text-xs uppercase tracking-wide text-muted-foreground">Pricing</Label>
                <div className="rounded-md bg-muted/50 px-4 py-3 space-y-2 text-sm">
                  <div className="grid grid-cols-2 gap-2 items-center">
                    <span className="text-muted-foreground">Base fee</span>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      className="text-right"
                      data-testid="input-base-fee"
                      {...register("baseFee")}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2 items-center">
                    <span className="text-muted-foreground">Distance fee</span>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      className="text-right"
                      data-testid="input-distance-fee"
                      {...register("distanceFee")}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2 items-center">
                    <span className="text-muted-foreground">Extras</span>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      className="text-right"
                      data-testid="input-extras-fee"
                      {...register("extrasFee")}
                    />
                  </div>
                  <div className="flex justify-between pt-2 mt-1 border-t font-medium">
                    <span>Total</span>
                    <span data-testid="text-total">${total.toFixed(2)}</span>
                  </div>
                </div>
                {(errors.baseFee || errors.distanceFee || errors.extrasFee) && (
                  <p className="text-xs text-red-500 mt-1">
                    {errors.baseFee?.message || errors.distanceFee?.message || errors.extrasFee?.message}
                  </p>
                )}
              </section>

              {/* Payment method */}
              <section className="space-y-2">
                <Label className="text-xs uppercase tracking-wide text-muted-foreground">Payment method</Label>
                <Controller
                  name="paymentMethod"
                  control={control}
                  render={({ field }) => (
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value}
                      className="grid grid-cols-1 md:grid-cols-2 gap-2"
                      data-testid="radio-payment-method"
                    >
                      {[
                        { value: "stripe_link", label: "Stripe link (text/email)" },
                        { value: "cash_on_pickup", label: "Cash on pickup" },
                        { value: "invoice", label: "Invoice" },
                        { value: "waived", label: "Waived" },
                      ].map(({ value, label }) => (
                        <Label
                          key={value}
                          className="flex items-center gap-2 rounded-md border px-3 py-2 cursor-pointer has-[[data-state=checked]]:bg-muted has-[[data-state=checked]]:border-foreground/30"
                        >
                          <RadioGroupItem value={value} data-testid={`radio-payment-${value}`} />
                          {label}
                        </Label>
                      ))}
                    </RadioGroup>
                  )}
                />
              </section>

              {/* Confirmation */}
              <section className="space-y-2">
                <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                  Send confirmation via
                </Label>
                <div className="flex gap-6">
                  <Controller
                    name="sendEmail"
                    control={control}
                    render={({ field }) => (
                      <Label className="flex items-center gap-2 cursor-pointer font-normal">
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="checkbox-confirm-email"
                        />
                        Email
                      </Label>
                    )}
                  />
                  <Controller
                    name="sendSms"
                    control={control}
                    render={({ field }) => (
                      <Label className="flex items-center gap-2 cursor-pointer font-normal">
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="checkbox-confirm-sms"
                        />
                        SMS
                      </Label>
                    )}
                  />
                </div>
              </section>

              {/* Internal notes */}
              <section className="space-y-2">
                <Label className="text-xs uppercase tracking-wide text-muted-foreground">Internal notes</Label>
                <Textarea
                  placeholder="Staff-only notes (not sent to customer)"
                  rows={2}
                  data-testid="textarea-internal-notes"
                  {...register("internalNotes")}
                />
              </section>

              <div className="flex gap-2 pt-2">
                <Button
                  type="submit"
                  className="flex-1"
                  disabled={isSubmitting || createMutation.isPending}
                  data-testid="button-submit-pickup"
                >
                  {createMutation.isPending ? "Scheduling…" : "Schedule pickup"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => { reset(DEFAULT_VALUES); setLastSaved(null); }}
                  data-testid="button-reset-pickup"
                >
                  <RotateCcw className="w-4 h-4" />
                </Button>
              </div>

            </CardContent>
          </Card>
        </form>
      )}

      {/* Existing pickups list */}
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
    </div>
  );
}
