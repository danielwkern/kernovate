import { useForm, useFieldArray, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Truck, X, Plus, ChevronDown, ChevronUp, RotateCcw } from "lucide-react";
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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { createPickupWithItemsSchema, type CreatePickupWithItems, type Pickup, type PickupItem } from "@shared/schema";
import { useState } from "react";
import { z } from "zod";

type PickupWithItems = Pickup & { items: PickupItem[] };

const formSchema = createPickupWithItemsSchema.extend({
  confirmEmail: z.boolean().default(false),
  confirmSms: z.boolean().default(true),
});
type FormValues = z.infer<typeof formSchema>;

const DEFAULT_ITEM = { itemType: "mattress" as const, size: "queen" as const, conditionNotes: "" };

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

function LiveTotal({ control }: { control: FormValues extends never ? never : any }) {
  const baseFee = useWatch({ control, name: "baseFee" });
  const distanceFee = useWatch({ control, name: "distanceFee" });
  const extrasFee = useWatch({ control, name: "extrasFee" });

  const total = (
    parseFloat(baseFee || "0") +
    parseFloat(distanceFee || "0") +
    parseFloat(extrasFee || "0")
  ).toFixed(2);

  return <span data-testid="text-total">${total}</span>;
}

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
            <span className="text-xs text-muted-foreground">{SOURCE_LABELS[pickup.source] ?? pickup.source}</span>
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
                    <span className="text-muted-foreground capitalize">({item.size.replace(/_/g, " ")})</span>
                    {item.conditionNotes && <span className="text-muted-foreground">— {item.conditionNotes}</span>}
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

export default function PickupsTab() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(true);

  const { data: existingPickups = [], isLoading } = useQuery<PickupWithItems[]>({
    queryKey: ["/api/pickups"],
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      source: "phone",
      status: "scheduled",
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      pickupAddressLine1: "",
      pickupAddressLine2: "",
      pickupCity: "",
      pickupState: "IL",
      pickupZip: "",
      inServiceArea: true,
      scheduledDate: "",
      scheduledWindow: "anytime",
      pickupNotes: "",
      baseFee: "40.00",
      distanceFee: "0.00",
      extrasFee: "0.00",
      totalAmount: "40.00",
      paymentMethod: "cash_on_pickup",
      stripePaymentStatus: "not_applicable",
      confirmationMethod: "none",
      internalNotes: "",
      items: [DEFAULT_ITEM],
      confirmEmail: false,
      confirmSms: true,
    },
  });

  const { fields, append, remove } = useFieldArray({ control: form.control, name: "items" });

  const createMutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const { confirmEmail, confirmSms, ...rest } = values;
      let confirmationMethod: "email" | "sms" | "both" | "none" = "none";
      if (confirmEmail && confirmSms) confirmationMethod = "both";
      else if (confirmEmail) confirmationMethod = "email";
      else if (confirmSms) confirmationMethod = "sms";

      const baseFee = parseFloat(rest.baseFee || "0");
      const distanceFee = parseFloat(rest.distanceFee || "0");
      const extrasFee = parseFloat(rest.extrasFee || "0");
      const totalAmount = (baseFee + distanceFee + extrasFee).toFixed(2);

      return apiRequest("POST", "/api/pickups", {
        ...rest,
        confirmationMethod,
        totalAmount,
      });
    },
    onSuccess: () => {
      toast({ title: "Pickup scheduled", description: "The pickup has been recorded." });
      queryClient.invalidateQueries({ queryKey: ["/api/pickups"] });
      form.reset();
      setShowForm(false);
    },
    onError: (err: any) => {
      toast({
        title: "Failed to schedule pickup",
        description: err?.message ?? "Please check the form and try again.",
        variant: "destructive",
      });
    },
  });

  function onSubmit(values: FormValues) {
    createMutation.mutate(values);
  }

  return (
    <div className="space-y-6">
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

      {showForm && (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <Card className="max-w-3xl">
              <CardContent className="pt-6 space-y-6">
                {/* Header row */}
                <div className="flex items-center justify-between pb-3 border-b">
                  <h3 className="text-lg font-medium">New pickup</h3>
                  <FormField
                    control={form.control}
                    name="source"
                    render={({ field }) => (
                      <FormItem>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="w-44" data-testid="select-source">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="phone">Phone call</SelectItem>
                            <SelectItem value="soft_block_form">Soft-block form</SelectItem>
                            <SelectItem value="walk_in">Walk-in</SelectItem>
                            <SelectItem value="referral">Referral</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Customer */}
                <section className="space-y-2">
                  <Label className="text-xs uppercase tracking-wide text-muted-foreground">Customer</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <FormField
                      control={form.control}
                      name="customerName"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input placeholder="Full name" data-testid="input-customer-name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="customerPhone"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input type="tel" placeholder="Phone" data-testid="input-customer-phone" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="customerEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input type="email" placeholder="Email (optional)" data-testid="input-customer-email" {...field} value={field.value ?? ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </section>

                {/* Address */}
                <section className="space-y-2">
                  <Label className="text-xs uppercase tracking-wide text-muted-foreground">Pickup address</Label>
                  <FormField
                    control={form.control}
                    name="pickupAddressLine1"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input placeholder="Street address" data-testid="input-address-line1" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="pickupAddressLine2"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input placeholder="Apartment / suite / unit (optional)" data-testid="input-address-line2" {...field} value={field.value ?? ""} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-12 gap-2">
                    <FormField
                      control={form.control}
                      name="pickupCity"
                      render={({ field }) => (
                        <FormItem className="col-span-7">
                          <FormControl>
                            <Input placeholder="City" data-testid="input-city" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="pickupState"
                      render={({ field }) => (
                        <FormItem className="col-span-2">
                          <FormControl>
                            <Input data-testid="input-state" {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="pickupZip"
                      render={({ field }) => (
                        <FormItem className="col-span-3">
                          <FormControl>
                            <Input placeholder="ZIP" data-testid="input-zip" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </section>

                {/* Items */}
                <section className="space-y-2">
                  <Label className="text-xs uppercase tracking-wide text-muted-foreground">Items</Label>
                  {fields.map((field, index) => (
                    <div key={field.id} className="grid grid-cols-12 gap-2 items-start">
                      <FormField
                        control={form.control}
                        name={`items.${index}.itemType`}
                        render={({ field: f }) => (
                          <FormItem className="col-span-4">
                            <Select onValueChange={f.onChange} value={f.value}>
                              <FormControl>
                                <SelectTrigger data-testid={`select-item-type-${index}`}>
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="mattress">Mattress</SelectItem>
                                <SelectItem value="box_spring">Box spring</SelectItem>
                                <SelectItem value="foundation">Foundation</SelectItem>
                                <SelectItem value="frame">Frame</SelectItem>
                                <SelectItem value="other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`items.${index}.size`}
                        render={({ field: f }) => (
                          <FormItem className="col-span-3">
                            <Select onValueChange={f.onChange} value={f.value}>
                              <FormControl>
                                <SelectTrigger data-testid={`select-item-size-${index}`}>
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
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
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`items.${index}.conditionNotes`}
                        render={({ field: f }) => (
                          <FormItem className="col-span-4">
                            <FormControl>
                              <Input placeholder="Notes (optional)" data-testid={`input-item-notes-${index}`} {...f} value={f.value ?? ""} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="col-span-1 mt-0.5"
                        disabled={fields.length === 1}
                        onClick={() => remove(index)}
                        data-testid={`button-remove-item-${index}`}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={() => append(DEFAULT_ITEM)}
                    data-testid="button-add-item"
                  >
                    <Plus className="w-4 h-4 mr-1" /> Add item
                  </Button>
                </section>

                {/* Schedule */}
                <section className="space-y-2">
                  <Label className="text-xs uppercase tracking-wide text-muted-foreground">Schedule</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <FormField
                      control={form.control}
                      name="scheduledDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input type="date" data-testid="input-scheduled-date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="scheduledWindow"
                      render={({ field }) => (
                        <FormItem>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-window">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="anytime">Anytime</SelectItem>
                              <SelectItem value="morning">Morning (8a–12p)</SelectItem>
                              <SelectItem value="afternoon">Afternoon (12p–5p)</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="pickupNotes"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Textarea
                            placeholder="Pickup notes — gate codes, access instructions, etc. (optional)"
                            rows={2}
                            data-testid="textarea-pickup-notes"
                            {...field}
                            value={field.value ?? ""}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </section>

                {/* Pricing */}
                <section className="space-y-2">
                  <Label className="text-xs uppercase tracking-wide text-muted-foreground">Pricing</Label>
                  <div className="rounded-md bg-muted/50 px-4 py-3 space-y-1 text-sm">
                    <div className="grid grid-cols-2 gap-2 items-center">
                      <span className="text-muted-foreground">Base fee</span>
                      <FormField
                        control={form.control}
                        name="baseFee"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input type="number" step="0.01" min="0" className="text-right" data-testid="input-base-fee" {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2 items-center">
                      <span className="text-muted-foreground">Distance fee</span>
                      <FormField
                        control={form.control}
                        name="distanceFee"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input type="number" step="0.01" min="0" className="text-right" data-testid="input-distance-fee" {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2 items-center">
                      <span className="text-muted-foreground">Extras</span>
                      <FormField
                        control={form.control}
                        name="extrasFee"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input type="number" step="0.01" min="0" className="text-right" data-testid="input-extras-fee" {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="flex justify-between pt-2 mt-2 border-t font-medium">
                      <span>Total</span>
                      <LiveTotal control={form.control} />
                    </div>
                  </div>
                </section>

                {/* Payment method */}
                <section className="space-y-2">
                  <Label className="text-xs uppercase tracking-wide text-muted-foreground">Payment method</Label>
                  <FormField
                    control={form.control}
                    name="paymentMethod"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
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
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </section>

                {/* Confirmation */}
                <section className="space-y-2">
                  <Label className="text-xs uppercase tracking-wide text-muted-foreground">Send confirmation via</Label>
                  <div className="flex gap-6">
                    <FormField
                      control={form.control}
                      name="confirmEmail"
                      render={({ field }) => (
                        <FormItem>
                          <Label className="flex items-center gap-2 cursor-pointer font-normal">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="checkbox-confirm-email"
                              />
                            </FormControl>
                            Email
                          </Label>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="confirmSms"
                      render={({ field }) => (
                        <FormItem>
                          <Label className="flex items-center gap-2 cursor-pointer font-normal">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="checkbox-confirm-sms"
                              />
                            </FormControl>
                            SMS
                          </Label>
                        </FormItem>
                      )}
                    />
                  </div>
                </section>

                {/* Internal notes */}
                <section className="space-y-2">
                  <Label className="text-xs uppercase tracking-wide text-muted-foreground">Internal notes</Label>
                  <FormField
                    control={form.control}
                    name="internalNotes"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Textarea
                            placeholder="Staff-only notes (not sent to customer)"
                            rows={2}
                            data-testid="textarea-internal-notes"
                            {...field}
                            value={field.value ?? ""}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </section>

                <div className="flex gap-2 pt-2">
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={createMutation.isPending}
                    data-testid="button-submit-pickup"
                  >
                    {createMutation.isPending ? "Scheduling…" : "Schedule pickup"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => form.reset()}
                    data-testid="button-reset-pickup"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </form>
        </Form>
      )}

      {/* Existing pickups list */}
      <div className="space-y-2 max-w-3xl">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-medium">
            All pickups
            {existingPickups.length > 0 && (
              <Badge variant="secondary" className="ml-2">{existingPickups.length}</Badge>
            )}
          </h3>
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
