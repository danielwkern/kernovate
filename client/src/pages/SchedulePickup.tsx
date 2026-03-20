import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, ArrowRight, Check, User, MapPin, Package, Calendar, CreditCard, Shield, Loader2, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { usePickupSlots, useSubmitPickup } from "@/hooks/use-pickup";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { apiRequest } from "@/lib/queryClient";
import type { PickupRequest } from "@shared/schema";
import { isAddressInServiceArea, OUT_OF_SERVICE_AREA_MESSAGE } from "@/lib/geo-fence";

const PICKUP_STEPS = [
  { id: 1, label: "Contact", icon: User },
  { id: 2, label: "Address", icon: MapPin },
  { id: 3, label: "Items", icon: Package },
  { id: 4, label: "Schedule", icon: Calendar },
  { id: 5, label: "Payment", icon: CreditCard },
];

const DROPOFF_STEPS = [
  { id: 1, label: "Contact", icon: User },
  { id: 2, label: "Address", icon: MapPin },
  { id: 3, label: "Items", icon: Package },
  { id: 4, label: "Schedule", icon: Calendar },
];

const SIZES = ["Twin", "Twin XL", "Full", "Queen", "King", "California King"];

interface FormData {
  serviceType: "pickup" | "dropoff";
  fullName: string;
  email: string;
  phone: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zip: string;
  instructions: string;
  accessType: string;
  gateCode: string;
  hasMattress: boolean;
  hasBoxSpring: boolean;
  hasBedFrame: boolean;
  hasMattressTopper: boolean;
  hasAdjustableBase: boolean;
  mattressSize: string;
  boxSpringSize: string;
  bedFrameSize: string;
  mattressTopperSize: string;
  adjustableBaseSize: string;
  selectedDate: string;
  selectedTime: string;
}

interface PaymentFormProps {
  pickupRequest: PickupRequest;
  onBack: () => void;
}

function PaymentForm({ pickupRequest, onBack }: PaymentFormProps) {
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

    if (isProcessing) {
      return;
    }

    setIsProcessing(true);
    setPaymentError(null);

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/success?pickup_id=${pickupRequest.id}`,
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

      // Payment succeeded without requiring redirect
      if (paymentIntent && paymentIntent.status === 'succeeded') {
        // Redirect to success page
        setLocation(`/success?pickup_id=${pickupRequest.id}&payment_intent=${paymentIntent.id}`);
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

export default function SchedulePickup() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [stripePromise, setStripePromise] = useState<any>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [pickupRequest, setPickupRequest] = useState<PickupRequest | null>(null);
  const [isCreatingPickup, setIsCreatingPickup] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    serviceType: "pickup",
    fullName: "",
    email: "",
    phone: "",
    address1: "",
    address2: "",
    city: "",
    state: "IL",
    zip: "",
    instructions: "",
    accessType: "ground",
    gateCode: "",
    hasMattress: true,
    hasBoxSpring: true,
    hasBedFrame: false,
    hasMattressTopper: false,
    hasAdjustableBase: false,
    mattressSize: "Queen",
    boxSpringSize: "Queen",
    bedFrameSize: "Queen",
    mattressTopperSize: "Queen",
    adjustableBaseSize: "Queen",
    selectedDate: "",
    selectedTime: "",
  });

  const { data: slots = [], isLoading: slotsLoading } = usePickupSlots(formData.serviceType);
  const submitPickup = useSubmitPickup();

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

  const updateField = (field: keyof FormData, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 1) {
      if (!formData.fullName.trim()) newErrors.fullName = "Full name is required";
      if (!formData.email.trim()) newErrors.email = "Email is required";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = "Invalid email format";
      if (!formData.phone.trim()) newErrors.phone = "Phone number is required";
    }

    if (step === 2) {
      if (!formData.address1.trim()) newErrors.address1 = "Address is required";
      if (!formData.city.trim()) newErrors.city = "City is required";
      if (!formData.state.trim()) newErrors.state = "State is required";
      if (!formData.zip.trim()) newErrors.zip = "ZIP code is required";
    }

    if (step === 3) {
      if (!formData.hasMattress && !formData.hasBoxSpring && !formData.hasBedFrame && !formData.hasMattressTopper && !formData.hasAdjustableBase) {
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

  const isDropoff = formData.serviceType === "dropoff";
  const steps = isDropoff ? DROPOFF_STEPS : PICKUP_STEPS;
  const totalSteps = steps.length;

  const [isCheckingGeoFence, setIsCheckingGeoFence] = useState(false);

  const handleNext = async () => {
    if (validateStep(currentStep)) {
      if (currentStep === 2 && !isDropoff) {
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
      if (currentStep === 4 && isDropoff) {
        await submitDropoff();
      } else if (currentStep === 4) {
        await createPickupAndGetPaymentIntent();
      } else {
        setCurrentStep((prev) => prev + 1);
      }
    }
  };

  const submitDropoff = async () => {
    setIsCreatingPickup(true);
    setErrors({});

    try {
      const result = await submitPickup.mutateAsync({
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        address1: formData.address1,
        address2: formData.address2 || null,
        city: formData.city,
        state: formData.state,
        zip: formData.zip,
        instructions: formData.instructions || null,
        accessType: formData.accessType,
        gateCode: formData.gateCode || null,
        hasMattress: formData.hasMattress,
        hasBoxSpring: formData.hasBoxSpring,
        hasBedFrame: formData.hasBedFrame,
        hasMattressTopper: formData.hasMattressTopper,
        hasAdjustableBase: formData.hasAdjustableBase,
        mattressSize: formData.hasMattress ? formData.mattressSize : null,
        boxSpringSize: formData.hasBoxSpring ? formData.boxSpringSize : null,
        bedFrameSize: formData.hasBedFrame ? formData.bedFrameSize : null,
        mattressTopperSize: formData.hasMattressTopper ? formData.mattressTopperSize : null,
        adjustableBaseSize: formData.hasAdjustableBase ? formData.adjustableBaseSize : null,
        scheduledDate: formData.selectedDate,
        scheduledTime: formData.selectedTime,
        serviceType: "dropoff",
        status: "upcoming",
        amount: 0,
        paymentStatus: "waived",
      });

      setLocation(`/success?pickup_id=${result.id}&waived=true`);
    } catch (error) {
      console.error("Error creating drop-off:", error);
      setErrors({ submit: "Failed to create drop-off request. Please try again." });
    } finally {
      setIsCreatingPickup(false);
    }
  };

  const createPickupAndGetPaymentIntent = async () => {
    setIsCreatingPickup(true);
    setErrors({});

    try {
      const result = await submitPickup.mutateAsync({
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        address1: formData.address1,
        address2: formData.address2 || null,
        city: formData.city,
        state: formData.state,
        zip: formData.zip,
        instructions: formData.instructions || null,
        accessType: formData.accessType,
        gateCode: formData.gateCode || null,
        hasMattress: formData.hasMattress,
        hasBoxSpring: formData.hasBoxSpring,
        hasBedFrame: formData.hasBedFrame,
        hasMattressTopper: formData.hasMattressTopper,
        hasAdjustableBase: formData.hasAdjustableBase,
        mattressSize: formData.hasMattress ? formData.mattressSize : null,
        boxSpringSize: formData.hasBoxSpring ? formData.boxSpringSize : null,
        bedFrameSize: formData.hasBedFrame ? formData.bedFrameSize : null,
        mattressTopperSize: formData.hasMattressTopper ? formData.mattressTopperSize : null,
        adjustableBaseSize: formData.hasAdjustableBase ? formData.adjustableBaseSize : null,
        scheduledDate: formData.selectedDate,
        scheduledTime: formData.selectedTime,
        serviceType: formData.serviceType,
        status: "upcoming",
        amount: formData.serviceType === "dropoff" ? 0 : 30,
        paymentStatus: "pending",
      });

      setPickupRequest(result);

      const paymentResponse = await apiRequest("POST", `/api/pickup/${result.id}/create-payment-intent`);
      const { clientSecret: secret } = await paymentResponse.json();
      setClientSecret(secret);
      setCurrentStep(5);
    } catch (error) {
      console.error("Error creating pickup:", error);
      setErrors({ submit: "Failed to create pickup request. Please try again." });
    } finally {
      setIsCreatingPickup(false);
    }
  };

  const handleBack = () => {
    if (currentStep === 5) {
      setClientSecret(null);
    }
    setCurrentStep((prev) => prev - 1);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + "T12:00:00");
    return date.toLocaleDateString("en-US", { timeZone: "America/Chicago", month: "long", day: "numeric", year: "numeric" });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/recycling" data-testid="link-back">
            <Button variant="ghost" size="icon" className="rounded-full">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <Link href="/" data-testid="link-home">
              <img src="/logo-side.png" alt="Kernovate" className="h-14 w-auto" />
            </Link>
            <p className="text-sm text-muted-foreground">{isDropoff ? "Schedule Mattress Drop-Off" : "Schedule Mattress Pickup"}</p>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8 overflow-x-auto pb-2">
          {steps.map((step, index) => (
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
              {index < steps.length - 1 && (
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
                    <h2 className="text-2xl font-bold text-foreground mb-2">How would you like to recycle?</h2>
                    <p className="text-muted-foreground">Choose your preferred service type</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => updateField("serviceType", "pickup")}
                      className={`p-4 rounded-xl border-2 transition-colors text-left ${
                        formData.serviceType === "pickup"
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-muted-foreground"
                      }`}
                      data-testid="button-service-pickup"
                    >
                      <Truck className={`w-6 h-6 mb-2 ${formData.serviceType === "pickup" ? "text-primary" : "text-muted-foreground"}`} />
                      <p className="font-medium text-foreground">Request a Pickup</p>
                      <p className="text-sm text-muted-foreground mt-1">We'll come to your address. $30 pickup fee.</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateField("serviceType", "dropoff")}
                      className={`p-4 rounded-xl border-2 transition-colors text-left ${
                        formData.serviceType === "dropoff"
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-muted-foreground"
                      }`}
                      data-testid="button-service-dropoff"
                    >
                      <MapPin className={`w-6 h-6 mb-2 ${formData.serviceType === "dropoff" ? "text-primary" : "text-muted-foreground"}`} />
                      <p className="font-medium text-foreground">Schedule a Drop-Off</p>
                      <p className="text-sm text-muted-foreground mt-1">Bring items to our location. No fee.</p>
                    </button>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-foreground mb-2">Contact Information</h2>
                    <p className="text-muted-foreground">We'll use this to confirm your booking</p>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="fullName">Full Name *</Label>
                      <Input
                        id="fullName"
                        placeholder="Full name"
                        value={formData.fullName}
                        onChange={(e) => updateField("fullName", e.target.value)}
                        className={errors.fullName ? "border-destructive" : ""}
                        data-testid="input-full-name"
                      />
                      {errors.fullName && (
                        <p className="text-sm text-destructive mt-1">{errors.fullName}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="email">Email Address *</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="Email address"
                        value={formData.email}
                        onChange={(e) => updateField("email", e.target.value)}
                        className={errors.email ? "border-destructive" : ""}
                        data-testid="input-email"
                      />
                      {errors.email && (
                        <p className="text-sm text-destructive mt-1">{errors.email}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone Number *</Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="Phone number"
                        value={formData.phone}
                        onChange={(e) => updateField("phone", e.target.value)}
                        className={errors.phone ? "border-destructive" : ""}
                        data-testid="input-phone"
                      />
                      {errors.phone && (
                        <p className="text-sm text-destructive mt-1">{errors.phone}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-foreground mb-2">{isDropoff ? "Your Information" : "Pickup Address"}</h2>
                    <p className="text-muted-foreground">{isDropoff ? "Where should we contact you?" : "Where should we pick up your items?"}</p>
                  </div>
                  {errors.geoFence && (
                    <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg" data-testid="error-geo-fence">
                      <p className="text-sm text-destructive">{errors.geoFence}</p>
                    </div>
                  )}
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="address1">Street Address *</Label>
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
                    <div>
                      <Label htmlFor="accessType">Access Type</Label>
                      <Select
                        value={formData.accessType}
                        onValueChange={(value) => updateField("accessType", value)}
                      >
                        <SelectTrigger data-testid="select-access-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ground">Ground floor / No stairs</SelectItem>
                          <SelectItem value="stairs">Stairs (no elevator)</SelectItem>
                          <SelectItem value="elevator">Elevator available</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="gateCode">Gate Code (if applicable)</Label>
                      <Input
                        id="gateCode"
                        placeholder="Access code"
                        value={formData.gateCode}
                        onChange={(e) => updateField("gateCode", e.target.value)}
                        data-testid="input-gate-code"
                      />
                    </div>
                    <div>
                      <Label htmlFor="instructions">Special Instructions</Label>
                      <Textarea
                        id="instructions"
                        placeholder="Leave items on the porch, ring doorbell..."
                        value={formData.instructions}
                        onChange={(e) => updateField("instructions", e.target.value)}
                        rows={3}
                        data-testid="input-instructions"
                      />
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 3 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-foreground mb-2">Select Items</h2>
                    <p className="text-muted-foreground">What would you like us to pick up?</p>
                  </div>
                  {errors.items && (
                    <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                      <p className="text-sm text-destructive">{errors.items}</p>
                    </div>
                  )}
                  <div className="space-y-4">
                    {[
                      { id: "mattress", label: "Mattress", desc: "Any standard mattress size", field: "hasMattress" as const, sizeField: "mattressSize" as const },
                      { id: "boxspring", label: "Box Spring", desc: "Matching or standalone box spring", field: "hasBoxSpring" as const, sizeField: "boxSpringSize" as const },
                      { id: "bedframe", label: "Bed Frame", desc: "Metal or wood bed frame", field: "hasBedFrame" as const, sizeField: "bedFrameSize" as const },
                      { id: "topper", label: "Mattress Topper", desc: "Foam or fiber mattress topper", field: "hasMattressTopper" as const, sizeField: "mattressTopperSize" as const },
                      { id: "adjustable", label: "Adjustable Base", desc: "Electric adjustable bed base", field: "hasAdjustableBase" as const, sizeField: "adjustableBaseSize" as const },
                    ].map((item) => (
                      <div
                        key={item.id}
                        className={`p-4 rounded-xl border-2 transition-colors ${
                          formData[item.field]
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-muted-foreground"
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <Checkbox
                            id={item.id}
                            checked={formData[item.field]}
                            onCheckedChange={(checked) => updateField(item.field, !!checked)}
                            data-testid={`checkbox-${item.id}`}
                          />
                          <div className="flex-1">
                            <Label htmlFor={item.id} className="text-base font-medium cursor-pointer">
                              {item.label}
                            </Label>
                            <p className="text-sm text-muted-foreground mb-3">{item.desc}</p>
                            {formData[item.field] && (
                              <Select
                                value={formData[item.sizeField]}
                                onValueChange={(value) => updateField(item.sizeField, value)}
                              >
                                <SelectTrigger className="w-48" data-testid={`select-${item.id}-size`}>
                                  <SelectValue placeholder="Select size" />
                                </SelectTrigger>
                                <SelectContent>
                                  {SIZES.map((size) => (
                                    <SelectItem key={size} value={size}>
                                      {size}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {currentStep === 4 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-foreground mb-2">{isDropoff ? "Schedule Drop-Off" : "Schedule Pickup"}</h2>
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

              {currentStep === 5 && !isDropoff && stripePromise && clientSecret && pickupRequest && (
                <Elements stripe={stripePromise} options={{ clientSecret }}>
                  <PaymentForm pickupRequest={pickupRequest} onBack={handleBack} />
                </Elements>
              )}

              {currentStep < totalSteps + 1 && !(currentStep === 5 && !isDropoff) && (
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
                    disabled={isCreatingPickup || isCheckingGeoFence}
                    data-testid="button-next"
                  >
                    {isCheckingGeoFence ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Checking service area...
                      </>
                    ) : isCreatingPickup ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {isDropoff ? "Confirming..." : "Preparing Payment..."}
                      </>
                    ) : currentStep === 4 && isDropoff ? (
                      <>
                        Confirm Drop-Off
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </>
                    ) : currentStep === 4 ? (
                      <>
                        Continue to Payment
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
                {formData.hasMattress && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{formData.mattressSize} Mattress</span>
                    <span className="text-foreground">Included</span>
                  </div>
                )}
                {formData.hasBoxSpring && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{formData.boxSpringSize} Box Spring</span>
                    <span className="text-foreground">Included</span>
                  </div>
                )}
                {formData.hasBedFrame && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{formData.bedFrameSize} Bed Frame</span>
                    <span className="text-foreground">+$10</span>
                  </div>
                )}
                {formData.hasMattressTopper && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{formData.mattressTopperSize} Topper</span>
                    <span className="text-foreground">+$5</span>
                  </div>
                )}
                {formData.hasAdjustableBase && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{formData.adjustableBaseSize} Adjustable Base</span>
                    <span className="text-foreground">+$15</span>
                  </div>
                )}
              </div>
              <div className="border-t border-border pt-4">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-foreground">Total</span>
                  <span className="text-2xl font-bold text-primary">{isDropoff ? "FREE" : "$30.00"}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {isDropoff ? "Drop-off - no pickup fee" : "Flat rate includes pickup of one mattress and one box spring"}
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
