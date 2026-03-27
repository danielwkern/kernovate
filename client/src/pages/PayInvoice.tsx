import { useState, useEffect } from "react";
import { useParams, Link, useLocation } from "wouter";
import { loadStripe, Stripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { Loader2, CheckCircle, AlertCircle, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LineItem {
  description: string;
  amount: number;
  currency: string;
}

interface InvoiceData {
  invoiceId: string;
  invoiceNumber: string | null;
  dueDate: number | null;
  amount: number;
  currency: string;
  status: string;
  customerEmail: string | null;
  description: string;
  lineItems: LineItem[];
  hostedInvoiceUrl: string | null;
  clientSecret: string | null;
}

function formatDueDate(timestamp: number | null): string | null {
  if (!timestamp) return null;
  return new Date(timestamp * 1000).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function PaymentForm({ invoice, onSuccess }: { invoice: InvoiceData; onSuccess: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements || isProcessing) return;
    setIsProcessing(true);
    setPaymentError(null);

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/invoice/${invoice.invoiceId}`,
        },
        redirect: "if_required",
      });

      if (error) {
        setPaymentError(error.message || "Payment failed. Please try again.");
        setIsProcessing(false);
        return;
      }

      if (paymentIntent && paymentIntent.status === "succeeded") {
        onSuccess();
        return;
      }
    } catch (err) {
      console.error("Payment error:", err);
      setPaymentError("Payment processing failed. Please try again.");
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" data-testid="form-pay-embedded">
      <div className="border border-gray-200 rounded-xl p-4 bg-white">
        <PaymentElement />
      </div>

      {paymentError && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
          <p className="text-sm text-red-700">{paymentError}</p>
        </div>
      )}

      <Button
        type="submit"
        disabled={isProcessing || !stripe || !elements}
        className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3"
        data-testid="button-pay-invoice"
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Processing...
          </>
        ) : (
          `Pay $${(invoice.amount / 100).toFixed(2)}`
        )}
      </Button>
    </form>
  );
}

function PayRedirect() {
  const params = useParams<{ invoiceId: string }>();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (params.invoiceId) {
      navigate(`/invoice/${params.invoiceId}`, { replace: true });
    }
  }, [params.invoiceId, navigate]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <Loader2 className="w-10 h-10 text-green-600 animate-spin" />
    </div>
  );
}

export { PayRedirect };

export default function PayInvoice() {
  const params = useParams<{ invoiceId: string }>();
  const invoiceId = params.invoiceId;
  const [invoice, setInvoice] = useState<InvoiceData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stripePromise, setStripePromise] = useState<Promise<Stripe | null> | null>(null);
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [invoiceRes, keyRes] = await Promise.all([
          fetch(`/api/invoices/${invoiceId}`),
          fetch("/api/stripe/publishable-key"),
        ]);

        if (!invoiceRes.ok) {
          const data = await invoiceRes.json();
          setError(data.message || "Invoice not found");
          setIsLoading(false);
          return;
        }

        const invoiceData: InvoiceData = await invoiceRes.json();
        const { publishableKey } = await keyRes.json();

        setInvoice(invoiceData);
        setStripePromise(loadStripe(publishableKey));

        if (invoiceData.status === "paid") {
          setPaid(true);
        }
      } catch (err) {
        console.error("Failed to load invoice:", err);
        setError("Failed to load invoice. Please try again.");
      } finally {
        setIsLoading(false);
      }
    }

    load();
  }, [invoiceId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-green-600 animate-spin" />
      </div>
    );
  }

  if (paid) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white border-b border-gray-200 px-4 py-4">
          <div className="max-w-lg mx-auto">
            <Link href="/">
              <img src="/logo-side.png" alt="Kernovate" className="h-12 w-auto" />
            </Link>
          </div>
        </header>
        <div className="max-w-lg mx-auto px-4 py-16 text-center" data-testid="status-invoice-paid">
          <div className="w-20 h-20 rounded-full bg-green-600 flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-green-800 mb-2">Payment received. Thank you.</h2>
          <p className="text-gray-600 mt-2">This invoice has been paid.</p>
          <Link href="/" className="mt-8 inline-block">
            <Button variant="outline" className="mt-8" data-testid="button-go-home">Back to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white border-b border-gray-200 px-4 py-4">
          <div className="max-w-lg mx-auto">
            <Link href="/">
              <img src="/logo-side.png" alt="Kernovate" className="h-12 w-auto" />
            </Link>
          </div>
        </header>
        <div className="max-w-lg mx-auto px-4 py-16 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-800 mb-2">Invoice Not Found</h2>
          <p className="text-gray-600">{error || "This invoice could not be found."}</p>
        </div>
      </div>
    );
  }

  const dueDateStr = formatDueDate(invoice.dueDate);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="max-w-lg mx-auto">
          <Link href="/">
            <img src="/logo-side.png" alt="Kernovate" className="h-12 w-auto" />
          </Link>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-10">
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 md:p-8 space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">Invoice Payment</h1>
              <p className="text-sm text-gray-500">Secure payment via Stripe</p>
            </div>
            {invoice.invoiceNumber && (
              <div className="text-right">
                <p className="text-xs text-gray-400 uppercase tracking-wide">Invoice</p>
                <p className="text-sm font-semibold text-gray-700" data-testid="text-invoice-number">{invoice.invoiceNumber}</p>
              </div>
            )}
          </div>

          <div className="bg-green-50 border border-green-200 rounded-xl p-4 space-y-2">
            {invoice.lineItems && invoice.lineItems.length > 0 ? (
              <>
                <div className="space-y-1">
                  {invoice.lineItems.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between" data-testid={`row-line-item-${idx}`}>
                      <span className="text-sm text-gray-600">{item.description}</span>
                      <span className="text-sm font-medium text-gray-800">${(item.amount / 100).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between border-t border-green-200 pt-2 mt-2">
                  <span className="font-semibold text-gray-800">Amount Due</span>
                  <span className="text-2xl font-bold text-green-700" data-testid="text-amount-due">${(invoice.amount / 100).toFixed(2)}</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Line Item</span>
                  <span className="text-sm font-medium text-gray-800">{invoice.description}</span>
                </div>
                <div className="flex items-center justify-between border-t border-green-200 pt-2 mt-2">
                  <span className="font-semibold text-gray-800">Amount Due</span>
                  <span className="text-2xl font-bold text-green-700" data-testid="text-amount-due">${(invoice.amount / 100).toFixed(2)}</span>
                </div>
              </>
            )}
            {dueDateStr && (
              <p className="text-xs text-gray-500 pt-1" data-testid="text-due-date">Due by {dueDateStr}</p>
            )}
          </div>

          {invoice.clientSecret && stripePromise ? (
            <>
              <Elements
                stripe={stripePromise}
                options={{
                  clientSecret: invoice.clientSecret,
                  appearance: {
                    theme: "stripe",
                    variables: {
                      colorPrimary: "#16a34a",
                      borderRadius: "8px",
                    },
                  },
                }}
              >
                <PaymentForm invoice={invoice} onSuccess={() => setPaid(true)} />
              </Elements>

              {invoice.hostedInvoiceUrl && (
                <>
                  <div className="relative flex items-center">
                    <div className="flex-grow border-t border-gray-200" />
                    <span className="flex-shrink mx-4 text-xs text-gray-400 uppercase tracking-wide">or</span>
                    <div className="flex-grow border-t border-gray-200" />
                  </div>
                  <a
                    href={invoice.hostedInvoiceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 text-sm text-gray-500 hover:underline"
                    data-testid="link-pay-on-stripe"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Pay via hosted Stripe invoice
                  </a>
                </>
              )}
            </>
          ) : invoice.hostedInvoiceUrl ? (
            <div className="space-y-2">
              <a
                href={invoice.hostedInvoiceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full"
                data-testid="link-pay-on-stripe"
              >
                <Button className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 flex items-center justify-center gap-2">
                  <ExternalLink className="w-4 h-4" />
                  Pay ${(invoice.amount / 100).toFixed(2)} on Stripe
                </Button>
              </a>
              <p className="text-xs text-center text-gray-400">
                You will be redirected to a secure Stripe payment page.
              </p>
            </div>
          ) : (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                Payment cannot be processed at this time. Please check your email for the invoice link or contact support.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
