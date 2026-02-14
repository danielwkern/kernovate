import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, ArrowRight, Check, Building2, User, Package, Calendar, CreditCard, Shield, Loader2, Search, Minus, Plus, Truck, Warehouse } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAgencyLookup, useReferralSlots, useSubmitReferral } from "@/hooks/use-referral";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { apiRequest } from "@/lib/queryClient";
import type { AgencyReferral } from "@shared/schema";

const DELIVERY_STEPS = [
  { id: 1, label: "Agency", icon: Building2 },
  { id: 2, label: "Client", icon: User },
  { id: 3, label: "Needs", icon: Package },
  { id: 4, label: "Schedule", icon: Calendar },
  { id: 5, label: "Payment", icon: CreditCard },
];

const WAREHOUSE_STEPS = [
  { id: 1, label: "Agency", icon: Building2 },
  { id: 2, label: "Client", icon: User },
  { id: 3, label: "Needs", icon: Package },
  { id: 4, label: "Schedule", icon: Calendar },
];

const SIZES = ["Twin", "Full", "Queen", "King"] as const;

interface FormData {
  fulfillmentType: "delivery" | "warehouse_pickup";
  agencyEmail: string;
  agencyName: string;
  agencyPhone: string;
  agencyAddress: string;
  agencyId: number | null;
  agencyFound: boolean | null;
  clientName: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zip: string;
  remoteAccess: boolean;
  accessMethod: string;
  accessDetail: string;
  mattressTwin: number;
  mattressFull: number;
  mattressQueen: number;
  mattressKing: number;
  boxspringTwin: number;
  boxspringFull: number;
  boxspringQueen: number;
  boxspringKing: number;
  addonSmallMove: boolean;
  addonEvictionRescue: boolean;
  addonApplianceHookup: boolean;
  addonBareBoneToolkit: boolean;
  selectedDate: string;
  selectedTime: string;
}

interface PaymentFormProps {
  referral: AgencyReferral;
  onBack: () => void;
}

function PaymentForm({ referral, onBack }: PaymentFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [, setLocation] = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      setPaymentError("Payment system not ready. Please wait a moment and try again.");
      return;
    }

    if (isProcessing) return;

    setIsProcessing(true);
    setPaymentError(null);

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/referral-success?referral_id=${referral.id}`,
        },
        redirect: 'if_required',
      });

      if (error) {
        if (error.type === "card_error" || error.type === "validation_error") {
          setPaymentError(error.message || "Your card was declined. Please check your card details and try again.");
        } else {
          setPaymentError("An unexpected error occurred. Please try again.");
        }
        setIsProcessing(false);
        return;
      }

      if (paymentIntent && paymentIntent.status === 'succeeded') {
        setLocation(`/referral-success?referral_id=${referral.id}&payment_intent=${paymentIntent.id}`);
        return;
      }
    } catch (err) {
      console.error("Payment error:", err);
      setPaymentError("Payment processing failed. Please try again.");
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Payment</h2>
        <p className="text-muted-foreground">Secure payment processing via Stripe</p>
      </div>

      <div className="p-4 bg-accent/20 border border-accent/30 rounded-xl flex items-center gap-3 mb-4">
        <Shield className="w-5 h-5 text-accent" />
        <p className="text-sm text-muted-foreground">
          Your payment information is encrypted and secure
        </p>
      </div>

      {paymentError && (
        <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
          <p className="text-sm text-destructive">{paymentError}</p>
        </div>
      )}

      <div className="border border-border rounded-xl p-4">
        <PaymentElement />
      </div>

      <div className="flex justify-between mt-8 pt-6 border-t border-border">
        <Button type="button" variant="outline" onClick={onBack} disabled={isProcessing} data-testid="button-back">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button type="submit" disabled={isProcessing} data-testid="button-pay">
          {isProcessing ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              Pay $30.00
              <ArrowRight className="w-4 h-4 ml-2" />
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

function NumericCounter({ value, onChange, label, testId }: { value: number; onChange: (v: number) => void; label: string; testId: string }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm text-foreground">{label}</span>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => onChange(Math.max(0, value - 1))}
          disabled={value === 0}
          data-testid={`${testId}-minus`}
        >
          <Minus className="w-4 h-4" />
        </Button>
        <span className="w-8 text-center font-medium text-foreground" data-testid={`${testId}-value`}>{value}</span>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => onChange(Math.min(10, value + 1))}
          disabled={value === 10}
          data-testid={`${testId}-plus`}
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}

export default function ReferralPortal() {
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [stripePromise, setStripePromise] = useState<any>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [referralRecord, setReferralRecord] = useState<AgencyReferral | null>(null);
  const [isCreatingReferral, setIsCreatingReferral] = useState(false);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [, setLocation] = useLocation();

  const [formData, setFormData] = useState<FormData>({
    fulfillmentType: "delivery",
    agencyEmail: "",
    agencyName: "",
    agencyPhone: "",
    agencyAddress: "",
    agencyId: null,
    agencyFound: null,
    clientName: "",
    address1: "",
    address2: "",
    city: "",
    state: "IL",
    zip: "",
    remoteAccess: false,
    accessMethod: "",
    accessDetail: "",
    mattressTwin: 0,
    mattressFull: 0,
    mattressQueen: 0,
    mattressKing: 0,
    boxspringTwin: 0,
    boxspringFull: 0,
    boxspringQueen: 0,
    boxspringKing: 0,
    addonSmallMove: false,
    addonEvictionRescue: false,
    addonApplianceHookup: false,
    addonBareBoneToolkit: false,
    selectedDate: "",
    selectedTime: "",
  });

  const isWarehousePickup = formData.fulfillmentType === "warehouse_pickup";
  const activeSteps = isWarehousePickup ? WAREHOUSE_STEPS : DELIVERY_STEPS;

  const { data: slots = [], isLoading: slotsLoading } = useReferralSlots(formData.fulfillmentType);
  const submitReferral = useSubmitReferral();
  const { lookup } = useAgencyLookup();

  useEffect(() => {
    async function loadStripePublishableKey() {
      try {
        const response = await fetch("/api/stripe/publishable-key");
        const { publishableKey } = await response.json();
        setStripePromise(loadStripe(publishableKey));
      } catch (error) {
        console.error("Failed to load Stripe:", error);
      }
    }
    loadStripePublishableKey();
  }, []);

  const updateField = (field: keyof FormData, value: string | boolean | number | null) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleAgencyLookup = async () => {
    if (!formData.agencyEmail.trim()) {
      setErrors({ agencyEmail: "Please enter an email address" });
      return;
    }

    setIsLookingUp(true);
    setErrors({});

    try {
      const result = await lookup(formData.agencyEmail.trim());
      if (result.found && result.agency) {
        setFormData((prev) => ({
          ...prev,
          agencyFound: true,
          agencyId: result.agency!.id,
          agencyName: result.agency!.name,
          agencyPhone: result.agency!.phone,
          agencyAddress: result.agency!.address,
        }));
      } else {
        setFormData((prev) => ({
          ...prev,
          agencyFound: false,
          agencyId: null,
          agencyName: "",
          agencyPhone: "",
          agencyAddress: "",
        }));
      }
    } catch (err) {
      console.error("Agency lookup error:", err);
      setErrors({ agencyEmail: "Failed to look up agency. Please try again." });
    } finally {
      setIsLookingUp(false);
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 1) {
      if (!formData.agencyEmail.trim()) newErrors.agencyEmail = "Agency email is required";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.agencyEmail)) newErrors.agencyEmail = "Invalid email format";
      if (!formData.agencyName.trim()) newErrors.agencyName = "Agency name is required";
      if (!formData.agencyPhone.trim()) newErrors.agencyPhone = "Agency phone is required";
    }

    if (step === 2) {
      if (!formData.clientName.trim()) newErrors.clientName = "Client name is required";
      if (!isWarehousePickup) {
        if (!formData.address1.trim()) newErrors.address1 = "Address is required";
        if (!formData.city.trim()) newErrors.city = "City is required";
        if (!formData.state.trim()) newErrors.state = "State is required";
        if (!formData.zip.trim()) newErrors.zip = "ZIP code is required";
        if (formData.remoteAccess && !formData.accessMethod) newErrors.accessMethod = "Access method is required";
      }
    }

    if (step === 3) {
      const totalPieces = formData.mattressTwin + formData.mattressFull + formData.mattressQueen + formData.mattressKing +
        formData.boxspringTwin + formData.boxspringFull + formData.boxspringQueen + formData.boxspringKing;
      if (totalPieces === 0) {
        newErrors.items = "Please select at least one item";
      }
    }

    if (step === 4) {
      if (!formData.selectedDate || !formData.selectedTime) {
        newErrors.schedule = "Please select a date and time";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = async () => {
    if (validateStep(currentStep)) {
      if (currentStep === 4) {
        if (isWarehousePickup) {
          await submitWarehousePickup();
        } else {
          await createReferralAndGetPaymentIntent();
        }
      } else {
        setCurrentStep((prev) => prev + 1);
      }
    }
  };

  const buildReferralPayload = (amount: number, paymentStatus: string) => ({
    agencyId: formData.agencyId,
    agencyName: formData.agencyName,
    agencyEmail: formData.agencyEmail,
    agencyPhone: formData.agencyPhone,
    clientName: formData.clientName,
    address1: isWarehousePickup ? "Kernovate Warehouse" : formData.address1,
    address2: isWarehousePickup ? null : (formData.address2 || null),
    city: isWarehousePickup ? "Bloomington" : formData.city,
    state: isWarehousePickup ? "IL" : formData.state,
    zip: isWarehousePickup ? "61701" : formData.zip,
    remoteAccess: false,
    accessMethod: null,
    accessDetail: null,
    mattressTwin: formData.mattressTwin,
    mattressFull: formData.mattressFull,
    mattressQueen: formData.mattressQueen,
    mattressKing: formData.mattressKing,
    boxspringTwin: formData.boxspringTwin,
    boxspringFull: formData.boxspringFull,
    boxspringQueen: formData.boxspringQueen,
    boxspringKing: formData.boxspringKing,
    addonSmallMove: formData.addonSmallMove,
    addonEvictionRescue: formData.addonEvictionRescue,
    addonApplianceHookup: formData.addonApplianceHookup,
    addonBareBoneToolkit: formData.addonBareBoneToolkit,
    scheduledDate: formData.selectedDate,
    scheduledTime: formData.selectedTime,
    fulfillmentType: formData.fulfillmentType,
    status: "upcoming",
    amount,
    paymentStatus,
  });

  const submitWarehousePickup = async () => {
    setIsCreatingReferral(true);
    setErrors({});
    try {
      const result = await submitReferral.mutateAsync(buildReferralPayload(0, "waived"));
      setLocation(`/referral-success?referral_id=${result.id}&waived=true`);
    } catch (error) {
      console.error("Error creating referral:", error);
      setErrors({ submit: "Failed to create referral request. Please try again." });
    } finally {
      setIsCreatingReferral(false);
    }
  };

  const createReferralAndGetPaymentIntent = async () => {
    setIsCreatingReferral(true);
    setErrors({});

    try {
      const result = await submitReferral.mutateAsync(buildReferralPayload(30, "pending"));

      setReferralRecord(result);

      const paymentResponse = await apiRequest("POST", `/api/referral/${result.id}/create-payment-intent`);
      const { clientSecret: secret } = await paymentResponse.json();
      setClientSecret(secret);
      setCurrentStep(5);
    } catch (error) {
      console.error("Error creating referral:", error);
      setErrors({ submit: "Failed to create referral request. Please try again." });
    } finally {
      setIsCreatingReferral(false);
    }
  };

  const handleBack = () => {
    if (currentStep === 5) {
      setClientSecret(null);
    }
    setCurrentStep((prev) => prev - 1);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  };

  const totalPieces = formData.mattressTwin + formData.mattressFull + formData.mattressQueen + formData.mattressKing +
    formData.boxspringTwin + formData.boxspringFull + formData.boxspringQueen + formData.boxspringKing;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/beds" data-testid="link-back">
            <Button variant="ghost" size="icon" className="rounded-full">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <Link href="/" data-testid="link-home">
              <img src="/logo-side.png" alt="Kernovate" className="h-14 w-auto" />
            </Link>
            <p className="text-sm text-muted-foreground">Agency Bed Referral Portal</p>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8 overflow-x-auto pb-2">
          {activeSteps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    currentStep > step.id
                      ? "bg-primary text-white"
                      : currentStep === step.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {currentStep > step.id ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <step.icon className="w-5 h-5" />
                  )}
                </div>
                <span
                  className={`text-xs mt-1 whitespace-nowrap ${
                    currentStep >= step.id ? "text-foreground font-medium" : "text-muted-foreground"
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {index < activeSteps.length - 1 && (
                <div
                  className={`w-8 md:w-16 h-0.5 mx-2 ${
                    currentStep > step.id ? "bg-primary" : "bg-border"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-card border border-border rounded-2xl p-6 md:p-8 shadow-sm">
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-foreground mb-2">Agency Information</h2>
                    <p className="text-muted-foreground">Select fulfillment type and look up your agency</p>
                  </div>

                  <div>
                    <Label className="text-base font-medium mb-3 block">Fulfillment Type</Label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => updateField("fulfillmentType", "delivery")}
                        className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                          formData.fulfillmentType === "delivery"
                            ? "border-primary bg-primary/5"
                            : "border-border"
                        }`}
                        data-testid="button-fulfillment-delivery"
                      >
                        <Truck className={`w-6 h-6 ${formData.fulfillmentType === "delivery" ? "text-primary" : "text-muted-foreground"}`} />
                        <span className={`text-sm font-medium ${formData.fulfillmentType === "delivery" ? "text-primary" : "text-foreground"}`}>
                          Delivery
                        </span>
                        <span className="text-xs text-muted-foreground text-center">We deliver to the client's home ($30 fee)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateField("fulfillmentType", "warehouse_pickup")}
                        className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                          formData.fulfillmentType === "warehouse_pickup"
                            ? "border-primary bg-primary/5"
                            : "border-border"
                        }`}
                        data-testid="button-fulfillment-warehouse"
                      >
                        <Warehouse className={`w-6 h-6 ${formData.fulfillmentType === "warehouse_pickup" ? "text-primary" : "text-muted-foreground"}`} />
                        <span className={`text-sm font-medium ${formData.fulfillmentType === "warehouse_pickup" ? "text-primary" : "text-foreground"}`}>
                          Warehouse Pickup
                        </span>
                        <span className="text-xs text-muted-foreground text-center">Agency picks up from our warehouse (no fee)</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="agencyEmail">Agency Email *</Label>
                      <div className="flex gap-2">
                        <Input
                          id="agencyEmail"
                          type="email"
                          placeholder="agency@example.com"
                          value={formData.agencyEmail}
                          onChange={(e) => {
                            updateField("agencyEmail", e.target.value);
                            updateField("agencyFound", null);
                          }}
                          className={errors.agencyEmail ? "border-destructive" : ""}
                          data-testid="input-agency-email"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleAgencyLookup}
                          disabled={isLookingUp}
                          data-testid="button-agency-lookup"
                        >
                          {isLookingUp ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <>
                              <Search className="w-4 h-4 mr-2" />
                              Look Up
                            </>
                          )}
                        </Button>
                      </div>
                      {errors.agencyEmail && (
                        <p className="text-sm text-destructive mt-1">{errors.agencyEmail}</p>
                      )}
                    </div>

                    {formData.agencyFound === true && (
                      <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl">
                        <p className="text-sm font-medium text-primary mb-2">Agency found!</p>
                        <div className="space-y-1 text-sm text-foreground">
                          <p><span className="text-muted-foreground">Name:</span> {formData.agencyName}</p>
                          <p><span className="text-muted-foreground">Phone:</span> {formData.agencyPhone}</p>
                          <p><span className="text-muted-foreground">Address:</span> {formData.agencyAddress}</p>
                        </div>
                      </div>
                    )}

                    {formData.agencyFound === false && (
                      <div className="space-y-4">
                        <div className="p-3 bg-accent/20 border border-accent/30 rounded-xl">
                          <p className="text-sm text-muted-foreground">Agency not found. Please enter details manually.</p>
                        </div>
                        <div>
                          <Label htmlFor="agencyName">Agency Name *</Label>
                          <Input
                            id="agencyName"
                            placeholder="Agency Name"
                            value={formData.agencyName}
                            onChange={(e) => updateField("agencyName", e.target.value)}
                            className={errors.agencyName ? "border-destructive" : ""}
                            data-testid="input-agency-name"
                          />
                          {errors.agencyName && (
                            <p className="text-sm text-destructive mt-1">{errors.agencyName}</p>
                          )}
                        </div>
                        <div>
                          <Label htmlFor="agencyPhone">Agency Phone *</Label>
                          <Input
                            id="agencyPhone"
                            type="tel"
                            placeholder="(555) 123-4567"
                            value={formData.agencyPhone}
                            onChange={(e) => updateField("agencyPhone", e.target.value)}
                            className={errors.agencyPhone ? "border-destructive" : ""}
                            data-testid="input-agency-phone"
                          />
                          {errors.agencyPhone && (
                            <p className="text-sm text-destructive mt-1">{errors.agencyPhone}</p>
                          )}
                        </div>
                        <div>
                          <Label htmlFor="agencyAddress">Agency Address</Label>
                          <Input
                            id="agencyAddress"
                            placeholder="123 Main St, City, State"
                            value={formData.agencyAddress}
                            onChange={(e) => updateField("agencyAddress", e.target.value)}
                            data-testid="input-agency-address"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-foreground mb-2">
                      {isWarehousePickup ? "Client Information" : "Client & Delivery Access"}
                    </h2>
                    <p className="text-muted-foreground">
                      {isWarehousePickup
                        ? "Enter the client's name for this referral"
                        : "Enter client information and delivery address"}
                    </p>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="clientName">Client Name *</Label>
                      <Input
                        id="clientName"
                        placeholder="Client full name"
                        value={formData.clientName}
                        onChange={(e) => updateField("clientName", e.target.value)}
                        className={errors.clientName ? "border-destructive" : ""}
                        data-testid="input-client-name"
                      />
                      {errors.clientName && (
                        <p className="text-sm text-destructive mt-1">{errors.clientName}</p>
                      )}
                    </div>

                    {isWarehousePickup && (
                      <div className="p-4 bg-accent/20 border border-accent/30 rounded-xl">
                        <div className="flex items-center gap-3">
                          <Warehouse className="w-5 h-5 text-accent" />
                          <div>
                            <p className="text-sm font-medium text-foreground">Warehouse Pickup</p>
                            <p className="text-xs text-muted-foreground">
                              Agency will pick up from Kernovate Warehouse, Bloomington, IL 61701
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {!isWarehousePickup && (
                    <>
                    <div>
                      <Label htmlFor="address1">Delivery Address *</Label>
                      <Input
                        id="address1"
                        placeholder="123 Main Street"
                        value={formData.address1}
                        onChange={(e) => updateField("address1", e.target.value)}
                        className={errors.address1 ? "border-destructive" : ""}
                        data-testid="input-address1"
                      />
                      {errors.address1 && (
                        <p className="text-sm text-destructive mt-1">{errors.address1}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="address2">Apt, Suite, Unit (Optional)</Label>
                      <Input
                        id="address2"
                        placeholder="Apt 4B"
                        value={formData.address2}
                        onChange={(e) => updateField("address2", e.target.value)}
                        data-testid="input-address2"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="city">City *</Label>
                        <Input
                          id="city"
                          placeholder="Bloomington"
                          value={formData.city}
                          onChange={(e) => updateField("city", e.target.value)}
                          className={errors.city ? "border-destructive" : ""}
                          data-testid="input-city"
                        />
                        {errors.city && (
                          <p className="text-sm text-destructive mt-1">{errors.city}</p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="state">State *</Label>
                        <Input
                          id="state"
                          placeholder="IL"
                          value={formData.state}
                          onChange={(e) => updateField("state", e.target.value)}
                          className={errors.state ? "border-destructive" : ""}
                          data-testid="input-state"
                        />
                        {errors.state && (
                          <p className="text-sm text-destructive mt-1">{errors.state}</p>
                        )}
                      </div>
                    </div>
                    <div className="w-1/2">
                      <Label htmlFor="zip">ZIP Code *</Label>
                      <Input
                        id="zip"
                        placeholder="61701"
                        value={formData.zip}
                        onChange={(e) => updateField("zip", e.target.value)}
                        className={errors.zip ? "border-destructive" : ""}
                        data-testid="input-zip"
                      />
                      {errors.zip && (
                        <p className="text-sm text-destructive mt-1">{errors.zip}</p>
                      )}
                    </div>

                    <div className="border-t border-border pt-4 mt-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="remoteAccess" className="text-base font-medium">Remote Access</Label>
                          <p className="text-sm text-muted-foreground">Enable if no one will be home during delivery</p>
                        </div>
                        <Switch
                          id="remoteAccess"
                          checked={formData.remoteAccess}
                          onCheckedChange={(checked) => updateField("remoteAccess", checked)}
                          data-testid="switch-remote-access"
                        />
                      </div>

                      {formData.remoteAccess && (
                        <div className="mt-4 space-y-4">
                          <div>
                            <Label htmlFor="accessMethod">Access Method *</Label>
                            <Select
                              value={formData.accessMethod}
                              onValueChange={(value) => updateField("accessMethod", value)}
                            >
                              <SelectTrigger className={errors.accessMethod ? "border-destructive" : ""} data-testid="select-access-method">
                                <SelectValue placeholder="Select access method" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="lockbox">Lockbox</SelectItem>
                                <SelectItem value="hidden_key">Hidden Key</SelectItem>
                                <SelectItem value="garage_code">Garage Code</SelectItem>
                                <SelectItem value="other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                            {errors.accessMethod && (
                              <p className="text-sm text-destructive mt-1">{errors.accessMethod}</p>
                            )}
                          </div>
                          <div>
                            <Label htmlFor="accessDetail">Detail / Code</Label>
                            <Input
                              id="accessDetail"
                              placeholder="e.g. Code is 1234, key under mat"
                              value={formData.accessDetail}
                              onChange={(e) => updateField("accessDetail", e.target.value)}
                              data-testid="input-access-detail"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                    </>
                    )}
                  </div>
                </div>
              )}

              {currentStep === 3 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-foreground mb-2">The Need</h2>
                    <p className="text-muted-foreground">Select bed pieces needed for this client</p>
                  </div>
                  {errors.items && (
                    <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                      <p className="text-sm text-destructive">{errors.items}</p>
                    </div>
                  )}

                  <div className="space-y-6">
                    <div className="border border-border rounded-xl p-4">
                      <h3 className="font-semibold text-foreground mb-3">Mattresses</h3>
                      <div className="space-y-1">
                        {SIZES.map((size) => (
                          <NumericCounter
                            key={`mattress-${size}`}
                            label={`${size} Mattress — $0`}
                            value={formData[`mattress${size}` as keyof FormData] as number}
                            onChange={(v) => updateField(`mattress${size}` as keyof FormData, v)}
                            testId={`counter-mattress-${size.toLowerCase()}`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="border border-border rounded-xl p-4">
                      <h3 className="font-semibold text-foreground mb-3">Boxsprings</h3>
                      <div className="space-y-1">
                        {SIZES.map((size) => (
                          <NumericCounter
                            key={`boxspring-${size}`}
                            label={`${size} Boxspring — $0`}
                            value={formData[`boxspring${size}` as keyof FormData] as number}
                            onChange={(v) => updateField(`boxspring${size}` as keyof FormData, v)}
                            testId={`counter-boxspring-${size.toLowerCase()}`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="border border-border rounded-xl p-4">
                      <h3 className="font-semibold text-foreground mb-3">Ovate Add-ons</h3>
                      <div className="space-y-3">
                        {[
                          { id: "addonSmallMove", label: "Small Move Service", field: "addonSmallMove" as const },
                          { id: "addonEvictionRescue", label: "Eviction Rescue", field: "addonEvictionRescue" as const },
                          { id: "addonApplianceHookup", label: "Appliance Hookup", field: "addonApplianceHookup" as const },
                          { id: "addonBareBoneToolkit", label: "Bare Bone Toolkit", field: "addonBareBoneToolkit" as const },
                        ].map((addon) => (
                          <div key={addon.id} className="flex items-center gap-3">
                            <Checkbox
                              id={addon.id}
                              checked={formData[addon.field]}
                              onCheckedChange={(checked) => updateField(addon.field, !!checked)}
                              data-testid={`checkbox-${addon.id}`}
                            />
                            <Label htmlFor={addon.id} className="cursor-pointer text-sm">
                              {addon.label}
                            </Label>
                          </div>
                        ))}
                      </div>
                      <p className="text-xs text-muted-foreground mt-4 p-3 bg-accent/10 rounded-lg">
                        {isWarehousePickup
                          ? "Add-ons billed after completion; no base fee for warehouse pickup."
                          : "Add-ons billed after completion; $30 base fee due now."}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 4 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-foreground mb-2">
                      {isWarehousePickup ? "Schedule Warehouse Pickup" : "Schedule Delivery"}
                    </h2>
                    <p className="text-muted-foreground">Select your preferred date and time</p>
                  </div>
                  {errors.schedule && (
                    <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                      <p className="text-sm text-destructive">{errors.schedule}</p>
                    </div>
                  )}
                  {errors.submit && (
                    <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                      <p className="text-sm text-destructive">{errors.submit}</p>
                    </div>
                  )}
                  {slotsLoading ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {slots.map((slot) => (
                        <div key={slot.date} className="border border-border rounded-xl p-4">
                          <p className="font-medium text-foreground mb-3">
                            {slot.day}, {formatDate(slot.date)}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {slot.slots.map((time) => (
                              <button
                                key={`${slot.date}-${time}`}
                                onClick={() => {
                                  updateField("selectedDate", slot.date);
                                  updateField("selectedTime", time);
                                }}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                  formData.selectedDate === slot.date && formData.selectedTime === time
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-muted hover:bg-muted/80 text-foreground"
                                }`}
                                data-testid={`button-slot-${slot.date}-${time.replace(/\s/g, "-")}`}
                              >
                                {time}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {currentStep === 5 && stripePromise && clientSecret && referralRecord && (
                <Elements stripe={stripePromise} options={{ clientSecret }}>
                  <PaymentForm referral={referralRecord} onBack={handleBack} />
                </Elements>
              )}

              {currentStep <= activeSteps.length && currentStep < 5 && (
                <div className="flex justify-between mt-8 pt-6 border-t border-border">
                  {currentStep > 1 ? (
                    <Button variant="outline" onClick={handleBack} data-testid="button-back">
                      <ArrowLeft className="w-4 h-4 mr-2" />
                      Back
                    </Button>
                  ) : (
                    <div />
                  )}
                  <Button
                    onClick={handleNext}
                    disabled={isCreatingReferral}
                    data-testid="button-next"
                  >
                    {isCreatingReferral ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {isWarehousePickup ? "Submitting..." : "Preparing Payment..."}
                      </>
                    ) : currentStep === 4 ? (
                      <>
                        {isWarehousePickup ? "Submit Request" : "Continue to Payment"}
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </>
                    ) : (
                      <>
                        Continue
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </>
                    )}
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-card border border-border rounded-2xl p-6 shadow-sm sticky top-24">
              <h3 className="font-semibold text-lg text-foreground mb-4">Order Summary</h3>
              <div className="space-y-3 mb-6">
                {formData.mattressTwin > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{formData.mattressTwin}x Twin Mattress</span>
                    <span className="text-foreground">$0</span>
                  </div>
                )}
                {formData.mattressFull > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{formData.mattressFull}x Full Mattress</span>
                    <span className="text-foreground">$0</span>
                  </div>
                )}
                {formData.mattressQueen > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{formData.mattressQueen}x Queen Mattress</span>
                    <span className="text-foreground">$0</span>
                  </div>
                )}
                {formData.mattressKing > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{formData.mattressKing}x King Mattress</span>
                    <span className="text-foreground">$0</span>
                  </div>
                )}
                {formData.boxspringTwin > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{formData.boxspringTwin}x Twin Boxspring</span>
                    <span className="text-foreground">$0</span>
                  </div>
                )}
                {formData.boxspringFull > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{formData.boxspringFull}x Full Boxspring</span>
                    <span className="text-foreground">$0</span>
                  </div>
                )}
                {formData.boxspringQueen > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{formData.boxspringQueen}x Queen Boxspring</span>
                    <span className="text-foreground">$0</span>
                  </div>
                )}
                {formData.boxspringKing > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{formData.boxspringKing}x King Boxspring</span>
                    <span className="text-foreground">$0</span>
                  </div>
                )}
                {totalPieces === 0 && (
                  <p className="text-sm text-muted-foreground">No items selected yet</p>
                )}
                {(formData.addonSmallMove || formData.addonEvictionRescue || formData.addonApplianceHookup || formData.addonBareBoneToolkit) && (
                  <div className="border-t border-border pt-3 mt-3">
                    <p className="text-xs text-muted-foreground mb-2">Add-ons (billed after):</p>
                    {formData.addonSmallMove && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Small Move Service</span>
                        <span className="text-foreground">TBD</span>
                      </div>
                    )}
                    {formData.addonEvictionRescue && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Eviction Rescue</span>
                        <span className="text-foreground">TBD</span>
                      </div>
                    )}
                    {formData.addonApplianceHookup && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Appliance Hookup</span>
                        <span className="text-foreground">TBD</span>
                      </div>
                    )}
                    {formData.addonBareBoneToolkit && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Bare Bone Toolkit</span>
                        <span className="text-foreground">TBD</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="border-t border-border pt-4">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-foreground">
                    {isWarehousePickup ? "Pickup Fee" : "Delivery Fee"}
                  </span>
                  {isWarehousePickup ? (
                    <span className="text-2xl font-bold text-primary">$0.00</span>
                  ) : (
                    <span className="text-2xl font-bold text-primary">$30.00</span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {isWarehousePickup
                    ? "No fee — agency picks up from warehouse"
                    : "Standard delivery fee — all bed pieces are free"}
                </p>
              </div>
              {formData.selectedDate && formData.selectedTime && (
                <div className="mt-4 pt-4 border-t border-border">
                  <p className="text-sm text-muted-foreground">Scheduled for:</p>
                  <p className="font-medium text-foreground">
                    {formatDate(formData.selectedDate)}, {formData.selectedTime}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
