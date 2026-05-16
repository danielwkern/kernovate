import { useEffect, useState } from "react";
import { Link, useSearch } from "wouter";
import { CheckCircle, XCircle, Loader2, Calendar, MapPin, Package, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import type { PickupRequest } from "@shared/schema";

export default function Success() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const pickupId = params.get("pickup_id");

  const [isLoading, setIsLoading] = useState(true);
  const [isVerified, setIsVerified] = useState(false);
  const [pickupRequest, setPickupRequest] = useState<PickupRequest | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isDropoff = pickupRequest?.serviceType === "dropoff";

  useEffect(() => {
    async function verifyPayment() {
      if (!pickupId) {
        setError("No pickup ID provided");
        setIsLoading(false);
        return;
      }

      try {
        const response = await apiRequest("POST", `/api/pickup/${pickupId}/verify-payment`);
        const data = await response.json();

        if (data.verified && data.pickupRequest) {
          setIsVerified(true);
          setPickupRequest(data.pickupRequest);
        } else {
          setError(data.message || "Booking verification failed");
        }
      } catch (err) {
        console.error("Error verifying:", err);
        setError("Failed to confirm booking. Please contact support.");
      } finally {
        setIsLoading(false);
      }
    }

    verifyPayment();
  }, [pickupId]);

  useEffect(() => {
    if (isVerified && pickupRequest && pickupRequest.serviceType !== "dropoff") {
      if (typeof window !== "undefined" && (window as any).gtag) {
        (window as any).gtag("event", "conversion", {
          send_to: "AW-17839671023/yTa6CLXpo6EcEO-Nz7pC",
          value: pickupRequest.amount,
          currency: "USD",
          transaction_id: pickupRequest.confirmationNumber || pickupId,
        });
      }
    }
  }, [isVerified, pickupRequest, pickupId]);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + "T12:00:00");
    return date.toLocaleDateString("en-US", { timeZone: "America/Chicago", weekday: "long", month: "long", day: "numeric", year: "numeric" });
  };

  const getItemsList = (request: PickupRequest): string[] => {
    const items: string[] = [];
    if (request.hasMattress) items.push(`${request.mattressSize || ''} Mattress`.trim());
    if (request.hasBoxSpring) items.push(`${request.boxSpringSize || ''} Box Spring`.trim());
    if (request.hasBedFrame) items.push(`${request.bedFrameSize || ''} Bed Frame`.trim());
    if (request.hasMattressTopper) items.push(`${request.mattressTopperSize || ''} Mattress Topper`.trim());
    if (request.hasAdjustableBase) items.push(`${request.adjustableBaseSize || ''} Adjustable Base`.trim());
    return items;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Confirming your booking...</p>
        </div>
      </div>
    );
  }

  if (error || !isVerified || !pickupRequest) {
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
            <h1 className="text-3xl font-bold text-foreground mb-2">Booking Not Confirmed</h1>
            <p className="text-muted-foreground">
              {error || "We couldn't confirm your booking. Please try again or contact support."}
            </p>
          </div>

          <div className="mt-8 text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              If you believe this is an error, please contact us at info@kernovate.com
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/schedule-pickup">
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

  const isDropoffConfirmed = pickupRequest.serviceType === "dropoff";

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
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-success-heading">
            {isDropoffConfirmed ? "Drop-off Scheduled!" : "Pickup Scheduled!"}
          </h1>
          <p className="text-muted-foreground">
            {isDropoffConfirmed
              ? `Drop-off confirmed — no payment required. A confirmation email has been sent to ${pickupRequest.email}.`
              : `Payment confirmed. A confirmation email has been sent to ${pickupRequest.email}.`}
          </p>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 md:p-8 shadow-sm">
          <h2 className="font-semibold text-lg text-foreground mb-6">Booking Details</h2>
          <div className="space-y-4">
            <div className="flex justify-between py-3 border-b border-border">
              <span className="text-muted-foreground">Confirmation #</span>
              <span className="font-mono font-medium text-foreground" data-testid="text-confirmation-number">
                {pickupRequest.confirmationNumber}
              </span>
            </div>

            <div className="flex items-start gap-3 py-3 border-b border-border">
              <Calendar className="w-5 h-5 text-muted-foreground mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">{isDropoffConfirmed ? "Drop-off Date & Time" : "Date & Time"}</p>
                <p className="font-medium text-foreground" data-testid="text-booking-datetime">
                  {formatDate(pickupRequest.scheduledDate)}, {pickupRequest.scheduledTime}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 py-3 border-b border-border">
              <MapPin className="w-5 h-5 text-muted-foreground mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">{isDropoffConfirmed ? "Drop-off Location" : "Pickup Address"}</p>
                <p className="font-medium text-foreground" data-testid="text-booking-address">
                  {pickupRequest.address1}
                  {pickupRequest.address2 && `, ${pickupRequest.address2}`}
                  <br />
                  {pickupRequest.city}, {pickupRequest.state} {pickupRequest.zip}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 py-3 border-b border-border">
              <Package className="w-5 h-5 text-muted-foreground mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">Items</p>
                <div className="flex flex-wrap gap-2 mt-1" data-testid="text-booking-items">
                  {getItemsList(pickupRequest).map((item, idx) => (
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

            <div className="flex items-center gap-3 py-3">
              <DollarSign className="w-5 h-5 text-primary" />
              <div className="flex-1 flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{isDropoffConfirmed ? "Fee" : "Total Paid"}</p>
                </div>
                <span className="text-2xl font-bold text-primary" data-testid="text-booking-total">
                  {isDropoffConfirmed ? "Free" : `$${pickupRequest.amount}.00`}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 p-4 bg-accent/10 border border-accent/20 rounded-xl">
          <h3 className="font-medium text-foreground mb-2">What's Next?</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• You'll receive a confirmation email shortly</li>
            {isDropoffConfirmed ? (
              <>
                <li>• Bring your items to our warehouse at the scheduled time</li>
                <li>• We'll handle recycling your materials responsibly — at no charge</li>
              </>
            ) : (
              <>
                <li>• Place your items outside by your scheduled pickup time</li>
                <li>• Our team will collect and recycle them responsibly</li>
              </>
            )}
          </ul>
        </div>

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
