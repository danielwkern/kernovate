import { useEffect, useState } from "react";
import { Link, useSearch } from "wouter";
import { CheckCircle, XCircle, Loader2, Calendar, MapPin, Package, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import type { AgencyReferral } from "@shared/schema";

export default function ReferralSuccess() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const referralId = params.get("referral_id");
  const isWaived = params.get("waived") === "true";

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
        if (isWaived) {
          const response = await fetch(`/api/referral/${referralId}`);
          if (!response.ok) throw new Error("Failed to load referral");
          const data = await response.json();
          setIsVerified(true);
          setReferral(data);
        } else {
          const response = await apiRequest("POST", `/api/referral/${referralId}/verify-payment`);
          const data = await response.json();

          if (data.verified && data.referral) {
            setIsVerified(true);
            setReferral(data.referral);
          } else {
            setError(data.message || "Payment verification failed");
          }
        }
      } catch (err) {
        console.error("Error verifying:", err);
        setError("Failed to verify. Please contact support.");
      } finally {
        setIsLoading(false);
      }
    }

    verifyOrLoad();
  }, [referralId, isWaived]);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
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

  const getAddonsList = (ref: AgencyReferral): string[] => {
    const addons: string[] = [];
    if (ref.addonSmallMove) addons.push("Small Move Service");
    if (ref.addonEvictionRescue) addons.push("Eviction Rescue");
    if (ref.addonApplianceHookup) addons.push("Appliance Hookup");
    if (ref.addonBareBoneToolkit) addons.push("Bare Bone Toolkit");
    return addons;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">{isWaived ? "Loading your referral..." : "Verifying your payment..."}</p>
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
              <img src="/logo-side.png" alt="Kernovate" className="h-12 w-auto" />
            </Link>
          </div>
        </header>

        <div className="max-w-2xl mx-auto px-4 py-16">
          <div className="text-center mb-8">
            <div className="w-20 h-20 rounded-full bg-destructive flex items-center justify-center mx-auto mb-6 shadow-lg">
              <XCircle className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Payment Not Verified</h1>
            <p className="text-muted-foreground">
              {error || "We couldn't verify your payment. Please try again or contact support."}
            </p>
          </div>

          <div className="mt-8 text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              If you believe this is an error, please contact us at info@kernovate.org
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
  const addons = getAddonsList(referral);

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
          <p className="text-muted-foreground">
            {isWaived
              ? `Your warehouse pickup has been scheduled. A confirmation will be sent to ${referral.agencyEmail}`
              : `Payment confirmed. A confirmation has been sent to ${referral.agencyEmail}`}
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
                {addons.length > 0 && (
                  <div className="mt-2">
                    <p className="text-sm text-muted-foreground mb-1">Add-ons:</p>
                    <div className="flex flex-wrap gap-2" data-testid="text-booking-addons">
                      {addons.map((addon, idx) => (
                        <span
                          key={idx}
                          className="inline-block px-3 py-1 bg-accent/20 rounded-lg text-sm text-foreground"
                        >
                          {addon}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 py-3">
              <DollarSign className="w-5 h-5 text-primary" />
              <div className="flex-1 flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {isWaived ? "Fee" : "Total Paid"}
                  </p>
                </div>
                <span className="text-2xl font-bold text-primary" data-testid="text-booking-total">
                  {isWaived ? "Waived" : `$${referral.amount}.00`}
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
            <li>Add-ons will be billed separately after completion</li>
          </ul>
        </div>

        <div className="mt-8 text-center space-y-4">
          <p className="text-sm text-muted-foreground">
            Need to reschedule or have questions? Contact us at info@kernovate.org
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
