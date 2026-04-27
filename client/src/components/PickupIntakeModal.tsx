import { useMemo } from "react";
import { useForm, useFieldArray, useWatch, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { X, AlertCircle, RotateCcw, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const IN_SERVICE_AREA_ZIPS = new Set<string>([
  "61701", "61702", "61704", "61705", "61709",
  "61761", "61790",
  "61731", "61744", "61748", "61774",
]);

const TIME_SLOTS: string[] = (() => {
  const slots: string[] = [];
  for (let h = 8; h <= 17; h++) {
    for (const m of [0, 30]) {
      if (h === 17 && m === 30) break;
      const hour = h > 12 ? h - 12 : h;
      const period = h >= 12 ? "PM" : "AM";
      slots.push(`${hour}:${m === 0 ? "00" : "30"} ${period}`);
    }
  }
  return slots;
})();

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
  scheduledWindow: z.string().min(1, "Select a pickup time"),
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
  scheduledWindow: "",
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

interface PickupIntakeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export default function PickupIntakeModal({ open, onOpenChange, onSuccess }: PickupIntakeModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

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
        scheduledWindow: data.scheduledWindow,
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
      queryClient.invalidateQueries({ queryKey: ["/api/pickups"] });
      queryClient.invalidateQueries({ queryKey: ["/api/calendar/unified"] });
      reset(DEFAULT_VALUES);
      onOpenChange(false);
      toast({ title: "Pickup scheduled", description: `Saved for ${data.customerName}.` });
      onSuccess?.();
    },
    onError: () => {
      toast({ title: "Failed to schedule pickup", variant: "destructive" });
    },
  });

  function onSubmit(data: FormValues) {
    createMutation.mutate(data);
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!createMutation.isPending) { onOpenChange(o); } }}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Log Pickup</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

          {/* Source */}
          <div className="flex items-center justify-between pb-3 border-b">
            <p className="text-sm font-medium text-muted-foreground">Source</p>
            <Controller
              name="source"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-44" data-testid="select-source-modal">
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <Input placeholder="Full name" data-testid="input-modal-customer-name" {...register("customerName")} />
                {errors.customerName && <p className="text-xs text-red-500 mt-1">{errors.customerName.message}</p>}
              </div>
              <div>
                <Input type="tel" placeholder="Phone" data-testid="input-modal-customer-phone" {...register("customerPhone")} />
                {errors.customerPhone && <p className="text-xs text-red-500 mt-1">{errors.customerPhone.message}</p>}
              </div>
            </div>
            <div>
              <Input type="email" placeholder="Email (optional)" data-testid="input-modal-customer-email" {...register("customerEmail")} />
              {errors.customerEmail && <p className="text-xs text-red-500 mt-1">{errors.customerEmail.message}</p>}
            </div>
          </section>

          {/* Address */}
          <section className="space-y-2">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Pickup address</Label>
            <div>
              <Input placeholder="Street address" data-testid="input-modal-address-line1" {...register("pickupAddressLine1")} />
              {errors.pickupAddressLine1 && <p className="text-xs text-red-500 mt-1">{errors.pickupAddressLine1.message}</p>}
            </div>
            <Input placeholder="Apartment / suite (optional)" data-testid="input-modal-address-line2" {...register("pickupAddressLine2")} />
            <div className="grid grid-cols-12 gap-2">
              <div className="col-span-7">
                <Input placeholder="City" data-testid="input-modal-city" {...register("pickupCity")} />
                {errors.pickupCity && <p className="text-xs text-red-500 mt-1">{errors.pickupCity.message}</p>}
              </div>
              <Input className="col-span-2" data-testid="input-modal-state" {...register("pickupState")} />
              <div className="col-span-3">
                <Input placeholder="ZIP" maxLength={5} data-testid="input-modal-zip" {...register("pickupZip")} />
                {errors.pickupZip && <p className="text-xs text-red-500 mt-1">{errors.pickupZip.message}</p>}
              </div>
            </div>
            {showServiceWarning && (
              <div className="rounded-md bg-amber-50 border border-amber-200 px-3 py-2 text-sm text-amber-900 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>ZIP {zip} is outside the standard service area. Consider adding a distance fee.</span>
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
                      <SelectTrigger className="col-span-4" data-testid={`select-modal-item-type-${idx}`}>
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
                      <SelectTrigger className="col-span-3" data-testid={`select-modal-item-size-${idx}`}>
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
                  data-testid={`input-modal-item-notes-${idx}`}
                  {...register(`items.${idx}.conditionNotes`)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="col-span-1"
                  onClick={() => remove(idx)}
                  disabled={fields.length === 1}
                  data-testid={`button-modal-remove-item-${idx}`}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}
            {errors.items?.message && <p className="text-xs text-red-500 mt-1">{errors.items.message}</p>}
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => append({ itemType: "mattress", size: "queen", conditionNotes: "" })}
              data-testid="button-modal-add-item"
            >
              <Plus className="w-4 h-4 mr-1" /> Add item
            </Button>
          </section>

          {/* Schedule */}
          <section className="space-y-2">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Schedule</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <Input type="date" data-testid="input-modal-scheduled-date" {...register("scheduledDate")} />
                {errors.scheduledDate && <p className="text-xs text-red-500 mt-1">{errors.scheduledDate.message}</p>}
              </div>
              <Controller
                name="scheduledWindow"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger data-testid="select-modal-window">
                      <SelectValue placeholder="Window" />
                    </SelectTrigger>
                    <SelectContent className="max-h-60 overflow-y-auto">
                      {TIME_SLOTS.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <Textarea
              placeholder="Pickup notes — gate codes, access instructions, etc. (optional)"
              rows={2}
              data-testid="textarea-modal-pickup-notes"
              {...register("pickupNotes")}
            />
          </section>

          {/* Pricing */}
          <section className="space-y-2">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Pricing</Label>
            <div className="rounded-md bg-muted/50 px-4 py-3 space-y-2 text-sm">
              <div className="grid grid-cols-2 gap-2 items-center">
                <span className="text-muted-foreground">Base fee</span>
                <Input type="number" step="0.01" min="0" className="text-right" data-testid="input-modal-base-fee" {...register("baseFee")} />
              </div>
              <div className="grid grid-cols-2 gap-2 items-center">
                <span className="text-muted-foreground">Distance fee</span>
                <Input type="number" step="0.01" min="0" className="text-right" data-testid="input-modal-distance-fee" {...register("distanceFee")} />
              </div>
              <div className="grid grid-cols-2 gap-2 items-center">
                <span className="text-muted-foreground">Extras</span>
                <Input type="number" step="0.01" min="0" className="text-right" data-testid="input-modal-extras-fee" {...register("extrasFee")} />
              </div>
              <div className="flex justify-between pt-2 mt-1 border-t font-medium">
                <span>Total</span>
                <span data-testid="text-modal-total">${total.toFixed(2)}</span>
              </div>
            </div>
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
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                  data-testid="radio-modal-payment-method"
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
                      <RadioGroupItem value={value} data-testid={`radio-modal-payment-${value}`} />
                      {label}
                    </Label>
                  ))}
                </RadioGroup>
              )}
            />
          </section>

          {/* Confirmation */}
          <section className="space-y-2">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Send confirmation via</Label>
            <div className="flex gap-6">
              <Controller
                name="sendEmail"
                control={control}
                render={({ field }) => (
                  <Label className="flex items-center gap-2 cursor-pointer font-normal">
                    <Checkbox checked={field.value} onCheckedChange={field.onChange} data-testid="checkbox-modal-confirm-email" />
                    Email
                  </Label>
                )}
              />
              <Controller
                name="sendSms"
                control={control}
                render={({ field }) => (
                  <Label className="flex items-center gap-2 cursor-pointer font-normal">
                    <Checkbox checked={field.value} onCheckedChange={field.onChange} data-testid="checkbox-modal-confirm-sms" />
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
              data-testid="textarea-modal-internal-notes"
              {...register("internalNotes")}
            />
          </section>

          <div className="flex gap-2 pt-2">
            <Button
              type="submit"
              className="flex-1"
              disabled={isSubmitting || createMutation.isPending}
              data-testid="button-modal-submit-pickup"
            >
              {createMutation.isPending ? "Scheduling…" : "Schedule pickup"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => reset(DEFAULT_VALUES)}
              data-testid="button-modal-reset-pickup"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>

        </form>
      </DialogContent>
    </Dialog>
  );
}
