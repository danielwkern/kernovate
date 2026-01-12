import { useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, ArrowRight, Check, User, MapPin, Package, Calendar, CreditCard, CheckCircle, Shield, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const STEPS = [
  { id: 1, label: "Contact", icon: User },
  { id: 2, label: "Address", icon: MapPin },
  { id: 3, label: "Items", icon: Package },
  { id: 4, label: "Schedule", icon: Calendar },
  { id: 5, label: "Payment", icon: CreditCard },
];

const MOCK_SLOTS = [
  { date: "2025-01-13", day: "Monday", slots: ["9:00 AM", "11:00 AM", "2:00 PM"] },
  { date: "2025-01-14", day: "Tuesday", slots: ["10:00 AM", "1:00 PM", "3:00 PM"] },
  { date: "2025-01-15", day: "Wednesday", slots: ["9:00 AM", "12:00 PM", "4:00 PM"] },
  { date: "2025-01-16", day: "Thursday", slots: ["10:00 AM", "2:00 PM"] },
  { date: "2025-01-17", day: "Friday", slots: ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM"] },
];

const SIZES = ["Twin", "Twin XL", "Full", "Queen", "King", "California King"];

interface FormData {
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
  cardNumber: string;
  expiry: string;
  cvc: string;
  nameOnCard: string;
}

export default function SchedulePickup() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    email: "",
    phone: "",
    address1: "",
    address2: "",
    city: "",
    state: "",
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
    cardNumber: "",
    expiry: "",
    cvc: "",
    nameOnCard: "",
  });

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

    if (step === 5) {
      if (!formData.cardNumber.trim()) newErrors.cardNumber = "Card number is required";
      if (!formData.expiry.trim()) newErrors.expiry = "Expiry date is required";
      if (!formData.cvc.trim()) newErrors.cvc = "CVC is required";
      if (!formData.nameOnCard.trim()) newErrors.nameOnCard = "Name on card is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep === 5) {
        handlePayment();
      } else {
        setCurrentStep((prev) => prev + 1);
      }
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => prev - 1);
  };

  const handlePayment = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setIsComplete(true);
    }, 2000);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  };

  if (isComplete) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-card/80 backdrop-blur-sm">
          <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/" data-testid="link-home">
              <span className="text-2xl font-bold text-gradient-eco">Kernovate</span>
            </Link>
          </div>
        </header>

        <div className="max-w-2xl mx-auto px-4 py-16">
          <div className="text-center mb-8">
            <div className="w-20 h-20 rounded-full gradient-eco flex items-center justify-center mx-auto mb-6 shadow-lg">
              <CheckCircle className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Pickup Scheduled!</h1>
            <p className="text-muted-foreground">
              A confirmation email has been sent to {formData.email}
            </p>
          </div>

          <div className="bg-card border border-border rounded-2xl p-6 md:p-8 shadow-sm">
            <h2 className="font-semibold text-lg text-foreground mb-4">Booking Details</h2>
            <div className="space-y-4">
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Confirmation #</span>
                <span className="font-medium text-foreground" data-testid="text-confirmation-number">KRN-{Math.random().toString(36).substring(2, 8).toUpperCase()}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Date & Time</span>
                <span className="font-medium text-foreground" data-testid="text-booking-datetime">
                  {formatDate(formData.selectedDate)}, {formData.selectedTime}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Items</span>
                <span className="font-medium text-foreground text-right" data-testid="text-booking-items">
                  {[
                    formData.hasMattress && `${formData.mattressSize} Mattress`,
                    formData.hasBoxSpring && `${formData.boxSpringSize} Box Spring`,
                    formData.hasBedFrame && `${formData.bedFrameSize} Bed Frame`,
                    formData.hasMattressTopper && `${formData.mattressTopperSize} Topper`,
                    formData.hasAdjustableBase && `${formData.adjustableBaseSize} Adjustable Base`,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Address</span>
                <span className="font-medium text-foreground text-right" data-testid="text-booking-address">
                  {formData.address1}
                  {formData.address2 && `, ${formData.address2}`}
                  <br />
                  {formData.city}, {formData.state} {formData.zip}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-muted-foreground">Total Paid</span>
                <span className="font-bold text-lg text-primary" data-testid="text-booking-total">$30.00</span>
              </div>
            </div>
          </div>

          <div className="mt-8 text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              Need to reschedule? Contact us at support@kernovate.com
            </p>
            <Link href="/mattress-recycling">
              <Button variant="outline" data-testid="button-back-to-home">
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/mattress-recycling" data-testid="link-back">
            <Button variant="ghost" size="icon" className="rounded-full">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <Link href="/" data-testid="link-home">
              <span className="text-xl font-bold text-gradient-eco">Kernovate</span>
            </Link>
            <p className="text-sm text-muted-foreground">Schedule Mattress Pickup</p>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8 overflow-x-auto pb-2">
          {STEPS.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    currentStep > step.id
                      ? "gradient-eco text-white"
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
              {index < STEPS.length - 1 && (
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
                    <h2 className="text-2xl font-bold text-foreground mb-2">Contact Information</h2>
                    <p className="text-muted-foreground">We'll use this to confirm your booking</p>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="fullName">Full Name *</Label>
                      <Input
                        id="fullName"
                        placeholder="John Doe"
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
                        placeholder="john@example.com"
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
                        placeholder="(555) 123-4567"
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
                    <h2 className="text-2xl font-bold text-foreground mb-2">Pickup Address</h2>
                    <p className="text-muted-foreground">Where should we pick up your items?</p>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="address1">Street Address *</Label>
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
                          placeholder="Chicago"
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
                        placeholder="60601"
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
                        placeholder="1234"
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
                    <div
                      className={`p-4 rounded-xl border-2 transition-colors ${
                        formData.hasMattress
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-muted-foreground"
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <Checkbox
                          id="mattress"
                          checked={formData.hasMattress}
                          onCheckedChange={(checked) => updateField("hasMattress", !!checked)}
                          data-testid="checkbox-mattress"
                        />
                        <div className="flex-1">
                          <Label htmlFor="mattress" className="text-base font-medium cursor-pointer">
                            Mattress
                          </Label>
                          <p className="text-sm text-muted-foreground mb-3">
                            Any standard mattress size
                          </p>
                          {formData.hasMattress && (
                            <Select
                              value={formData.mattressSize}
                              onValueChange={(value) => updateField("mattressSize", value)}
                            >
                              <SelectTrigger className="w-48" data-testid="select-mattress-size">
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

                    <div
                      className={`p-4 rounded-xl border-2 transition-colors ${
                        formData.hasBoxSpring
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-muted-foreground"
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <Checkbox
                          id="boxspring"
                          checked={formData.hasBoxSpring}
                          onCheckedChange={(checked) => updateField("hasBoxSpring", !!checked)}
                          data-testid="checkbox-boxspring"
                        />
                        <div className="flex-1">
                          <Label htmlFor="boxspring" className="text-base font-medium cursor-pointer">
                            Box Spring
                          </Label>
                          <p className="text-sm text-muted-foreground mb-3">
                            Foundation or box spring
                          </p>
                          {formData.hasBoxSpring && (
                            <Select
                              value={formData.boxSpringSize}
                              onValueChange={(value) => updateField("boxSpringSize", value)}
                            >
                              <SelectTrigger className="w-48" data-testid="select-boxspring-size">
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

                    <div
                      className={`p-4 rounded-xl border-2 transition-colors ${
                        formData.hasBedFrame
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-muted-foreground"
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <Checkbox
                          id="bedframe"
                          checked={formData.hasBedFrame}
                          onCheckedChange={(checked) => updateField("hasBedFrame", !!checked)}
                          data-testid="checkbox-bedframe"
                        />
                        <div className="flex-1">
                          <Label htmlFor="bedframe" className="text-base font-medium cursor-pointer">
                            Bed Frame
                          </Label>
                          <p className="text-sm text-muted-foreground mb-3">
                            Metal or wood bed frame
                          </p>
                          {formData.hasBedFrame && (
                            <Select
                              value={formData.bedFrameSize}
                              onValueChange={(value) => updateField("bedFrameSize", value)}
                            >
                              <SelectTrigger className="w-48" data-testid="select-bedframe-size">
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

                    <div
                      className={`p-4 rounded-xl border-2 transition-colors ${
                        formData.hasMattressTopper
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-muted-foreground"
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <Checkbox
                          id="mattresstopper"
                          checked={formData.hasMattressTopper}
                          onCheckedChange={(checked) => updateField("hasMattressTopper", !!checked)}
                          data-testid="checkbox-mattresstopper"
                        />
                        <div className="flex-1">
                          <Label htmlFor="mattresstopper" className="text-base font-medium cursor-pointer">
                            Mattress Topper
                          </Label>
                          <p className="text-sm text-muted-foreground mb-3">
                            Memory foam or padding topper
                          </p>
                          {formData.hasMattressTopper && (
                            <Select
                              value={formData.mattressTopperSize}
                              onValueChange={(value) => updateField("mattressTopperSize", value)}
                            >
                              <SelectTrigger className="w-48" data-testid="select-mattresstopper-size">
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

                    <div
                      className={`p-4 rounded-xl border-2 transition-colors ${
                        formData.hasAdjustableBase
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-muted-foreground"
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <Checkbox
                          id="adjustablebase"
                          checked={formData.hasAdjustableBase}
                          onCheckedChange={(checked) => updateField("hasAdjustableBase", !!checked)}
                          data-testid="checkbox-adjustablebase"
                        />
                        <div className="flex-1">
                          <Label htmlFor="adjustablebase" className="text-base font-medium cursor-pointer">
                            Adjustable Base
                          </Label>
                          <p className="text-sm text-muted-foreground mb-3">
                            Electric adjustable bed base
                          </p>
                          {formData.hasAdjustableBase && (
                            <Select
                              value={formData.adjustableBaseSize}
                              onValueChange={(value) => updateField("adjustableBaseSize", value)}
                            >
                              <SelectTrigger className="w-48" data-testid="select-adjustablebase-size">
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
                  </div>
                </div>
              )}

              {currentStep === 4 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-foreground mb-2">Select Date & Time</h2>
                    <p className="text-muted-foreground">
                      Choose an available slot (America/Chicago timezone)
                    </p>
                  </div>
                  {errors.schedule && (
                    <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                      <p className="text-sm text-destructive">{errors.schedule}</p>
                    </div>
                  )}
                  <div className="space-y-4">
                    {MOCK_SLOTS.map((daySlot) => (
                      <div key={daySlot.date} className="border border-border rounded-xl p-4">
                        <h3 className="font-medium text-foreground mb-3">
                          {daySlot.day}, {formatDate(daySlot.date)}
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {daySlot.slots.map((time) => {
                            const isSelected =
                              formData.selectedDate === daySlot.date &&
                              formData.selectedTime === time;
                            return (
                              <button
                                key={`${daySlot.date}-${time}`}
                                type="button"
                                onClick={() => {
                                  updateField("selectedDate", daySlot.date);
                                  updateField("selectedTime", time);
                                }}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                                  isSelected
                                    ? "gradient-eco text-white"
                                    : "bg-muted hover:bg-accent text-foreground"
                                }`}
                                data-testid={`button-slot-${daySlot.date}-${time.replace(/\s/g, "-")}`}
                              >
                                {time}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {currentStep === 5 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-foreground mb-2">Payment</h2>
                    <p className="text-muted-foreground">Secure payment processing</p>
                  </div>
                  <div className="flex items-center gap-2 p-3 bg-accent rounded-lg">
                    <Lock className="w-4 h-4 text-primary" />
                    <span className="text-sm text-accent-foreground">
                      Your payment info is encrypted and secure
                    </span>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="nameOnCard">Name on Card *</Label>
                      <Input
                        id="nameOnCard"
                        placeholder="John Doe"
                        value={formData.nameOnCard}
                        onChange={(e) => updateField("nameOnCard", e.target.value)}
                        className={errors.nameOnCard ? "border-destructive" : ""}
                        data-testid="input-name-on-card"
                      />
                      {errors.nameOnCard && (
                        <p className="text-sm text-destructive mt-1">{errors.nameOnCard}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="cardNumber">Card Number *</Label>
                      <Input
                        id="cardNumber"
                        placeholder="4242 4242 4242 4242"
                        value={formData.cardNumber}
                        onChange={(e) => updateField("cardNumber", e.target.value)}
                        className={errors.cardNumber ? "border-destructive" : ""}
                        data-testid="input-card-number"
                      />
                      {errors.cardNumber && (
                        <p className="text-sm text-destructive mt-1">{errors.cardNumber}</p>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="expiry">Expiry Date *</Label>
                        <Input
                          id="expiry"
                          placeholder="MM/YY"
                          value={formData.expiry}
                          onChange={(e) => updateField("expiry", e.target.value)}
                          className={errors.expiry ? "border-destructive" : ""}
                          data-testid="input-expiry"
                        />
                        {errors.expiry && (
                          <p className="text-sm text-destructive mt-1">{errors.expiry}</p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="cvc">CVC *</Label>
                        <Input
                          id="cvc"
                          placeholder="123"
                          value={formData.cvc}
                          onChange={(e) => updateField("cvc", e.target.value)}
                          className={errors.cvc ? "border-destructive" : ""}
                          data-testid="input-cvc"
                        />
                        {errors.cvc && (
                          <p className="text-sm text-destructive mt-1">{errors.cvc}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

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
                  disabled={isProcessing}
                  className="gradient-eco hover:opacity-90"
                  data-testid="button-next"
                >
                  {isProcessing ? (
                    "Processing..."
                  ) : currentStep === 5 ? (
                    <>
                      Pay $30.00
                      <Lock className="w-4 h-4 ml-2" />
                    </>
                  ) : (
                    <>
                      Continue
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-card border border-border rounded-2xl p-6 shadow-sm sticky top-24">
              <h3 className="font-semibold text-foreground mb-4">Order Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Mattress Recycling</span>
                  <span className="text-foreground">$30.00</span>
                </div>
                {formData.hasMattress && (
                  <div className="flex justify-between text-muted-foreground">
                    <span className="pl-3">• {formData.mattressSize} Mattress</span>
                    <span>Included</span>
                  </div>
                )}
                {formData.hasBoxSpring && (
                  <div className="flex justify-between text-muted-foreground">
                    <span className="pl-3">• {formData.boxSpringSize} Box Spring</span>
                    <span>Included</span>
                  </div>
                )}
                {formData.hasBedFrame && (
                  <div className="flex justify-between text-muted-foreground">
                    <span className="pl-3">• {formData.bedFrameSize} Bed Frame</span>
                    <span>Included</span>
                  </div>
                )}
                {formData.hasMattressTopper && (
                  <div className="flex justify-between text-muted-foreground">
                    <span className="pl-3">• {formData.mattressTopperSize} Mattress Topper</span>
                    <span>Included</span>
                  </div>
                )}
                {formData.hasAdjustableBase && (
                  <div className="flex justify-between text-muted-foreground">
                    <span className="pl-3">• {formData.adjustableBaseSize} Adjustable Base</span>
                    <span>Included</span>
                  </div>
                )}
                {formData.selectedDate && formData.selectedTime && (
                  <div className="pt-3 border-t border-border">
                    <p className="text-muted-foreground">Pickup Date</p>
                    <p className="font-medium text-foreground">
                      {formatDate(formData.selectedDate)}
                    </p>
                    <p className="font-medium text-foreground">{formData.selectedTime} CST</p>
                  </div>
                )}
                <div className="pt-3 border-t border-border">
                  <div className="flex justify-between font-semibold text-base">
                    <span>Total</span>
                    <span className="text-primary">$30.00</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-border space-y-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Shield className="w-4 h-4 text-primary" />
                  <span>Secure checkout</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle className="w-4 h-4 text-primary" />
                  <span>Confirmation email sent</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}