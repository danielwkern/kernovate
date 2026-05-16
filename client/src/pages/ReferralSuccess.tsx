import { useEffect, useState } from "react";
import { Link, useSearch } from "wouter";
import { CheckCircle, XCircle, Loader2, Calendar, MapPin, Package, DollarSign, Users, AlertTriangle, FileText, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import type { AgencyReferral } from "@shared/schema";

export default function ReferralSuccess() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const referralId = params.get("referral_id");
  const portalToken = params.get("portal_token");

  const [isLoading, setIsLoading] = useState(true);
  const [isVerified, setIsVerified] = useState(false);
  const [referral, setReferral] = useState<AgencyReferral | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function verifyOrLoad() {
      if (!referralId) {
        setError("No referral ID provided");
        setIsLoading(false);
        return;
      }

      try {
        const response = await apiRequest("POST", `/api/referral/${referralId}/verify-payment`);
        const data = await response.json();

        if (data.verified && data.referral) {
          setIsVerified(true);
          setReferral(data.referral);
        } else {
          setError(data.message || "Submission verification failed");
        }
      } catch (err) {
        console.error("Error verifying:", err);
        setError("Failed to verify. Please contact support.");
      } finally {
        setIsLoading(false);
      }
    }

    verifyOrLoad();
  }, [referralId]);

  useEffect(() => {
    if (isVerified && referral && referral.fundingSource !== "hardship_waiver") {
      if (typeof window !== "undefined" && (window as any).gtag) {
        (window as any).gtag("event", "conversion", {
          send_to: "AW-17839671023/EhkrCJbgtaEcEO-Nz7pC",
          value: referral.amount,
          currency: "USD",
          transaction_id: referral.id,
        });
      }
    }
  }, [isVerified, referral]);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + "T12:00:00");
    return date.toLocaleDateString("en-US", { timeZone: "America/Chicago", weekday: "long", month: "long", day: "numeric", year: "numeric" });
  };

  const getItemsList = (ref: AgencyReferral): string[] => {
    const items: string[] = [];
    if (ref.mattressTwin && ref.mattressTwin > 0) items.push(`${ref.mattressTwin}x Twin Mattress`);
    if (ref.mattressFull && ref.mattressFull > 0) items.push(`${ref.mattressFull}x Full Mattress`);
    if (ref.mattressQueen && ref.mattressQueen > 0) items.push(`${ref.mattressQueen}x Queen Mattress`);
    if (ref.mattressKing && ref.mattressKing > 0) items.push(`${ref.mattressKing}x King Mattress`);
    if (ref.boxspringTwin && ref.boxspringTwin > 0) items.push(`${ref.boxspringTwin}x Twin Boxspring`);
    if (ref.boxspringFull && ref.boxspringFull > 0) items.push(`${ref.boxspringFull}x Full Boxspring`);
    if (ref.boxspringQueen && ref.boxspringQueen > 0) items.push(`${ref.boxspringQueen}x Queen Boxspring`);
    if (ref.boxspringKing && ref.boxspringKing > 0) items.push(`${ref.boxspringKing}x King Boxspring`);
    return items;
  };

  const getFundingMessage = (ref: AgencyReferral): string => {
    switch (ref.fundingSource) {
      case "agency_invoice":
        return `Your agency will be invoiced for the $${ref.amount}.00 delivery fee`;
      case "hardship_waiver":
        return "Waiver request submitted for review";
      case "credit_card":
      default:
        return `Payment confirmed. A confirmation has been sent to ${ref.agencyEmail}`;
    }
  };

  const getFundingLabel = (source: string): string => {
    switch (source) {
      case "agency_invoice":
        return "Agency Invoice";
      case "hardship_waiver":
        return "Hardship Waiver";
      case "credit_card":
      default:
        return "Credit/Debit Card";
    }
  };

  const getPaymentDisplay = (ref: AgencyReferral): { label: string; value: string } => {
    switch (ref.fundingSource) {
      case "agency_invoice":
        return { label: "Invoice Amount", value: `$${ref.amount}.00` };
      case "hardship_waiver":
        return { label: "Fee", value: "Waived" };
      case "credit_card":
      default:
        return { label: "Total Paid", value: `$${ref.amount}.00` };
    }
  };

  const getHouseholdTypeLabel = (type: string): string => {
    const labels: Record<string, string> = {
      "family_with_children": "Family with Children",
      "single_adult": "Single Adult",
      "youth_under_24": "Youth (under 24)",
      "veteran_household": "Veteran Household",
      "dv_survivor": "DV Survivor",
      "senior_62_plus": "Senior (62+)",
      "other": "Other",
    };
    return labels[type] || type;
  };

  const getUrgencyLabel = (level: string): string => {
    const labels: Record<string, string> = {
      high: "High",
      medium: "Medium",
      low: "Low",
    };
    return labels[level] || level;
  };

  const getReasonLabel = (reason: string): string => {
    const labels: Record<string, string> = {
      reunification: "Reunification",
      shelter_exit: "Shelter Exit",
      medical_discharge: "Medical Discharge",
      disaster_recovery: "Disaster Recovery",
      other: "Other",
    };
    return labels[reason] || reason;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Confirming your referral...</p>
        </div>
      </div>
    );
  }

  if (error || !isVerified || !referral) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-card/80 backdrop-blur-sm">
          <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/" data-testid="link-home">
              <img src="/logo-side.png" alt="Kernovate" className="h-14 w-auto" />
            </Link>
          </div>
        </header>

        <div className="max-w-2xl mx-auto px-4 py-16">
          <div className="text-center mb-8">
            <div className="w-20 h-20 rounded-full bg-destructive flex items-center justify-center mx-auto mb-6 shadow-lg">
              <XCircle className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Submission Not Confirmed</h1>
            <p className="text-muted-foreground">
              {error || "We couldn't confirm your referral. Please try again or contact support."}
            </p>
          </div>

          <div className="mt-8 text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              If you believe this is an error, please contact us at info@kernovate.com
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/referral-portal">
                <Button data-testid="button-try-again">Try Again</Button>
              </Link>
              <Link href="/">
                <Button variant="outline" data-testid="button-go-home">Go Home</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const items = getItemsList(referral);
  const paymentDisplay = getPaymentDisplay(referral);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" data-testid="link-home">
            <img src="/logo-side.png" alt="Kernovate" className="h-12 w-auto" />
          </Link>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center mx-auto mb-6 shadow-lg">
            <CheckCircle className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Referral Submitted!</h1>
          <p className="text-muted-foreground" data-testid="text-funding-message">
            {getFundingMessage(referral)}
          </p>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 md:p-8 shadow-sm">
          <h2 className="font-semibold text-lg text-foreground mb-6">Referral Details</h2>
          <div className="space-y-4">
            <div className="flex justify-between py-3 border-b border-border">
              <span className="text-muted-foreground">Confirmation #</span>
              <span className="font-mono font-medium text-foreground" data-testid="text-confirmation-number">
                {referral.confirmationNumber}
              </span>
            </div>

            <div className="flex justify-between py-3 border-b border-border">
              <span className="text-muted-foreground">Agency</span>
              <span className="font-medium text-foreground" data-testid="text-agency-name">
                {referral.agencyName}
              </span>
            </div>

            <div className="flex justify-between py-3 border-b border-border">
              <span className="text-muted-foreground">Client</span>
              <span className="font-medium text-foreground" data-testid="text-client-name">
                {referral.clientName}
              </span>
            </div>

            {referral.householdType && (
              <div className="flex items-center gap-3 py-3 border-b border-border">
                <Users className="w-5 h-5 text-muted-foreground" />
                <div className="flex-1 flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">Household Type</p>
                  <span className="font-medium text-foreground" data-testid="text-household-type">
                    {getHouseholdTypeLabel(referral.householdType)}
                  </span>
                </div>
              </div>
            )}

            {referral.urgencyLevel && (
              <div className="flex items-center gap-3 py-3 border-b border-border">
                <AlertTriangle className="w-5 h-5 text-muted-foreground" />
                <div className="flex-1 flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">Urgency Level</p>
                  <Badge
                    variant={referral.urgencyLevel === "High" ? "destructive" : referral.urgencyLevel === "Medium" ? "secondary" : "outline"}
                    data-testid="badge-urgency-level"
                  >
                    {getUrgencyLabel(referral.urgencyLevel)}
                  </Badge>
                </div>
              </div>
            )}

            {referral.reasonForReferral && (
              <div className="flex items-center gap-3 py-3 border-b border-border">
                <FileText className="w-5 h-5 text-muted-foreground" />
                <div className="flex-1 flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">Reason for Referral</p>
                  <span className="font-medium text-foreground" data-testid="text-reason-for-referral">
                    {getReasonLabel(referral.reasonForReferral)}
                  </span>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3 py-3 border-b border-border">
              <Calendar className="w-5 h-5 text-muted-foreground mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">Date & Time</p>
                <p className="font-medium text-foreground" data-testid="text-booking-datetime">
                  {formatDate(referral.scheduledDate)}, {referral.scheduledTime}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 py-3 border-b border-border">
              <MapPin className="w-5 h-5 text-muted-foreground mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">
                  {referral.fulfillmentType === "warehouse_pickup" ? "Pickup Location" : "Delivery Address"}
                </p>
                <p className="font-medium text-foreground" data-testid="text-booking-address">
                  {referral.address1}
                  {referral.address2 && `, ${referral.address2}`}
                  <br />
                  {referral.city}, {referral.state} {referral.zip}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 py-3 border-b border-border">
              <Package className="w-5 h-5 text-muted-foreground mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">Items</p>
                <div className="flex flex-wrap gap-2 mt-1" data-testid="text-booking-items">
                  {items.map((item, idx) => (
                    <span
                      key={idx}
                      className="inline-block px-3 py-1 bg-muted rounded-lg text-sm text-foreground"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {referral.deliveryChallenges && referral.deliveryChallenges.length > 0 && (
              <div className="flex items-start gap-3 py-3 border-b border-border">
                <Truck className="w-5 h-5 text-muted-foreground mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Delivery Challenges</p>
                  <div className="flex flex-wrap gap-2 mt-1" data-testid="text-delivery-challenges">
                    {referral.deliveryChallenges.map((challenge, idx) => (
                      <Badge key={idx} variant="outline" className="no-default-active-elevate">
                        {challenge}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 py-3 border-b border-border">
              <DollarSign className="w-5 h-5 text-muted-foreground" />
              <div className="flex-1 flex items-center justify-between">
                <p className="text-sm text-muted-foreground">Funding Source</p>
                <span className="font-medium text-foreground" data-testid="text-funding-source">
                  {getFundingLabel(referral.fundingSource)}
                </span>
              </div>
            </div>

            {referral.fundingSource === "hardship_waiver" && referral.waiverReason && (
              <div className="flex items-start gap-3 py-3 border-b border-border">
                <FileText className="w-5 h-5 text-muted-foreground mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Waiver Reason</p>
                  <p className="font-medium text-foreground" data-testid="text-waiver-reason">
                    {referral.waiverReason}
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 py-3">
              <DollarSign className="w-5 h-5 text-primary" />
              <div className="flex-1 flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {paymentDisplay.label}
                  </p>
                </div>
                <span className="text-2xl font-bold text-primary" data-testid="text-booking-total">
                  {paymentDisplay.value}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 p-4 bg-accent/10 border border-accent/20 rounded-xl">
          <h3 className="font-medium text-foreground mb-2">What's Next?</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>You'll receive a confirmation email shortly</li>
            {referral.fulfillmentType === "warehouse_pickup" ? (
              <li>Please pick up the items from our warehouse on the scheduled date</li>
            ) : (
              <li>Our team will deliver the items on the scheduled date</li>
            )}
            {referral.fundingSource === "agency_invoice" && (
              <li>An invoice will be sent to your agency for the delivery fee</li>
            )}
            {referral.fundingSource === "hardship_waiver" && (
              <li>Your waiver request will be reviewed by our team</li>
            )}
            <li>Add-ons will be billed separately after completion</li>
          </ul>
        </div>

        {referral.fundingSource === "agency_invoice" && portalToken && (
          <div className="mt-6 text-center">
            <button
              onClick={async () => {
                try {
                  const portalRes = await fetch(
                    `/api/billing-portal?referralId=${referral.id}&token=${encodeURIComponent(portalToken)}`
                  );
                  const portalData = await portalRes.json();
                  if (portalData.url) {
                    window.location.href = portalData.url;
                  } else {
                    alert("Could not open billing portal. Please contact support.");
                  }
                } catch (err) {
                  console.error("Error opening billing portal:", err);
                  alert("Could not open billing portal. Please try again.");
                }
              }}
              className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
              data-testid="link-view-invoice-history"
            >
              View invoice history →
            </button>
          </div>
        )}

        <div className="mt-8 text-center space-y-4">
          <p className="text-sm text-muted-foreground">
            Need to reschedule or have questions? Contact us at info@kernovate.com
          </p>
          <Link href="/">
            <Button variant="outline" data-testid="button-back-to-home">
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}