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
  Pencil,
  Trash2,
  Paperclip,
  Download,
  RotateCcw,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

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
  billingContactEmail: string | null;
  confirmationSentAt: string | null;
}

interface AgencyGroup {
  agencyName: string;
  referrals: AgencyReferralRow[];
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
  bol: string | null;
  createdAt: string | null;
  billingEmail: string | null;
  serviceDate: string | null;
  contactName: string | null;
  contactTitle: string | null;
  contactPhone: string | null;
  loadId: string | null;
  carrier: string | null;
  origin: string | null;
  plasticBagFeeCents: number | null;
  depositPaidCents: number | null;
}

interface WarehouseSource {
  id: number;
  name: string;
  label: string;
  active: boolean;
  billable: boolean;
  billingRate: number;
}

interface BatchRow {
  id: number;
  intakeNumber: string;
  date: string | null;
  itemCount: number;
  totalWeight: number;
  bolNumber: string | null;
  hasBolFile: boolean;
  ratePerPieceCents: number;
}

function invoiceStatusBadge(status: string) {
  switch (status) {
    case "paid":
      return <Badge className="bg-green-600 text-white text-xs" data-testid="badge-invoice-paid">Paid</Badge>;
    case "pending":
      return <Badge className="bg-yellow-500 text-white text-xs" data-testid="badge-invoice-pending">Pending</Badge>;
    case "open":
      return <Badge className="bg-blue-500 text-white text-xs" data-testid="badge-invoice-open">Open</Badge>;
    case "voided":
      return <Badge className="bg-red-700/70 text-white text-xs" data-testid="badge-invoice-voided">Voided</Badge>;
    case "draft":
      return <Badge className="bg-slate-500 text-white text-xs" data-testid="badge-invoice-draft">Draft</Badge>;
    default:
      return <Badge className="bg-slate-600 text-white text-xs" data-testid="badge-invoice-none">No Invoice</Badge>;
  }
}

function AgencyInvoicingSection() {
  const { toast } = useToast();
  const [sendingId, setSendingId] = useState<number | null>(null);

  const { data: groups = [], isLoading } = useQuery<AgencyGroup[]>({
    queryKey: ["/api/billing/agencies"],
  });

  async function handleSendInvoice(refId: number) {
    setSendingId(refId);
    try {
      const res = await apiRequest("POST", `/api/billing/agencies/${refId}/invoice`);
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to create invoice");
      }
      const data = await res.json();
      queryClient.invalidateQueries({ queryKey: ["/api/billing/agencies"] });
      toast({ title: "Invoice sent", description: "Stripe invoice created and emailed to billing contact." });
      if (data.hostedInvoiceUrl) window.open(data.hostedInvoiceUrl, "_blank");
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setSendingId(null);
    }
  }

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
                    <th className="text-left px-5 py-2.5 text-white/50 font-medium">Email</th>
                    <th className="text-left px-5 py-2.5 text-white/50 font-medium">PDF</th>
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
                      <td className="px-5 py-3">
                        <p className="text-white font-medium">{ref.clientName}</p>
                        {ref.billingContactEmail && (
                          <a href={`mailto:${ref.billingContactEmail}`} className="text-blue-400 hover:underline text-xs" data-testid={`link-billing-email-${ref.id}`}>
                            {ref.billingContactEmail}
                          </a>
                        )}
                      </td>
                      <td className="px-5 py-3 text-white/60 font-mono text-xs">{ref.confirmationNumber}</td>
                      <td className="px-5 py-3 text-white/70">{ref.itemCount}</td>
                      <td className="px-5 py-3 text-white">${(ref.amount || 30).toFixed(2)}</td>
                      <td className="px-5 py-3">{invoiceStatusBadge(ref.invoiceStatus)}</td>
                      <td className="px-5 py-3">
                        <a
                          href={`/api/billing/agencies/${ref.id}/pdf`}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-testid={`link-download-pdf-${ref.id}`}
                        >
                          <Button
                            size="sm"
                            variant="outline"
                            className="bg-slate-700 border-white/10 text-white hover:bg-slate-600 text-xs h-7 px-2 flex items-center gap-1"
                          >
                            <Download className="w-3 h-3" />
                            PDF
                          </Button>
                        </a>
                      </td>
                      <td className="px-5 py-3">
                        {ref.confirmationSentAt ? (
                          <span className="flex items-center gap-1 text-green-400 text-xs" data-testid={`text-email-sent-${ref.id}`} title={new Date(ref.confirmationSentAt).toLocaleString()}>
                            <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                            {new Date(ref.confirmationSentAt).toLocaleDateString()}
                          </span>
                        ) : (
                          <span className="text-white/30 text-xs" data-testid={`text-email-not-sent-${ref.id}`}>Not sent</span>
                        )}
                      </td>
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
                          <Button
                            size="sm"
                            className="bg-[#FF6B35] hover:bg-[#e55a26] text-white text-xs h-7 px-3 flex items-center gap-1"
                            disabled={sendingId === ref.id}
                            onClick={() => handleSendInvoice(ref.id)}
                            data-testid={`button-send-invoice-${ref.id}`}
                          >
                            {sendingId === ref.id
                              ? <><Loader2 className="w-3 h-3 animate-spin" />Sending…</>
                              : <><ExternalLink className="w-3 h-3" />Send Invoice</>
                            }
                          </Button>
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

function EditInvoiceModal({ invoice, open, onClose }: { invoice: VendorInvoice; open: boolean; onClose: () => void }) {
  const { toast } = useToast();

  const breakdown = invoice.pieceCountBreakdown as Record<string, number> | null;
  const originalPieces = breakdown ? Object.values(breakdown).reduce((s, n) => s + n, 0) : 0;
  const ratePerPieceCents = originalPieces > 0 ? invoice.totalAmount / originalPieces : 1500;

  const [pieces, setPieces] = useState(originalPieces.toString());
  const [bol, setBol] = useState(invoice.bol ?? "");
  const [invoiceDate, setInvoiceDate] = useState(invoice.billingPeriodStart ?? "");
  const [serviceDate, setServiceDate] = useState(invoice.serviceDate ?? "");
  const [billingEmail, setBillingEmail] = useState(invoice.billingEmail ?? "");
  const [contactName, setContactName] = useState(invoice.contactName ?? "");
  const [contactTitle, setContactTitle] = useState(invoice.contactTitle ?? "");
  const [contactPhone, setContactPhone] = useState(invoice.contactPhone ?? "");
  const [loadId, setLoadId] = useState(invoice.loadId ?? "");
  const [carrier, setCarrier] = useState(invoice.carrier ?? "");
  const [origin, setOrigin] = useState(invoice.origin ?? "");
  const [plasticBagFee, setPlasticBagFee] = useState(
    invoice.plasticBagFeeCents && invoice.plasticBagFeeCents > 0
      ? (invoice.plasticBagFeeCents / 100).toFixed(2) : ""
  );
  const [depositPaid, setDepositPaid] = useState(
    invoice.depositPaidCents && invoice.depositPaidCents > 0
      ? (invoice.depositPaidCents / 100).toFixed(2) : ""
  );

  const isNonWm = invoice.vendorName !== "wm";
  const parsedPieces = parseInt(pieces);
  const parsedPlasticBag = plasticBagFee.trim() ? Math.round(parseFloat(plasticBagFee) * 100) : 0;
  const parsedDeposit = depositPaid.trim() ? Math.round(parseFloat(depositPaid) * 100) : 0;
  const derivedAmountCents = !isNaN(parsedPieces) && parsedPieces > 0
    ? Math.round(parsedPieces * ratePerPieceCents) + (isNonWm ? parsedPlasticBag - parsedDeposit : 0)
    : null;
  const derivedAmount = derivedAmountCents !== null ? (derivedAmountCents / 100).toFixed(2) : "—";

  const isOpenStatus = invoice.invoiceStatus === "open" || invoice.invoiceStatus === "pending";
  const submitLabel = isOpenStatus ? "Void & Regenerate" : "Save";

  const editMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("PATCH", `/api/admin/invoices/${invoice.id}`, {
        pieces: parsedPieces,
        bol: bol || undefined,
        invoiceDate: invoiceDate || undefined,
        serviceDate: serviceDate || undefined,
        billingEmail: billingEmail || undefined,
        contactName: contactName || undefined,
        contactTitle: contactTitle || undefined,
        contactPhone: contactPhone || undefined,
        loadId: loadId || undefined,
        carrier: carrier || undefined,
        origin: origin || undefined,
        plasticBagFee: isNonWm && plasticBagFee.trim() ? plasticBagFee : undefined,
        depositPaid: isNonWm && depositPaid.trim() ? depositPaid : undefined,
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to update invoice");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/billing/vendors/invoices"] });
      toast({ title: isOpenStatus ? "Invoice voided & regenerated" : "Invoice updated" });
      onClose();
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const inputCls = "bg-slate-800 border-white/10 text-white placeholder:text-white/30";

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="bg-slate-900 border-white/10 text-white max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-white">Edit Invoice #{invoice.id}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-1">

          <p className="text-white/40 text-xs uppercase tracking-wider font-semibold">Invoice Details</p>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-white/70 text-sm">Invoice Date</Label>
              <Input type="date" value={invoiceDate} onChange={e => setInvoiceDate(e.target.value)}
                className={inputCls} data-testid="input-edit-invoice-date" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-white/70 text-sm">Service Date</Label>
              <Input type="date" value={serviceDate} onChange={e => setServiceDate(e.target.value)}
                className={inputCls} data-testid="input-edit-invoice-servicedate" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-white/70 text-sm">BOL #</Label>
              <Input value={bol} onChange={e => setBol(e.target.value)} placeholder="Bill of Lading #"
                className={inputCls} data-testid="input-edit-invoice-bol" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-white/70 text-sm">Load ID</Label>
              <Input value={loadId} onChange={e => setLoadId(e.target.value)} placeholder="Load ID"
                className={inputCls} data-testid="input-edit-invoice-loadid" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-white/70 text-sm">Pieces</Label>
              <Input type="number" min={1} value={pieces} onChange={e => setPieces(e.target.value)}
                className={inputCls} data-testid="input-edit-invoice-pieces" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-white/70 text-sm">Amount (calculated)</Label>
              <div className="h-10 px-3 flex items-center rounded-md bg-slate-700/40 border border-white/5 text-white/60 text-sm"
                data-testid="text-edit-invoice-amount">
                ${derivedAmount}
              </div>
              <p className="text-white/30 text-xs">${(ratePerPieceCents / 100).toFixed(2)}/piece</p>
            </div>
          </div>

          {isNonWm && (
            <>
              <p className="text-white/40 text-xs uppercase tracking-wider font-semibold pt-1">Additional Line Items</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-white/70 text-sm">Plastic Bag Disposal ($)</Label>
                  <Input
                    type="number" min="0" step="0.01" placeholder="e.g. 85.00"
                    value={plasticBagFee} onChange={e => setPlasticBagFee(e.target.value)}
                    className={inputCls} data-testid="input-edit-invoice-plastic-bag-fee"
                  />
                  <p className="text-white/30 text-xs">Leave blank to exclude</p>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-white/70 text-sm">Deposit Already Paid ($)</Label>
                  <Input
                    type="number" min="0" step="0.01" placeholder="e.g. 50.00"
                    value={depositPaid} onChange={e => setDepositPaid(e.target.value)}
                    className={inputCls} data-testid="input-edit-invoice-deposit-paid"
                  />
                  <p className="text-white/30 text-xs">Credit — deducted from total due</p>
                </div>
              </div>
            </>
          )}

          <p className="text-white/40 text-xs uppercase tracking-wider font-semibold pt-1">Bill To Contact</p>

          <div className="space-y-1.5">
            <Label className="text-white/70 text-sm">Billing Email</Label>
            <Input value={billingEmail} onChange={e => setBillingEmail(e.target.value)} placeholder="billing@example.com"
              className={inputCls} data-testid="input-edit-invoice-billingemail" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-white/70 text-sm">Contact Name</Label>
              <Input value={contactName} onChange={e => setContactName(e.target.value)} placeholder="Full name"
                className={inputCls} data-testid="input-edit-invoice-contactname" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-white/70 text-sm">Phone</Label>
              <Input value={contactPhone} onChange={e => setContactPhone(e.target.value)} placeholder="Phone"
                className={inputCls} data-testid="input-edit-invoice-contactphone" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-white/70 text-sm">Title / Department</Label>
            <Input value={contactTitle} onChange={e => setContactTitle(e.target.value)} placeholder="Title or department"
              className={inputCls} data-testid="input-edit-invoice-contacttitle" />
          </div>

          <p className="text-white/40 text-xs uppercase tracking-wider font-semibold pt-1">Load Reference</p>

          <div className="space-y-1.5">
            <Label className="text-white/70 text-sm">Carrier</Label>
            <Input value={carrier} onChange={e => setCarrier(e.target.value)} placeholder="Carrier name"
              className={inputCls} data-testid="input-edit-invoice-carrier" />
          </div>

          <div className="space-y-1.5">
            <Label className="text-white/70 text-sm">Origin Address</Label>
            <Input value={origin} onChange={e => setOrigin(e.target.value)} placeholder="Street, City, State ZIP"
              className={inputCls} data-testid="input-edit-invoice-origin" />
          </div>

          {isOpenStatus && (
            <p className="text-amber-400 text-xs bg-amber-900/30 border border-amber-400/20 rounded px-3 py-2">
              This invoice is open. Saving will void it in Stripe and create a new one.
            </p>
          )}
        </div>
        <DialogFooter className="gap-2">
          <Button
            variant="ghost"
            className="text-white/60"
            onClick={onClose}
            data-testid="button-edit-invoice-cancel"
          >
            Cancel
          </Button>
          <Button
            onClick={() => editMutation.mutate()}
            disabled={editMutation.isPending || !parsedPieces || parsedPieces < 1}
            className="bg-[#FF6B35] hover:bg-[#e55a26] text-white"
            data-testid="button-edit-invoice-submit"
          >
            {editMutation.isPending
              ? <><Loader2 className="w-4 h-4 mr-1 animate-spin" />{submitLabel}…</>
              : submitLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DeleteInvoiceDialog({ invoice, open, onClose }: { invoice: VendorInvoice; open: boolean; onClose: () => void }) {
  const { toast } = useToast();
  const isDraft = invoice.invoiceStatus === "draft";
  const actionVerb = isDraft ? "Delete" : "Void & Retain";

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("DELETE", `/api/admin/invoices/${invoice.id}`);
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to delete invoice");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/billing/vendors/invoices"] });
      toast({ title: isDraft ? "Invoice deleted" : "Invoice voided and retained for audit" });
      onClose();
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o && !deleteMutation.isPending) onClose(); }}>
      <DialogContent className="bg-slate-900 border-white/10 text-white max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-white">{actionVerb} Invoice #{invoice.id}?</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-1">
          <div className="bg-slate-800 rounded-lg px-3 py-2.5 space-y-1">
            <p className="text-white font-medium">${(invoice.totalAmount / 100).toFixed(2)}</p>
            {invoice.bol && <p className="text-xs text-white/40">BOL: {invoice.bol}</p>}
            <p className="text-xs text-white/40 capitalize">Status: {invoice.invoiceStatus}</p>
          </div>
          {isDraft
            ? <p className="text-xs text-red-400/80">This will permanently delete the invoice from Stripe and the database. This cannot be undone.</p>
            : <p className="text-xs text-amber-400/80">This will void the invoice in Stripe. The record will be retained for audit purposes.</p>
          }
        </div>
        <DialogFooter className="gap-2 sm:gap-2">
          <Button
            variant="ghost"
            className="bg-slate-800 border border-white/10 text-white/70 hover:bg-slate-700"
            onClick={onClose}
            disabled={deleteMutation.isPending}
            data-testid="button-delete-invoice-cancel"
          >
            Cancel
          </Button>
          <Button
            onClick={() => deleteMutation.mutate()}
            disabled={deleteMutation.isPending}
            className={isDraft ? "bg-red-600 hover:bg-red-700 text-white" : "bg-amber-600 hover:bg-amber-700 text-white"}
            data-testid="button-delete-invoice-confirm"
          >
            {deleteMutation.isPending
              ? <><Loader2 className="w-4 h-4 mr-1 animate-spin" />{actionVerb}…</>
              : actionVerb}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function InvoiceActionButtons({ inv }: { inv: VendorInvoice }) {
  const { toast } = useToast();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const isPaid = inv.invoiceStatus === "paid";
  const isVoided = inv.invoiceStatus === "voided";
  const editDisabled = isPaid || isVoided;
  const deleteDisabled = isPaid || isVoided;

  const editTooltip = isPaid
    ? "Paid invoices cannot be edited — use Reset to Pending first"
    : isVoided
    ? "Voided invoices cannot be edited"
    : undefined;
  const deleteTooltip = isPaid
    ? "Paid invoices cannot be deleted"
    : isVoided
    ? "Voided invoices are retained for audit"
    : undefined;

  const resetMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/admin/invoices/${inv.id}/reset-pending`, {});
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to reset invoice");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/billing/vendors/invoices"] });
      toast({ title: "Invoice reset to pending" });
      setResetConfirmOpen(false);
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const handleDownloadPdf = async () => {
    const res = await fetch(`/api/billing/vendors/invoices/${inv.id}/pdf`, { credentials: "include" });
    if (!res.ok) { alert("Failed to download PDF"); return; }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const disposition = res.headers.get("Content-Disposition") ?? "";
    const match = disposition.match(/filename="([^"]+)"/);
    a.href = url;
    a.download = match ? match[1] : `kernovate-invoice-${inv.id}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex items-center gap-0.5">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleDownloadPdf}
              className="h-7 w-7 p-0 text-blue-400/60 hover:text-blue-400"
              data-testid={`button-download-pdf-${inv.id}`}
            >
              <Download className="w-3.5 h-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top" className="text-xs">Download PDF</TooltipContent>
        </Tooltip>

        {isPaid && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setResetConfirmOpen(true)}
                className="h-7 w-7 p-0 text-amber-400/70 hover:text-amber-400"
                data-testid={`button-reset-pending-${inv.id}`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top" className="text-xs max-w-[200px]">
              Reset to Pending — unlinks Stripe, allows re-edit
            </TooltipContent>
          </Tooltip>
        )}

        <Tooltip>
          <TooltipTrigger asChild>
            <span tabIndex={-1} aria-disabled={editDisabled}>
              <Button
                size="sm"
                variant="ghost"
                disabled={editDisabled}
                onClick={() => setEditOpen(true)}
                className="h-7 w-7 p-0 text-white/40 hover:text-white disabled:opacity-30"
                data-testid={`button-edit-invoice-${inv.id}`}
              >
                <Pencil className="w-3.5 h-3.5" />
              </Button>
            </span>
          </TooltipTrigger>
          {editTooltip && (
            <TooltipContent side="top" className="text-xs max-w-[200px]">{editTooltip}</TooltipContent>
          )}
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <span tabIndex={-1} aria-disabled={deleteDisabled}>
              <Button
                size="sm"
                variant="ghost"
                disabled={deleteDisabled}
                onClick={() => setDeleteOpen(true)}
                className="h-7 w-7 p-0 text-red-400/50 hover:text-red-400 disabled:opacity-30"
                data-testid={`button-delete-invoice-${inv.id}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </span>
          </TooltipTrigger>
          {deleteTooltip && (
            <TooltipContent side="top" className="text-xs max-w-[200px]">{deleteTooltip}</TooltipContent>
          )}
        </Tooltip>
      </TooltipProvider>

      {editOpen && (
        <EditInvoiceModal invoice={inv} open={editOpen} onClose={() => setEditOpen(false)} />
      )}
      {deleteOpen && (
        <DeleteInvoiceDialog invoice={inv} open={deleteOpen} onClose={() => setDeleteOpen(false)} />
      )}

      <Dialog open={resetConfirmOpen} onOpenChange={(o) => { if (!o) setResetConfirmOpen(false); }}>
        <DialogContent className="bg-slate-900 border-white/10 text-white max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-white">Reset Invoice to Pending?</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <p className="text-white/70 text-sm">
              This will unlink the Stripe invoice and set the status back to <span className="text-amber-400 font-medium">pending</span> so you can re-edit and regenerate it.
            </p>
            <p className="text-white/40 text-xs bg-amber-900/20 border border-amber-400/20 rounded px-3 py-2">
              Note: If the customer was charged in Stripe, you must handle any refund separately in the Stripe dashboard before reissuing.
            </p>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="ghost"
              className="text-white/60"
              onClick={() => setResetConfirmOpen(false)}
              data-testid={`button-reset-cancel-${inv.id}`}
            >
              Cancel
            </Button>
            <Button
              onClick={() => resetMutation.mutate()}
              disabled={resetMutation.isPending}
              className="bg-amber-600 hover:bg-amber-700 text-white"
              data-testid={`button-reset-confirm-${inv.id}`}
            >
              {resetMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <RotateCcw className="w-4 h-4 mr-2" />}
              Reset to Pending
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function VendorSourceSection({ source }: { source: WarehouseSource }) {
  const { toast } = useToast();
  const [billingEmail, setBillingEmail] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [serviceDate, setServiceDate] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactTitle, setContactTitle] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [loadId, setLoadId] = useState("");
  const [carrier, setCarrier] = useState("");
  const [origin, setOrigin] = useState("");
  const [plasticBagFee, setPlasticBagFee] = useState("");
  const [depositPaid, setDepositPaid] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  const { data: batches = [], isLoading: batchesLoading } = useQuery<BatchRow[]>({
    queryKey: ["/api/billing/vendors/batches", source.name],
    queryFn: async () => {
      const res = await fetch(`/api/billing/vendors/batches?source=${source.name}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch batches");
      return res.json();
    },
    staleTime: 0,
    refetchOnMount: true,
  });

  const { data: vendorInvoices = [] } = useQuery<VendorInvoice[]>({
    queryKey: ["/api/billing/vendors/invoices"],
  });

  const sourceInvoices = vendorInvoices.filter(inv => inv.vendorName === source.name);

  const ratePerPieceCents = batches[0]?.ratePerPieceCents ?? source.billingRate * 100;
  const rateDisplay = `$${(ratePerPieceCents / 100).toFixed(2)}`;

  const selectedBatches = batches.filter(b => selectedIds.has(b.id));
  const selectedPieces = selectedBatches.reduce((s, b) => s + b.itemCount, 0);
  const balanceDueCents = selectedPieces * ratePerPieceCents;

  const allChecked = batches.length > 0 && batches.every(b => selectedIds.has(b.id));
  const someChecked = batches.some(b => selectedIds.has(b.id));

  const toggleAll = () => {
    if (allChecked) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(batches.map(b => b.id)));
    }
  };

  const toggleOne = (id: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const generateInvoiceMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/billing/vendors/${source.name}/invoice`, {
        billingEmail,
        invoiceDate: invoiceDate || undefined,
        serviceDate: serviceDate || undefined,
        contactName: contactName || undefined,
        contactTitle: contactTitle || undefined,
        contactPhone: contactPhone || undefined,
        loadId: loadId || undefined,
        carrier: carrier || undefined,
        origin: origin || undefined,
        plasticBagFee: plasticBagFee.trim() || undefined,
        depositPaid: depositPaid.trim() || undefined,
        batchIds: Array.from(selectedIds),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to generate invoice");
      }
      // All vendor sources return a PDF
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const disposition = res.headers.get("Content-Disposition") ?? "";
      const match = disposition.match(/filename="([^"]+)"/);
      a.href = url;
      a.download = match ? match[1] : `kernovate-invoice-${new Date().getFullYear()}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return null;
    },
    onSuccess: () => {
      if (source.name === "wm") {
        toast({ title: "Invoice PDF downloaded", description: "Review and send the PDF to WM manually." });
      } else {
        toast({ title: "Invoice PDF downloaded", description: `${source.label} invoice created. PDF downloaded for your records.` });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/billing/vendors/invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/billing/vendors/batches", source.name] });
      setBillingEmail("");
      setInvoiceDate("");
      setServiceDate("");
      setContactName("");
      setContactTitle("");
      setContactPhone("");
      setLoadId("");
      setCarrier("");
      setOrigin("");
      setPlasticBagFee("");
      setDepositPaid("");
      setSelectedIds(new Set());
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!billingEmail.trim()) {
      toast({ title: "Email required", description: `Please enter a billing email for ${source.label}.`, variant: "destructive" });
      return;
    }
    if (selectedIds.size === 0) {
      toast({ title: "No batches selected", description: "Select at least one batch to include on this invoice.", variant: "destructive" });
      return;
    }
    generateInvoiceMutation.mutate();
  };

  return (
    <div className="space-y-6">
      {/* Batch Selection Panel */}
      <div className="bg-slate-800 border border-white/10 rounded-xl overflow-hidden">
        <div className="bg-slate-700/50 px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-[#FF6B35]" />
            <span className="font-semibold text-white">{source.label}</span>
            <span className="text-white/40 text-sm">— Select batches to invoice</span>
          </div>
          {batches.length > 0 && (
            <span className="text-white/40 text-xs">{batches.length} uninvoiced batch{batches.length !== 1 ? "es" : ""}</span>
          )}
        </div>

        {batchesLoading ? (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="w-6 h-6 text-white animate-spin" />
          </div>
        ) : batches.length === 0 ? (
          <div className="p-6 text-center text-white/40 text-sm">
            No uninvoiced batches for {source.label}.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-white/5">
                  <tr>
                    <th className="px-4 py-2.5 w-10">
                      <input
                        type="checkbox"
                        checked={allChecked}
                        ref={el => { if (el) el.indeterminate = !allChecked && someChecked; }}
                        onChange={toggleAll}
                        className="w-4 h-4 accent-[#FF6B35] cursor-pointer"
                        data-testid={`checkbox-select-all-${source.name}`}
                      />
                    </th>
                    <th className="text-left px-4 py-2.5 text-white/50 font-medium">Batch ID</th>
                    <th className="text-left px-4 py-2.5 text-white/50 font-medium">Date</th>
                    <th className="text-left px-4 py-2.5 text-white/50 font-medium">Items</th>
                    <th className="text-left px-4 py-2.5 text-white/50 font-medium">Weight</th>
                    <th className="text-left px-4 py-2.5 text-white/50 font-medium hidden sm:table-cell">BOL #</th>
                    <th className="text-left px-4 py-2.5 text-white/50 font-medium">BOL File</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {batches.map(batch => (
                    <tr
                      key={batch.id}
                      className={`transition-colors cursor-pointer ${selectedIds.has(batch.id) ? "bg-[#FF6B35]/10" : "hover:bg-slate-700/30"}`}
                      onClick={() => toggleOne(batch.id)}
                      data-testid={`row-batch-${batch.id}`}
                    >
                      <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selectedIds.has(batch.id)}
                          onChange={() => toggleOne(batch.id)}
                          className="w-4 h-4 accent-[#FF6B35] cursor-pointer"
                          data-testid={`checkbox-batch-${batch.id}`}
                        />
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-white/80">{batch.intakeNumber}</td>
                      <td className="px-4 py-3 text-white/60 text-xs">
                        {batch.date
                          ? new Date(batch.date).toLocaleDateString("en-US", { timeZone: "America/Chicago", month: "short", day: "numeric", year: "numeric" })
                          : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-white font-semibold">{batch.itemCount}</span>
                        <span className="text-white/40 text-xs ml-1">pcs</span>
                      </td>
                      <td className="px-4 py-3 text-white/60 text-xs">{batch.totalWeight > 0 ? `${batch.totalWeight.toLocaleString()} lbs` : "—"}</td>
                      <td className="px-4 py-3 text-white/50 text-xs hidden sm:table-cell">{batch.bolNumber || "—"}</td>
                      <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                        {batch.hasBolFile ? (
                          <a
                            href={`/api/warehouse-intake/${batch.id}/bol`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 font-medium"
                            data-testid={`link-billing-bol-${batch.id}`}
                          >
                            <Paperclip className="w-3 h-3" />
                            View
                          </a>
                        ) : (
                          <span className="text-white/25 text-xs">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Selection summary bar */}
            <div className="px-5 py-3 border-t border-white/5 flex items-center justify-between gap-4 bg-slate-700/20 flex-wrap">
              <div className="flex items-center gap-3 flex-wrap">
                {selectedIds.size === 0 ? (
                  <span className="text-white/40 text-sm">No batches selected</span>
                ) : (
                  <span className="text-white/70 text-sm">
                    <span className="text-white font-semibold">{selectedIds.size}</span> batch{selectedIds.size !== 1 ? "es" : ""} ·{" "}
                    <span className="text-white font-semibold">{selectedPieces}</span> pieces
                  </span>
                )}
                {selectedIds.size > 0 && batches.some(b => selectedIds.has(b.id) && b.hasBolFile) && (
                  <a
                    href={`/api/billing/vendors/batches/bols?batchIds=${Array.from(selectedIds).join(",")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs bg-blue-600/20 border border-blue-500/30 text-blue-300 hover:bg-blue-600/30 px-2.5 py-1 rounded-md transition-colors font-medium"
                    data-testid={`button-download-bols-${source.name}`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download BOLs
                  </a>
                )}
              </div>
              <div className="text-right">
                <p className="text-white/50 text-xs">Balance Due</p>
                <p className="text-xl font-bold text-green-400" data-testid={`text-${source.name}-balance-due`}>
                  ${(balanceDueCents / 100).toFixed(2)}
                </p>
                <p className="text-white/30 text-xs">at {rateDisplay}/piece</p>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Generate Invoice Form */}
      <div className="bg-slate-800 border border-white/10 rounded-xl p-5">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#FF6B35]" />
          Generate {source.label} Invoice
        </h3>
        <form onSubmit={handleGenerate} className="space-y-5" data-testid={`form-generate-${source.name}-invoice`}>

          {/* Billing basics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-white/70 text-sm">Billing Email *</Label>
              <Input
                type="email"
                value={billingEmail}
                onChange={e => setBillingEmail(e.target.value)}
                placeholder="billing@vendor.com"
                className="bg-slate-700 border-white/10 text-white placeholder:text-white/30"
                data-testid={`input-${source.name}-billing-email`}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-white/70 text-sm">Invoice Date</Label>
              <Input
                type="date"
                value={invoiceDate}
                onChange={e => setInvoiceDate(e.target.value)}
                className="bg-slate-700 border-white/10 text-white"
                data-testid={`input-${source.name}-invoice-date`}
              />
            </div>
          </div>

          {/* WM-specific fields */}
          {source.name === "wm" && (
            <div className="space-y-4 border-t border-white/5 pt-4">
              <p className="text-white/50 text-xs uppercase tracking-wider">Bill To</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-white/70 text-sm">Service Date</Label>
                  <Input
                    type="date"
                    value={serviceDate}
                    onChange={e => setServiceDate(e.target.value)}
                    className="bg-slate-700 border-white/10 text-white"
                    data-testid="input-wm-service-date"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-white/70 text-sm">Contact Name</Label>
                  <Input
                    value={contactName}
                    onChange={e => setContactName(e.target.value)}
                    placeholder="Ashley Clarac"
                    className="bg-slate-700 border-white/10 text-white placeholder:text-white/30"
                    data-testid="input-wm-contact-name"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-white/70 text-sm">Contact Title</Label>
                  <Input
                    value={contactTitle}
                    onChange={e => setContactTitle(e.target.value)}
                    placeholder="WMRA Logistics Rep — Recycling Services"
                    className="bg-slate-700 border-white/10 text-white placeholder:text-white/30"
                    data-testid="input-wm-contact-title"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-white/70 text-sm">Contact Phone</Label>
                  <Input
                    value={contactPhone}
                    onChange={e => setContactPhone(e.target.value)}
                    placeholder="414-326-1081"
                    className="bg-slate-700 border-white/10 text-white placeholder:text-white/30"
                    data-testid="input-wm-contact-phone"
                  />
                </div>
              </div>

              <p className="text-white/50 text-xs uppercase tracking-wider pt-1">Load Reference</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-white/70 text-sm">Load ID</Label>
                  <Input
                    value={loadId}
                    onChange={e => setLoadId(e.target.value)}
                    placeholder="5231462"
                    className="bg-slate-700 border-white/10 text-white placeholder:text-white/30"
                    data-testid="input-wm-load-id"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-white/70 text-sm">Carrier</Label>
                  <Input
                    value={carrier}
                    onChange={e => setCarrier(e.target.value)}
                    placeholder="Schneider"
                    className="bg-slate-700 border-white/10 text-white placeholder:text-white/30"
                    data-testid="input-wm-carrier"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label className="text-white/70 text-sm">Origin (name + address)</Label>
                  <textarea
                    value={origin}
                    onChange={e => setOrigin(e.target.value)}
                    placeholder={"Amazon Center HOM1\n5606 Lindbergh Drive, Omaha, NE"}
                    rows={2}
                    className="w-full rounded-md bg-slate-700 border border-white/10 text-white text-sm px-3 py-2 placeholder:text-white/30 resize-none focus:outline-none focus:ring-1 focus:ring-[#FF6B35]"
                    data-testid="input-wm-origin"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Plastic bag disposal + deposit credit — non-WM sources only */}
          {source.name !== "wm" && (
            <div className="space-y-4 border-t border-white/5 pt-4">
              <p className="text-white/50 text-xs uppercase tracking-wider">Additional Line Items</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-white/70 text-sm">Plastic Bag Disposal ($)</Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="e.g. 85.00"
                    value={plasticBagFee}
                    onChange={e => setPlasticBagFee(e.target.value)}
                    className="bg-slate-700 border-white/10 text-white placeholder:text-white/30"
                    data-testid={`input-${source.name}-plastic-bag-fee`}
                  />
                  <p className="text-white/30 text-xs">Flat rate — leave blank to exclude</p>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-white/70 text-sm">Deposit Paid ($)</Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="e.g. 50.00"
                    value={depositPaid}
                    onChange={e => setDepositPaid(e.target.value)}
                    className="bg-slate-700 border-white/10 text-white placeholder:text-white/30"
                    data-testid={`input-${source.name}-deposit-paid`}
                  />
                  <p className="text-white/30 text-xs">Credit — deducted from total due</p>
                </div>
              </div>
            </div>
          )}

          {selectedIds.size > 0 && (
            <div className="bg-slate-700/30 border border-white/5 rounded-lg px-4 py-3 text-sm space-y-1">
              <p className="text-white/50 mb-1">Invoice will cover:</p>
              <p className="text-white">
                {selectedIds.size} batch{selectedIds.size !== 1 ? "es" : ""} · {selectedPieces} pieces ·{" "}
                <span className="text-white/60">${(balanceDueCents / 100).toFixed(2)} at piece rate</span>
              </p>
              {source.name !== "wm" && plasticBagFee.trim() && parseFloat(plasticBagFee) > 0 && (
                <p className="text-amber-300 text-xs">+ ${parseFloat(plasticBagFee).toFixed(2)} plastic bag disposal</p>
              )}
              {source.name !== "wm" && depositPaid.trim() && parseFloat(depositPaid) > 0 && (
                <p className="text-blue-300 text-xs">− ${parseFloat(depositPaid).toFixed(2)} deposit credit</p>
              )}
              <p className="text-green-400 font-semibold text-base pt-0.5">
                Total: ${(
                  (balanceDueCents +
                    (source.name !== "wm" && plasticBagFee.trim() ? Math.round(parseFloat(plasticBagFee) * 100) : 0) -
                    (source.name !== "wm" && depositPaid.trim() ? Math.round(parseFloat(depositPaid) * 100) : 0)) / 100
                ).toFixed(2)}
              </p>
            </div>
          )}

          <Button
            type="submit"
            disabled={generateInvoiceMutation.isPending || selectedIds.size === 0}
            className="bg-[#FF6B35] hover:bg-[#e55a26] text-white font-semibold"
            data-testid={`button-generate-${source.name}-invoice`}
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

      {/* Past Vendor Invoices for this source */}
      {sourceInvoices.length > 0 && (
        <div className="bg-slate-800 border border-white/10 rounded-xl overflow-hidden">
          <div className="bg-slate-700/50 px-5 py-3 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-[#FF6B35]" />
            <span className="font-semibold text-white">Generated Invoices — {source.label}</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-white/5">
                <tr>
                  <th className="text-left px-5 py-2.5 text-white/50 font-medium">Date</th>
                  <th className="text-left px-5 py-2.5 text-white/50 font-medium">BOL #</th>
                  <th className="text-left px-5 py-2.5 text-white/50 font-medium">Batches</th>
                  <th className="text-left px-5 py-2.5 text-white/50 font-medium">Amount</th>
                  <th className="text-left px-5 py-2.5 text-white/50 font-medium">Status</th>
                  <th className="text-left px-5 py-2.5 text-white/50 font-medium">Pay Link</th>
                  <th className="text-left px-5 py-2.5 text-white/50 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {sourceInvoices.map((inv) => (
                  <tr
                    key={inv.id}
                    className="hover:bg-slate-700/30 transition-colors"
                    data-testid={`row-vendor-invoice-${inv.id}`}
                  >
                    <td className="px-5 py-3 text-white/60 text-xs">{inv.billingPeriodStart || "—"}</td>
                    <td className="px-5 py-3 text-white/60 text-xs">{inv.bol || "—"}</td>
                    <td className="px-5 py-3 text-white/70 text-xs">
                      {(inv as any).batchIds?.length > 0
                        ? `${(inv as any).batchIds.length} batch${(inv as any).batchIds.length !== 1 ? "es" : ""}`
                        : "—"}
                    </td>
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
                    <td className="px-5 py-3">
                      <InvoiceActionButtons inv={inv} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function VendorInvoicingSection() {
  const { data: sources = [], isLoading } = useQuery<WarehouseSource[]>({
    queryKey: ["/api/admin/warehouse/sources"],
  });

  const billableSources = sources.filter(s => s.billable);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-8 h-8 text-white animate-spin" />
      </div>
    );
  }

  if (billableSources.length === 0) {
    return (
      <div className="bg-slate-800 border border-white/10 rounded-xl p-8 text-center">
        <p className="text-white/50" data-testid="text-no-billable-sources">No billable sources configured. Add a billable source in the Warehouse tab to enable vendor invoicing.</p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {billableSources.map(source => (
        <div key={source.id}>
          <VendorSourceSection source={source} />
        </div>
      ))}

      {/* All Generated Vendor Invoices */}
      <AllVendorInvoicesTable />
    </div>
  );
}

function AllVendorInvoicesTable() {
  const { data: vendorInvoices = [], isLoading } = useQuery<VendorInvoice[]>({
    queryKey: ["/api/billing/vendors/invoices"],
  });

  return (
    <div className="bg-slate-800 border border-white/10 rounded-xl overflow-hidden">
      <div className="bg-slate-700/50 px-5 py-3 flex items-center gap-2">
        <DollarSign className="w-4 h-4 text-[#FF6B35]" />
        <span className="font-semibold text-white">All Generated Vendor Invoices</span>
      </div>
      {isLoading ? (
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
                <th className="text-left px-5 py-2.5 text-white/50 font-medium">Date</th>
                <th className="text-left px-5 py-2.5 text-white/50 font-medium">BOL #</th>
                <th className="text-left px-5 py-2.5 text-white/50 font-medium">Pieces</th>
                <th className="text-left px-5 py-2.5 text-white/50 font-medium">Amount</th>
                <th className="text-left px-5 py-2.5 text-white/50 font-medium">Status</th>
                <th className="text-left px-5 py-2.5 text-white/50 font-medium">Pay Link</th>
                <th className="text-left px-5 py-2.5 text-white/50 font-medium">Actions</th>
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
                    <td className="px-5 py-3 text-white/60 text-xs">{inv.billingPeriodStart || "All time"}</td>
                    <td className="px-5 py-3 text-white/60 text-xs">{inv.bol || "—"}</td>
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
                    <td className="px-5 py-3">
                      <InvoiceActionButtons inv={inv} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

type BillingTab = "agencies" | "vendors";

interface BillingManagerProps {
  embedded?: boolean;
}

export default function BillingManager({ embedded = false }: BillingManagerProps) {
  const [activeTab, setActiveTab] = useState<BillingTab>("agencies");
  const { isLoading: authLoading, isAuthenticated: isAuthed } = useAuth();

  if (!embedded) {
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
  }

  const tabNav = (
    <nav className={`${embedded ? "bg-slate-800/50 border-b border-white/5" : "bg-[#1B2A4A] border-b border-white/10"} px-2 shrink-0`} data-testid="nav-billing-tabs">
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
  );

  const content = (
    <div className="space-y-4">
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
          <p className="text-white/50 text-sm mb-4">Aggregate warehouse drop-offs and generate invoices by billable source.</p>
          <VendorInvoicingSection />
        </div>
      )}
    </div>
  );

  if (embedded) {
    return (
      <div className="flex flex-col min-h-0">
        {tabNav}
        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="max-w-6xl mx-auto">
            {content}
          </div>
        </div>
      </div>
    );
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

      {tabNav}

      {/* Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-900">
        <div className="max-w-6xl mx-auto">
          {content}
        </div>
      </main>
    </div>
  );
}
