import { useState } from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  Loader2,
  Receipt,
  Building2,
  Truck,
  ExternalLink,
  FileText,
  CheckCircle,
  DollarSign,
} from "lucide-react";

interface AgencyReferralRow {
  id: number;
  confirmationNumber: string;
  clientName: string;
  itemCount: number;
  amount: number;
  invoiceStatus: string;
  stripeInvoiceId: string | null;
  hostedInvoiceUrl: string | null;
  createdAt: string | null;
}

interface AgencyGroup {
  agencyName: string;
  referrals: AgencyReferralRow[];
}

interface WMSummary {
  breakdown: { twin: number; full: number; queen: number; king: number };
  totalPieces: number;
  totalAmount: number;
  intakeCount: number;
}

interface VendorInvoice {
  id: number;
  vendorName: string;
  stripeInvoiceId: string | null;
  invoiceStatus: string;
  totalAmount: number;
  pieceCountBreakdown: { twin: number; full: number; queen: number; king: number } | null;
  billingPeriodStart: string | null;
  billingPeriodEnd: string | null;
  hostedInvoiceUrl: string | null;
  createdAt: string | null;
}

function invoiceStatusBadge(status: string) {
  switch (status) {
    case "paid":
      return <Badge className="bg-green-600 text-white text-xs" data-testid="badge-invoice-paid">Paid</Badge>;
    case "pending":
      return <Badge className="bg-yellow-500 text-white text-xs" data-testid="badge-invoice-pending">Pending</Badge>;
    case "open":
      return <Badge className="bg-blue-500 text-white text-xs" data-testid="badge-invoice-open">Open</Badge>;
    default:
      return <Badge className="bg-slate-600 text-white text-xs" data-testid="badge-invoice-none">No Invoice</Badge>;
  }
}

function AgencyInvoicingSection() {
  const { data: groups = [], isLoading } = useQuery<AgencyGroup[]>({
    queryKey: ["/api/billing/agencies"],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16" data-testid="loading-agencies">
        <Loader2 className="w-8 h-8 text-white animate-spin" />
      </div>
    );
  }

  if (groups.length === 0) {
    return (
      <div className="bg-slate-800 border border-white/10 rounded-xl p-8 text-center">
        <p className="text-white/50" data-testid="text-no-agency-invoices">No agency invoices found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {groups.map((group) => {
        const totalOwed = group.referrals
          .filter(r => r.invoiceStatus !== "paid")
          .reduce((s, r) => s + (r.amount || 30), 0);
        const totalPaid = group.referrals
          .filter(r => r.invoiceStatus === "paid")
          .reduce((s, r) => s + (r.amount || 30), 0);

        return (
          <div
            key={group.agencyName}
            className="bg-slate-800 border border-white/10 rounded-xl overflow-hidden"
            data-testid={`group-agency-${group.agencyName.replace(/\s+/g, "-").toLowerCase()}`}
          >
            <div className="bg-slate-700/50 px-5 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#FF6B35]" />
                <span className="font-semibold text-white" data-testid="text-agency-name">{group.agencyName}</span>
                <span className="text-white/40 text-sm">({group.referrals.length} referral{group.referrals.length !== 1 ? "s" : ""})</span>
              </div>
              <div className="flex items-center gap-4 text-sm">
                {totalOwed > 0 && (
                  <span className="text-yellow-400 font-medium">
                    ${totalOwed.toFixed(2)} unpaid
                  </span>
                )}
                {totalPaid > 0 && (
                  <span className="text-green-400 font-medium">
                    ${totalPaid.toFixed(2)} paid
                  </span>
                )}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-white/5">
                  <tr>
                    <th className="text-left px-5 py-2.5 text-white/50 font-medium">Client</th>
                    <th className="text-left px-5 py-2.5 text-white/50 font-medium">Confirmation #</th>
                    <th className="text-left px-5 py-2.5 text-white/50 font-medium">Items</th>
                    <th className="text-left px-5 py-2.5 text-white/50 font-medium">Amount</th>
                    <th className="text-left px-5 py-2.5 text-white/50 font-medium">Status</th>
                    <th className="text-left px-5 py-2.5 text-white/50 font-medium">Pay Link</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {group.referrals.map((ref) => (
                    <tr
                      key={ref.id}
                      className="hover:bg-slate-700/30 transition-colors"
                      data-testid={`row-agency-referral-${ref.id}`}
                    >
                      <td className="px-5 py-3 text-white font-medium">{ref.clientName}</td>
                      <td className="px-5 py-3 text-white/60 font-mono text-xs">{ref.confirmationNumber}</td>
                      <td className="px-5 py-3 text-white/70">{ref.itemCount}</td>
                      <td className="px-5 py-3 text-white">${(ref.amount || 30).toFixed(2)}</td>
                      <td className="px-5 py-3">{invoiceStatusBadge(ref.invoiceStatus)}</td>
                      <td className="px-5 py-3">
                        {ref.invoiceStatus !== "paid" && ref.hostedInvoiceUrl ? (
                          <a
                            href={ref.hostedInvoiceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-testid={`link-pay-invoice-${ref.id}`}
                          >
                            <Button
                              size="sm"
                              className="bg-green-600 hover:bg-green-700 text-white text-xs h-7 px-3 flex items-center gap-1"
                            >
                              <ExternalLink className="w-3 h-3" />
                              Pay Invoice
                            </Button>
                          </a>
                        ) : ref.invoiceStatus !== "paid" && ref.stripeInvoiceId ? (
                          <a
                            href={`/invoice/${ref.stripeInvoiceId}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-testid={`link-pay-invoice-${ref.id}`}
                          >
                            <Button
                              size="sm"
                              className="bg-green-600 hover:bg-green-700 text-white text-xs h-7 px-3 flex items-center gap-1"
                            >
                              <ExternalLink className="w-3 h-3" />
                              Pay Invoice
                            </Button>
                          </a>
                        ) : ref.invoiceStatus === "paid" ? (
                          <span className="flex items-center gap-1 text-green-400 text-xs">
                            <CheckCircle className="w-3.5 h-3.5" />
                            Paid
                          </span>
                        ) : (
                          <span className="text-white/30 text-xs">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function WMVendorSection() {
  const { toast } = useToast();
  const [billingEmail, setBillingEmail] = useState("");
  const [billingPeriodStart, setBillingPeriodStart] = useState("");
  const [billingPeriodEnd, setBillingPeriodEnd] = useState("");

  const { data: wmData, isLoading: wmLoading } = useQuery<WMSummary>({
    queryKey: ["/api/billing/vendors/wm"],
  });

  const { data: vendorInvoices = [], isLoading: invoicesLoading } = useQuery<VendorInvoice[]>({
    queryKey: ["/api/billing/vendors/invoices"],
  });

  const generateInvoiceMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/billing/vendors/wm/invoice", {
        billingEmail,
        billingPeriodStart: billingPeriodStart || undefined,
        billingPeriodEnd: billingPeriodEnd || undefined,
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to generate invoice");
      }
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Invoice generated", description: "WM vendor invoice has been created and sent." });
      queryClient.invalidateQueries({ queryKey: ["/api/billing/vendors/invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/billing/vendors/wm"] });
      setBillingEmail("");
      setBillingPeriodStart("");
      setBillingPeriodEnd("");
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!billingEmail.trim()) {
      toast({ title: "Email required", description: "Please enter a billing email for WM.", variant: "destructive" });
      return;
    }
    generateInvoiceMutation.mutate();
  };

  return (
    <div className="space-y-6">
      {/* WM Aggregation Panel */}
      <div className="bg-slate-800 border border-white/10 rounded-xl overflow-hidden">
        <div className="bg-slate-700/50 px-5 py-3 flex items-center gap-2">
          <Truck className="w-4 h-4 text-[#FF6B35]" />
          <span className="font-semibold text-white">Waste Management (WM)</span>
          <span className="text-white/40 text-sm">— Drop-off aggregation</span>
        </div>
        {wmLoading ? (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="w-6 h-6 text-white animate-spin" />
          </div>
        ) : wmData ? (
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {(["twin", "full", "queen", "king"] as const).map((size) => (
                <div key={size} className="bg-slate-700/40 rounded-lg p-3 text-center">
                  <p className="text-white/50 text-xs uppercase tracking-wide mb-1">{size}</p>
                  <p className="text-2xl font-bold text-white" data-testid={`text-wm-${size}`}>{wmData.breakdown[size]}</p>
                  <p className="text-white/40 text-xs">pieces</p>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between bg-slate-700/30 rounded-lg px-4 py-3">
              <div className="space-y-0.5">
                <p className="text-white/60 text-sm">Total Pieces</p>
                <p className="text-xl font-bold text-white" data-testid="text-wm-total-pieces">{wmData.totalPieces}</p>
              </div>
              <div className="text-right space-y-0.5">
                <p className="text-white/60 text-sm">Balance Due</p>
                <p className="text-2xl font-bold text-green-400" data-testid="text-wm-total-amount">
                  ${(wmData.totalAmount / 100).toFixed(2)}
                </p>
                <p className="text-white/40 text-xs">at $15/piece</p>
              </div>
            </div>
            <p className="text-white/40 text-xs">{wmData.intakeCount} drop-off log{wmData.intakeCount !== 1 ? "s" : ""} from WM</p>
          </div>
        ) : (
          <div className="p-5 text-white/50 text-sm">No WM data available.</div>
        )}
      </div>

      {/* Generate Invoice Form */}
      <div className="bg-slate-800 border border-white/10 rounded-xl p-5">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#FF6B35]" />
          Generate WM Invoice
        </h3>
        <form onSubmit={handleGenerate} className="space-y-4" data-testid="form-generate-wm-invoice">
          <div className="space-y-1.5">
            <Label className="text-white/70 text-sm">Billing Email *</Label>
            <Input
              type="email"
              value={billingEmail}
              onChange={e => setBillingEmail(e.target.value)}
              placeholder="billing@wastemanagement.com"
              className="bg-slate-700 border-white/10 text-white placeholder:text-white/30"
              data-testid="input-wm-billing-email"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-white/70 text-sm">Period Start (optional)</Label>
              <Input
                type="date"
                value={billingPeriodStart}
                onChange={e => setBillingPeriodStart(e.target.value)}
                className="bg-slate-700 border-white/10 text-white"
                data-testid="input-wm-period-start"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-white/70 text-sm">Period End (optional)</Label>
              <Input
                type="date"
                value={billingPeriodEnd}
                onChange={e => setBillingPeriodEnd(e.target.value)}
                className="bg-slate-700 border-white/10 text-white"
                data-testid="input-wm-period-end"
              />
            </div>
          </div>
          <Button
            type="submit"
            disabled={generateInvoiceMutation.isPending || !wmData || wmData.totalPieces === 0}
            className="bg-[#FF6B35] hover:bg-[#e55a26] text-white font-semibold"
            data-testid="button-generate-wm-invoice"
          >
            {generateInvoiceMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating…
              </>
            ) : (
              <>
                <Receipt className="w-4 h-4 mr-2" />
                Generate & Send Invoice
              </>
            )}
          </Button>
        </form>
      </div>

      {/* Past Vendor Invoices */}
      <div className="bg-slate-800 border border-white/10 rounded-xl overflow-hidden">
        <div className="bg-slate-700/50 px-5 py-3 flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-[#FF6B35]" />
          <span className="font-semibold text-white">Generated Vendor Invoices</span>
        </div>
        {invoicesLoading ? (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="w-6 h-6 text-white animate-spin" />
          </div>
        ) : vendorInvoices.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-white/40 text-sm" data-testid="text-no-vendor-invoices">No vendor invoices generated yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-white/5">
                <tr>
                  <th className="text-left px-5 py-2.5 text-white/50 font-medium">Vendor</th>
                  <th className="text-left px-5 py-2.5 text-white/50 font-medium">Period</th>
                  <th className="text-left px-5 py-2.5 text-white/50 font-medium">Pieces</th>
                  <th className="text-left px-5 py-2.5 text-white/50 font-medium">Amount</th>
                  <th className="text-left px-5 py-2.5 text-white/50 font-medium">Status</th>
                  <th className="text-left px-5 py-2.5 text-white/50 font-medium">Pay Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {vendorInvoices.map((inv) => {
                  const pieces = inv.pieceCountBreakdown
                    ? inv.pieceCountBreakdown.twin + inv.pieceCountBreakdown.full + inv.pieceCountBreakdown.queen + inv.pieceCountBreakdown.king
                    : "—";
                  return (
                    <tr
                      key={inv.id}
                      className="hover:bg-slate-700/30 transition-colors"
                      data-testid={`row-vendor-invoice-${inv.id}`}
                    >
                      <td className="px-5 py-3 text-white font-medium uppercase">{inv.vendorName}</td>
                      <td className="px-5 py-3 text-white/60 text-xs">
                        {inv.billingPeriodStart && inv.billingPeriodEnd
                          ? `${inv.billingPeriodStart} – ${inv.billingPeriodEnd}`
                          : inv.billingPeriodStart || inv.billingPeriodEnd || "All time"}
                      </td>
                      <td className="px-5 py-3 text-white/70">{pieces}</td>
                      <td className="px-5 py-3 text-white font-medium">${(inv.totalAmount / 100).toFixed(2)}</td>
                      <td className="px-5 py-3">{invoiceStatusBadge(inv.invoiceStatus)}</td>
                      <td className="px-5 py-3">
                        {inv.hostedInvoiceUrl ? (
                          <a
                            href={inv.hostedInvoiceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-testid={`link-vendor-invoice-${inv.id}`}
                          >
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-white/20 text-white/70 hover:text-white text-xs h-7 px-3 flex items-center gap-1"
                            >
                              <ExternalLink className="w-3 h-3" />
                              Open
                            </Button>
                          </a>
                        ) : (
                          <span className="text-white/30 text-xs">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

type BillingTab = "agencies" | "vendors";

export default function BillingManager() {
  const [activeTab, setActiveTab] = useState<BillingTab>("agencies");
  const { isLoading: authLoading, isAuthenticated: isAuthed } = useAuth();
  const { toast } = useToast();

  if (authLoading) {
    return (
      <div className="fixed inset-0 z-[100] bg-slate-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-white animate-spin" />
      </div>
    );
  }

  if (!isAuthed) {
    if (typeof window !== "undefined") {
      window.location.href = "/api/login";
    }
    return null;
  }

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="bg-[#1B2A4A] border-b border-white/10 px-4 py-3 flex items-center justify-between gap-3 flex-wrap shrink-0">
        <div className="flex items-center gap-3">
          <Link href="/admin" data-testid="link-back-to-admin">
            <Button variant="ghost" size="icon" className="text-white/70">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-2" data-testid="text-billing-manager-title">
              <Receipt className="w-5 h-5 text-[#FF6B35]" />
              Billing Manager
            </h1>
            <p className="text-xs text-white/50">Agency & B2B vendor billing</p>
          </div>
        </div>
        <Link href="/admin" data-testid="link-command-center">
          <Button variant="ghost" size="sm" className="text-white/60 hover:text-white text-xs">
            Command Center
          </Button>
        </Link>
      </header>

      {/* Tab nav */}
      <nav className="bg-[#1B2A4A] border-b border-white/10 px-2 shrink-0" data-testid="nav-billing-tabs">
        <div className="flex gap-1">
          <button
            onClick={() => setActiveTab("agencies")}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors rounded-t-md ${
              activeTab === "agencies"
                ? "bg-slate-900 text-[#FF6B35] border-b-2 border-[#FF6B35]"
                : "text-white/60 hover:text-white/90"
            }`}
            data-testid="tab-agencies"
          >
            <Building2 className="w-4 h-4" />
            <span>Agency Invoicing</span>
          </button>
          <button
            onClick={() => setActiveTab("vendors")}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors rounded-t-md ${
              activeTab === "vendors"
                ? "bg-slate-900 text-[#FF6B35] border-b-2 border-[#FF6B35]"
                : "text-white/60 hover:text-white/90"
            }`}
            data-testid="tab-vendors"
          >
            <Truck className="w-4 h-4" />
            <span>B2B Vendor Invoicing</span>
          </button>
        </div>
      </nav>

      {/* Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-900">
        <div className="max-w-6xl mx-auto">
          {activeTab === "agencies" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Building2 className="w-5 h-5 text-[#FF6B35]" />
                <h2 className="text-xl font-bold text-white">Agency Invoicing</h2>
              </div>
              <p className="text-white/50 text-sm mb-4">All agency referrals with invoice funding, grouped by agency.</p>
              <AgencyInvoicingSection />
            </div>
          )}
          {activeTab === "vendors" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Truck className="w-5 h-5 text-[#FF6B35]" />
                <h2 className="text-xl font-bold text-white">B2B Vendor Invoicing</h2>
              </div>
              <p className="text-white/50 text-sm mb-4">Aggregate WM warehouse drop-offs and generate invoices at $15/piece.</p>
              <WMVendorSection />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
