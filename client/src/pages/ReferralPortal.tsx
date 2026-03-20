import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, ArrowRight, Check, Building2, User, Package, Calendar, CreditCard, Shield, Loader2, Search, Minus, Plus, Truck, Warehouse, AlertTriangle, FileText, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAgencyLookup, useReferralSlots, useSubmitReferral } from "@/hooks/use-referral";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { apiRequest } from "@/lib/queryClient";
import type { AgencyReferral } from "@shared/schema";
import { isAddressInServiceArea, OUT_OF_SERVICE_AREA_MESSAGE } from "@/lib/geo-fence";

const DELIVERY_STEPS_WITH_PAYMENT = [
  { id: 1, label: "Agency", icon: Building2 },
  { id: 2, label: "Client", icon: User },
  { id: 3, label: "Needs", icon: Package },
  { id: 4, label: "Schedule", icon: Calendar },
  { id: 5, label: "Payment", icon: CreditCard },
];

const DELIVERY_STEPS_NO_PAYMENT = [
  { id: 1, label: "Agency", icon: Building2 },
  { id: 2, label: "Client", icon: User },
  { id: 3, label: "Needs", icon: Package },
  { id: 4, label: "Schedule", icon: Calendar },
];

const WAREHOUSE_STEPS = [
  { id: 1, label: "Agency", icon: Building2 },
  { id: 2, label: "Client", icon: User },
  { id: 3, label: "Needs", icon: Package },
  { id: 4, label: "Schedule", icon: Calendar },
];

const SIZES = ["Twin", "Full", "Queen", "King"] as const;

const HOUSEHOLD_TYPES = [
  "Family with Children",
  "Single Adult",
  "Youth (under 24)",
  "Veteran Household",
  "DV Survivor",
  "Senior (62+)",
  "Other",
] as const;

const URGENCY_LEVELS = ["High", "Medium", "Low"] as const;

const REASONS_FOR_REFERRAL = [
  "Reunification",
  "Shelter Exit",
  "Medical Discharge",
  "Disaster Recovery",
  "Other",
] as const;

const DELIVERY_CHALLENGE_OPTIONS = [
  "Stairs",
  "Apartment/Gate Code",
  "Pets in Home",
  "No Parking",
  "Safety Concerns",
] as const;

interface FormData {
  fulfillmentType: "delivery" | "warehouse_pickup";
  agencyEmail: string;
  agencyName: string;
  agencyPhone: string;
  agencyAddress: string;
  agencyId: number | null;
  agencyFound: boolean | null;
  caseManagerName: string;
  clientName: string;
  clientPhone: string;
  householdType: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zip: string;
  remoteAccess: boolean;
  accessMethod: string;
  accessDetail: string;
  deliveryChallenges: string[];
  deliveryContactName: string;
  mattressTwin: number;
  mattressFull: number;
  mattressQueen: number;
  mattressKing: number;
  boxspringTwin: number;
  boxspringFull: number;
  boxspringQueen: number;
  boxspringKing: number;
  urgencyLevel: string;
  reasonForReferral: string;
  neededByDate: string;
  neededByReason: string;
  fundingSource: "credit_card" | "agency_invoice" | "hardship_waiver";
  waiverReason: string;
  billingContactEmail: string;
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
    caseManagerName: "",
    clientName: "",
    clientPhone: "",
    householdType: "",
    address1: "",
    address2: "",
    city: "",
    state: "IL",
    zip: "",
    remoteAccess: false,
    accessMethod: "",
    accessDetail: "",
    deliveryChallenges: [],
    deliveryContactName: "",
    mattressTwin: 0,
    mattressFull: 0,
    mattressQueen: 0,
    mattressKing: 0,
    boxspringTwin: 0,
    boxspringFull: 0,
    boxspringQueen: 0,
    boxspringKing: 0,
    urgencyLevel: "",
    reasonForReferral: "",
    neededByDate: "",
    neededByReason: "",
    fundingSource: "credit_card",
    waiverReason: "",
    billingContactEmail: "",
    selectedDate: "",
    selectedTime: "",
  });

  const isWarehousePickup = formData.fulfillmentType === "warehouse_pickup";
  const needsPaymentStep = !isWarehousePickup && formData.fundingSource === "credit_card";
  const activeSteps = isWarehousePickup
    ? WAREHOUSE_STEPS
    : needsPaymentStep
      ? DELIVERY_STEPS_WITH_PAYMENT
      : DELIVERY_STEPS_NO_PAYMENT;

  const { data: slots = [], isLoading: slotsLoading } = useReferralSlots(formData.fulfillmentType);
  const submitReferral = useSubmitReferral();
  const { lookup } = useAgencyLookup();

  useEffect(() => {
    if (formData.fundingSource === "agency_invoice" && !formData.billingContactEmail && formData.agencyEmail) {
      setFormData((prev) => ({ ...prev, billingContactEmail: formData.agencyEmail }));
    }
  }, [formData.fundingSource, formData.agencyEmail]);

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

  const updateField = (field: keyof FormData, value: string | boolean | number | null | string[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const toggleDeliveryChallenge = (challenge: string) => {
    setFormData((prev) => {
      const current = prev.deliveryChallenges;
      const updated = current.includes(challenge)
        ? current.filter((c) => c !== challenge)
        : [...current, challenge];
      return { ...prev, deliveryChallenges: updated };
    });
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
          agencyAddress: result.agency!.address ?? "",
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
      if (!formData.caseManagerName.trim()) newErrors.caseManagerName = "Case manager name is required";
    }

    if (step === 2) {
      if (!formData.clientName.trim()) newErrors.clientName = "Client name is required";
      if (!formData.clientPhone.trim()) newErrors.clientPhone = "Client phone is required";
      if (!formData.householdType) newErrors.householdType = "Household type is required";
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
      if (!formData.urgencyLevel) newErrors.urgencyLevel = "Urgency level is required";
      if (!formData.reasonForReferral) newErrors.reasonForReferral = "Reason for referral is required";
      if (!formData.fundingSource) newErrors.fundingSource = "Funding source is required";
      if (formData.fundingSource === "hardship_waiver" && !formData.waiverReason.trim()) {
        newErrors.waiverReason = "Please provide a reason for the hardship waiver request";
      }
      if (formData.fundingSource === "agency_invoice") {
        if (!formData.billingContactEmail.trim()) {
          newErrors.billingContactEmail = "Billing contact email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.billingContactEmail)) {
          newErrors.billingContactEmail = "Invalid email format";
        }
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

  const [isCheckingGeoFence, setIsCheckingGeoFence] = useState(false);

  const handleNext = async () => {
    if (validateStep(currentStep)) {
      if (currentStep === 2 && !isWarehousePickup) {
        setIsCheckingGeoFence(true);
        const result = await isAddressInServiceArea(
          formData.address1,
          formData.city,
          formData.state,
          formData.zip
        );
        setIsCheckingGeoFence(false);
        if (!result.inRange) {
          setErrors({ geoFence: result.error ?? OUT_OF_SERVICE_AREA_MESSAGE });
          return;
        }
        if (result.error) {
          setErrors({ geoFence: result.error });
          return;
        }
      }
      if (currentStep === 4) {
        if (isWarehousePickup) {
          await submitWarehousePickup();
        } else if (formData.fundingSource === "credit_card") {
          await createReferralAndGetPaymentIntent();
        } else {
          await submitNonPaymentReferral();
        }
      } else {
        setCurrentStep((prev) => prev + 1);
      }
    }
  };

  const getPaymentStatusForFunding = (): string => {
    switch (formData.fundingSource) {
      case "agency_invoice": return "pending_invoice";
      case "hardship_waiver": return "waiver_pending_review";
      default: return "pending";
    }
  };

  const getAmountForFunding = (): number => {
    if (isWarehousePickup) return 0;
    if (formData.fundingSource === "hardship_waiver") return 0;
    return 30;
  };

  const buildReferralPayload = (amount: number, paymentStatus: string) => ({
    agencyId: formData.agencyId,
    agencyName: formData.agencyName,
    agencyEmail: formData.agencyEmail,
    agencyPhone: formData.agencyPhone,
    agencyAddress: formData.agencyAddress || null,
    caseManagerName: formData.caseManagerName,
    clientName: formData.clientName,
    clientPhone: formData.clientPhone,
    householdType: formData.householdType,
    address1: isWarehousePickup ? "Kernovate Warehouse" : formData.address1,
    address2: isWarehousePickup ? null : (formData.address2 || null),
    city: isWarehousePickup ? "Bloomington" : formData.city,
    state: isWarehousePickup ? "IL" : formData.state,
    zip: isWarehousePickup ? "61701" : formData.zip,
    remoteAccess: false,
    accessMethod: null,
    accessDetail: null,
    deliveryChallenges: formData.deliveryChallenges,
    deliveryContactName: formData.deliveryContactName || null,
    mattressTwin: formData.mattressTwin,
    mattressFull: formData.mattressFull,
    mattressQueen: formData.mattressQueen,
    mattressKing: formData.mattressKing,
    boxspringTwin: formData.boxspringTwin,
    boxspringFull: formData.boxspringFull,
    boxspringQueen: formData.boxspringQueen,
    boxspringKing: formData.boxspringKing,
    addonSmallMove: false,
    addonEvictionRescue: false,
    addonApplianceHookup: false,
    addonBareBoneToolkit: false,
    urgencyLevel: formData.urgencyLevel,
    reasonForReferral: formData.reasonForReferral,
    neededByDate: formData.neededByDate || null,
    neededByReason: formData.neededByReason || null,
    fundingSource: formData.fundingSource,
    waiverReason: formData.fundingSource === "hardship_waiver" ? formData.waiverReason : null,
    billingContactEmail: formData.fundingSource === "agency_invoice" ? formData.billingContactEmail : null,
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

  const submitNonPaymentReferral = async () => {
    setIsCreatingReferral(true);
    setErrors({});
    try {
      const paymentStatus = getPaymentStatusForFunding();
      const amount = getAmountForFunding();
      const result = await submitReferral.mutateAsync(buildReferralPayload(amount, paymentStatus));
      const fundingParam = formData.fundingSource === "agency_invoice" ? "&funding_source=agency_invoice" : "&funding_source=hardship_waiver";
      const portalParam = result.portalAccessToken ? `&portal_token=${encodeURIComponent(result.portalAccessToken)}` : "";
      setLocation(`/referral-success?referral_id=${result.id}${fundingParam}${portalParam}`);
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

  const fundingSourceLabel = (source: string) => {
    switch (source) {
      case "credit_card": return "Credit / Debit Card";
      case "agency_invoice": return "Agency Will Be Invoiced";
      case "hardship_waiver": return "Hardship Waiver Requested";
      default: return source;
    }
  };

  const getStep4ButtonLabel = () => {
    if (isWarehousePickup) return "Submit Request";
    if (formData.fundingSource === "credit_card") return "Continue to Payment";
    return "Submit Request";
  };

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
                        <span className="text-xs text-muted-foreground text-center">In town Delivery & Setup ($30 fee)</span>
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
                        <span className={`text-sm font-medium ${formData.fulfillmentType === "warehouse_pickup" ? "text-primary" : "text-foreground"}`}>Pickup</span>
                        <span className="text-xs text-muted-foreground text-center">Pickup from our warehouse (no fee)</span>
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
                          placeholder="Email address"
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
                            placeholder="Phone number"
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
                            placeholder="Street address"
                            value={formData.agencyAddress}
                            onChange={(e) => updateField("agencyAddress", e.target.value)}
                            data-testid="input-agency-address"
                          />
                        </div>
                      </div>
                    )}

                    <div className="border-t border-border pt-4 mt-4">
                      <Label htmlFor="caseManagerName">Case Manager Name *</Label>
                      <Input
                        id="caseManagerName"
                        placeholder="Your full name"
                        value={formData.caseManagerName}
                        onChange={(e) => updateField("caseManagerName", e.target.value)}
                        className={errors.caseManagerName ? "border-destructive" : ""}
                        data-testid="input-case-manager-name"
                      />
                      {errors.caseManagerName && (
                        <p className="text-sm text-destructive mt-1">{errors.caseManagerName}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">Person submitting this referral</p>
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-foreground mb-2">
                      {isWarehousePickup ? "Client Information" : "Client & Delivery Details"}
                    </h2>
                    <p className="text-muted-foreground">
                      {isWarehousePickup
                        ? "Enter the client's information for this referral"
                        : "Enter client information, delivery address, and logistics"}
                    </p>
                  </div>
                  {errors.geoFence && (
                    <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg" data-testid="error-geo-fence">
                      <p className="text-sm text-destructive">{errors.geoFence}</p>
                    </div>
                  )}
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

                    <div>
                      <Label htmlFor="clientPhone">Client / Household Phone *</Label>
                      <Input
                        id="clientPhone"
                        type="tel"
                        placeholder="Phone number"
                        value={formData.clientPhone}
                        onChange={(e) => updateField("clientPhone", e.target.value)}
                        className={errors.clientPhone ? "border-destructive" : ""}
                        data-testid="input-client-phone"
                      />
                      {errors.clientPhone && (
                        <p className="text-sm text-destructive mt-1">{errors.clientPhone}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="householdType">Household Type *</Label>
                      <Select
                        value={formData.householdType}
                        onValueChange={(value) => updateField("householdType", value)}
                      >
                        <SelectTrigger className={errors.householdType ? "border-destructive" : ""} data-testid="select-household-type">
                          <SelectValue placeholder="Select household type" />
                        </SelectTrigger>
                        <SelectContent>
                          {HOUSEHOLD_TYPES.map((type) => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.householdType && (
                        <p className="text-sm text-destructive mt-1">{errors.householdType}</p>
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
                        placeholder="Street address"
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
                        placeholder="Unit / Apt"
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
                          placeholder="City"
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
                          placeholder="State"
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
                        placeholder="ZIP code"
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
                      <h3 className="font-semibold text-foreground mb-3">Delivery Logistics</h3>

                      <div className="mb-4">
                        <Label>Delivery Challenges</Label>
                        <p className="text-xs text-muted-foreground mb-2">Select any that apply to the delivery location</p>
                        <div className="space-y-2">
                          {DELIVERY_CHALLENGE_OPTIONS.map((challenge) => (
                            <div key={challenge} className="flex items-center gap-2">
                              <Checkbox
                                id={`challenge-${challenge}`}
                                checked={formData.deliveryChallenges.includes(challenge)}
                                onCheckedChange={() => toggleDeliveryChallenge(challenge)}
                                data-testid={`checkbox-challenge-${challenge.toLowerCase().replace(/[\s\/]/g, "-")}`}
                              />
                              <Label htmlFor={`challenge-${challenge}`} className="text-sm font-normal cursor-pointer">
                                {challenge}
                              </Label>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="mb-4">
                        <Label htmlFor="deliveryContactName">Delivery Contact Name (if different from client)</Label>
                        <Input
                          id="deliveryContactName"
                          placeholder="Contact person at delivery"
                          value={formData.deliveryContactName}
                          onChange={(e) => updateField("deliveryContactName", e.target.value)}
                          data-testid="input-delivery-contact-name"
                        />
                      </div>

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
                              placeholder="Access instructions"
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
                    <h2 className="text-2xl font-bold text-foreground mb-2">Needs & Funding</h2>
                    <p className="text-muted-foreground">Select bed pieces, assessment details, and funding source</p>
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

                    <div className="border-t border-border pt-6">
                      <h3 className="font-semibold text-foreground mb-4">Assessment</h3>

                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="urgencyLevel">Urgency Level *</Label>
                          <Select
                            value={formData.urgencyLevel}
                            onValueChange={(value) => updateField("urgencyLevel", value)}
                          >
                            <SelectTrigger className={errors.urgencyLevel ? "border-destructive" : ""} data-testid="select-urgency-level">
                              <SelectValue placeholder="Select urgency level" />
                            </SelectTrigger>
                            <SelectContent>
                              {URGENCY_LEVELS.map((level) => (
                                <SelectItem key={level} value={level}>{level}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {errors.urgencyLevel && (
                            <p className="text-sm text-destructive mt-1">{errors.urgencyLevel}</p>
                          )}
                        </div>

                        <div>
                          <Label htmlFor="reasonForReferral">Reason for Referral *</Label>
                          <Select
                            value={formData.reasonForReferral}
                            onValueChange={(value) => updateField("reasonForReferral", value)}
                          >
                            <SelectTrigger className={errors.reasonForReferral ? "border-destructive" : ""} data-testid="select-reason-for-referral">
                              <SelectValue placeholder="Select reason" />
                            </SelectTrigger>
                            <SelectContent>
                              {REASONS_FOR_REFERRAL.map((reason) => (
                                <SelectItem key={reason} value={reason}>{reason}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {errors.reasonForReferral && (
                            <p className="text-sm text-destructive mt-1">{errors.reasonForReferral}</p>
                          )}
                        </div>

                        <div>
                          <Label htmlFor="neededByDate">Needed By Date (Optional)</Label>
                          <Input
                            id="neededByDate"
                            type="date"
                            value={formData.neededByDate}
                            onChange={(e) => updateField("neededByDate", e.target.value)}
                            data-testid="input-needed-by-date"
                          />
                        </div>

                        {formData.neededByDate && (
                          <div>
                            <Label htmlFor="neededByReason">Reason for Needed-By Date</Label>
                            <Input
                              id="neededByReason"
                              placeholder="Date details"
                              value={formData.neededByReason}
                              onChange={(e) => updateField("neededByReason", e.target.value)}
                              data-testid="input-needed-by-reason"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    {!isWarehousePickup && (
                      <div className="border-t border-border pt-6">
                        <h3 className="font-semibold text-foreground mb-2">Funding Source *</h3>
                        <p className="text-xs text-muted-foreground mb-4">How will the $30 delivery fee be covered?</p>
                        {errors.fundingSource && (
                          <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg mb-4">
                            <p className="text-sm text-destructive">{errors.fundingSource}</p>
                          </div>
                        )}

                        <div className="space-y-3">
                          <button
                            type="button"
                            onClick={() => updateField("fundingSource", "credit_card")}
                            className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left ${
                              formData.fundingSource === "credit_card"
                                ? "border-primary bg-primary/5"
                                : "border-border"
                            }`}
                            data-testid="button-funding-credit-card"
                          >
                            <CreditCard className={`w-5 h-5 ${formData.fundingSource === "credit_card" ? "text-primary" : "text-muted-foreground"}`} />
                            <div>
                              <span className={`text-sm font-medium ${formData.fundingSource === "credit_card" ? "text-primary" : "text-foreground"}`}>
                                Credit / Debit Card
                              </span>
                              <p className="text-xs text-muted-foreground">Pay $30 delivery fee now via Stripe</p>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => updateField("fundingSource", "agency_invoice")}
                            className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left ${
                              formData.fundingSource === "agency_invoice"
                                ? "border-primary bg-primary/5"
                                : "border-border"
                            }`}
                            data-testid="button-funding-agency-invoice"
                          >
                            <FileText className={`w-5 h-5 ${formData.fundingSource === "agency_invoice" ? "text-primary" : "text-muted-foreground"}`} />
                            <div>
                              <span className={`text-sm font-medium ${formData.fundingSource === "agency_invoice" ? "text-primary" : "text-foreground"}`}>
                                Agency Will Be Invoiced
                              </span>
                              <p className="text-xs text-muted-foreground">Your agency will receive an invoice for the $30 fee</p>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => updateField("fundingSource", "hardship_waiver")}
                            className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left ${
                              formData.fundingSource === "hardship_waiver"
                                ? "border-primary bg-primary/5"
                                : "border-border"
                            }`}
                            data-testid="button-funding-hardship-waiver"
                          >
                            <Shield className={`w-5 h-5 ${formData.fundingSource === "hardship_waiver" ? "text-primary" : "text-muted-foreground"}`} />
                            <div>
                              <span className={`text-sm font-medium ${formData.fundingSource === "hardship_waiver" ? "text-primary" : "text-foreground"}`}>
                                Hardship Waiver Requested
                              </span>
                              <p className="text-xs text-muted-foreground">Request a fee waiver due to financial hardship</p>
                            </div>
                          </button>
                        </div>

                        {formData.fundingSource === "agency_invoice" && (
                          <div className="mt-4">
                            <Label htmlFor="billingContactEmail">Billing Contact Email *</Label>
                            <Input
                              id="billingContactEmail"
                              type="email"
                              placeholder="billing@agency.org"
                              value={formData.billingContactEmail}
                              onChange={(e) => updateField("billingContactEmail", e.target.value)}
                              className={errors.billingContactEmail ? "border-destructive" : ""}
                              data-testid="input-billing-contact-email"
                            />
                            <p className="text-xs text-muted-foreground mt-1">Invoice will be sent to this address</p>
                            {errors.billingContactEmail && (
                              <p className="text-sm text-destructive mt-1">{errors.billingContactEmail}</p>
                            )}
                          </div>
                        )}

                        {formData.fundingSource === "hardship_waiver" && (
                          <div className="mt-4">
                            <Label htmlFor="waiverReason">Reason for Waiver Request *</Label>
                            <Textarea
                              id="waiverReason"
                              placeholder="Please describe the circumstances for the hardship waiver request..."
                              value={formData.waiverReason}
                              onChange={(e) => updateField("waiverReason", e.target.value)}
                              className={errors.waiverReason ? "border-destructive" : ""}
                              data-testid="textarea-waiver-reason"
                            />
                            {errors.waiverReason && (
                              <p className="text-sm text-destructive mt-1">{errors.waiverReason}</p>
                            )}
                          </div>
                        )}
                      </div>
                    )}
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
                    disabled={isCreatingReferral || isCheckingGeoFence}
                    data-testid="button-next"
                  >
                    {isCheckingGeoFence ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Checking service area...
                      </>
                    ) : isCreatingReferral ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {currentStep === 4 && formData.fundingSource === "credit_card" && !isWarehousePickup
                          ? "Preparing Payment..."
                          : "Submitting..."}
                      </>
                    ) : currentStep === 4 ? (
                      <>
                        {getStep4ButtonLabel()}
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
              </div>
              <div className="border-t border-border pt-4">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-foreground">
                    {isWarehousePickup ? "Pickup Fee" : "Delivery Fee"}
                  </span>
                  {isWarehousePickup ? (
                    <span className="text-2xl font-bold text-primary" data-testid="text-fee-amount">$0.00</span>
                  ) : formData.fundingSource === "hardship_waiver" ? (
                    <span className="text-2xl font-bold text-primary" data-testid="text-fee-amount">Waiver</span>
                  ) : (
                    <span className="text-2xl font-bold text-primary" data-testid="text-fee-amount">$30.00</span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {isWarehousePickup
                    ? "No fee — agency picks up from warehouse"
                    : formData.fundingSource === "hardship_waiver"
                      ? "Hardship waiver requested — pending review"
                      : formData.fundingSource === "agency_invoice"
                        ? "Agency will be invoiced — all bed pieces are free"
                        : "Standard delivery fee — all bed pieces are free"}
                </p>
              </div>

              {formData.caseManagerName && (
                <div className="mt-4 pt-4 border-t border-border">
                  <p className="text-xs text-muted-foreground">Case Manager</p>
                  <p className="text-sm font-medium text-foreground" data-testid="text-summary-case-manager">{formData.caseManagerName}</p>
                </div>
              )}

              {formData.householdType && (
                <div className="mt-3">
                  <p className="text-xs text-muted-foreground">Household Type</p>
                  <p className="text-sm font-medium text-foreground" data-testid="text-summary-household-type">{formData.householdType}</p>
                </div>
              )}

              {formData.urgencyLevel && (
                <div className="mt-3">
                  <p className="text-xs text-muted-foreground">Urgency</p>
                  <p className={`text-sm font-medium ${formData.urgencyLevel === "High" ? "text-destructive" : "text-foreground"}`} data-testid="text-summary-urgency">
                    {formData.urgencyLevel}
                  </p>
                </div>
              )}

              {formData.reasonForReferral && (
                <div className="mt-3">
                  <p className="text-xs text-muted-foreground">Reason</p>
                  <p className="text-sm font-medium text-foreground" data-testid="text-summary-reason">{formData.reasonForReferral}</p>
                </div>
              )}

              {!isWarehousePickup && formData.fundingSource && (
                <div className="mt-3">
                  <p className="text-xs text-muted-foreground">Funding</p>
                  <p className="text-sm font-medium text-foreground" data-testid="text-summary-funding">{fundingSourceLabel(formData.fundingSource)}</p>
                </div>
              )}

              {formData.deliveryChallenges.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs text-muted-foreground">Delivery Challenges</p>
                  <p className="text-sm text-foreground" data-testid="text-summary-challenges">{formData.deliveryChallenges.join(", ")}</p>
                </div>
              )}

              {formData.selectedDate && formData.selectedTime && (
                <div className="mt-4 pt-4 border-t border-border">
                  <p className="text-sm text-muted-foreground">Scheduled for:</p>
                  <p className="font-medium text-foreground" data-testid="text-summary-schedule">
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
