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
  Users,
  PlusCircle,
  X,
  Briefcase,
  ChevronDown,
  ChevronUp,
  MapPin,
  Award,
  Mail,
  Phone,
  Weight,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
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

interface ClientDirEntry {
  id: number; name: string; type: string;
  contactName: string | null; contactEmail: string | null; contactPhone: string | null;
  address: string | null; city: string | null; state: string | null;
  notes: string | null; createdAt: string | null;
}

interface JobRow {
  id: number; clientDirectoryId: number; jobName: string; jobDate: string;
  status: string; createdAt: string | null;
}

interface JobBatchRow {
  id: number; jobId: number; twinCount: number; fullCount: number;
  queenCount: number; kingCount: number; totalWeight: number | null;
  bolNumber: string | null; warehouseIntakeId: number | null; createdAt: string | null;
}

interface JobInvoiceRow {
  id: number; jobId: number; vendorInvoiceId: number; type: string; createdAt: string | null;
}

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

interface Client {
  id: number;
  businessName: string;
  contactName: string | null;
  contactPhone: string | null;
  billingEmail: string;
  billingAddress: string | null;
  notes: string | null;
  createdAt: string | null;
}

interface CustomLineItem {
  key: string;
  description: string;
  quantity: string;
  unitPriceDollars: string;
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

function ClientsSection() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Client | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Client | null>(null);
  const [form, setForm] = useState({ businessName: "", contactName: "", contactPhone: "", billingEmail: "", billingAddress: "", notes: "" });

  const { data: clients = [], isLoading } = useQuery<Client[]>({ queryKey: ["/api/clients"] });

  const resetForm = () => setForm({ businessName: "", contactName: "", contactPhone: "", billingEmail: "", billingAddress: "", notes: "" });

  function openAdd() { resetForm(); setEditTarget(null); setDialogOpen(true); }
  function openEdit(c: Client) {
    setForm({ businessName: c.businessName, contactName: c.contactName || "", contactPhone: c.contactPhone || "", billingEmail: c.billingEmail, billingAddress: c.billingAddress || "", notes: c.notes || "" });
    setEditTarget(c);
    setDialogOpen(true);
  }

  const saveMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest(editTarget ? "PATCH" : "POST", editTarget ? `/api/clients/${editTarget.id}` : "/api/clients", form);
      if (!res.ok) { const e = await res.json(); throw new Error(e.message || "Save failed"); }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients"] });
      toast({ title: editTarget ? "Client updated" : "Client added" });
      setDialogOpen(false);
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/clients/${id}`);
      if (!res.ok) { const e = await res.json(); throw new Error(e.message || "Delete failed"); }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients"] });
      toast({ title: "Client removed" });
      setDeleteTarget(null);
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-white/50 text-sm">Saved billing contacts for custom invoice generation.</p>
        <Button size="sm" onClick={openAdd} className="bg-[#FF6B35] hover:bg-[#e55a26] text-white flex items-center gap-1.5" data-testid="button-add-client">
          <PlusCircle className="w-4 h-4" />Add Client
        </Button>
      </div>

      <div className="bg-slate-800 border border-white/10 rounded-xl overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-10"><Loader2 className="w-6 h-6 text-white animate-spin" /></div>
        ) : clients.length === 0 ? (
          <div className="p-8 text-center"><p className="text-white/40 text-sm" data-testid="text-no-clients">No clients yet. Add one to get started.</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-white/5">
                <tr>
                  <th className="text-left px-5 py-2.5 text-white/50 font-medium">Business Name</th>
                  <th className="text-left px-5 py-2.5 text-white/50 font-medium">Contact</th>
                  <th className="text-left px-5 py-2.5 text-white/50 font-medium">Phone</th>
                  <th className="text-left px-5 py-2.5 text-white/50 font-medium">Billing Email</th>
                  <th className="text-left px-5 py-2.5 text-white/50 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {clients.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-700/30 transition-colors" data-testid={`row-client-${c.id}`}>
                    <td className="px-5 py-3 text-white font-medium">{c.businessName}</td>
                    <td className="px-5 py-3 text-white/70">{c.contactName || "—"}</td>
                    <td className="px-5 py-3 text-white/60 text-xs">{c.contactPhone || "—"}</td>
                    <td className="px-5 py-3 text-white/60 text-xs">
                      <a href={`mailto:${c.billingEmail}`} className="hover:text-white/90 underline">{c.billingEmail}</a>
                    </td>
                    <td className="px-5 py-3 flex items-center gap-2">
                      <Button size="sm" variant="ghost" className="text-white/50 hover:text-white h-7 px-2" onClick={() => openEdit(c)} data-testid={`button-edit-client-${c.id}`}>
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button size="sm" variant="ghost" className="text-red-400/60 hover:text-red-400 h-7 px-2" onClick={() => setDeleteTarget(c)} data-testid={`button-delete-client-${c.id}`}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-slate-900 border border-white/10 text-white max-w-lg">
          <DialogHeader><DialogTitle>{editTarget ? "Edit Client" : "Add Client"}</DialogTitle></DialogHeader>
          <div className="space-y-3 py-2">
            <div>
              <Label className="text-white/70 text-xs mb-1 block">Business Name *</Label>
              <Input className="bg-slate-800 border-white/10 text-white" value={form.businessName} onChange={e => setForm(f => ({ ...f, businessName: e.target.value }))} data-testid="input-client-business-name" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-white/70 text-xs mb-1 block">Contact Name</Label>
                <Input className="bg-slate-800 border-white/10 text-white" value={form.contactName} onChange={e => setForm(f => ({ ...f, contactName: e.target.value }))} data-testid="input-client-contact-name" />
              </div>
              <div>
                <Label className="text-white/70 text-xs mb-1 block">Contact Phone</Label>
                <Input className="bg-slate-800 border-white/10 text-white" value={form.contactPhone} onChange={e => setForm(f => ({ ...f, contactPhone: e.target.value }))} data-testid="input-client-contact-phone" />
              </div>
            </div>
            <div>
              <Label className="text-white/70 text-xs mb-1 block">Billing Email *</Label>
              <Input type="email" className="bg-slate-800 border-white/10 text-white" value={form.billingEmail} onChange={e => setForm(f => ({ ...f, billingEmail: e.target.value }))} data-testid="input-client-billing-email" />
            </div>
            <div>
              <Label className="text-white/70 text-xs mb-1 block">Billing Address</Label>
              <Input className="bg-slate-800 border-white/10 text-white" value={form.billingAddress} onChange={e => setForm(f => ({ ...f, billingAddress: e.target.value }))} data-testid="input-client-billing-address" />
            </div>
            <div>
              <Label className="text-white/70 text-xs mb-1 block">Notes</Label>
              <Textarea className="bg-slate-800 border-white/10 text-white text-sm resize-none" rows={2} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} data-testid="input-client-notes" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" className="text-white/60" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button className="bg-[#FF6B35] hover:bg-[#e55a26] text-white" disabled={!form.businessName || !form.billingEmail || saveMutation.isPending} onClick={() => saveMutation.mutate()} data-testid="button-save-client">
              {saveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {editTarget ? "Save Changes" : "Add Client"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteTarget} onOpenChange={open => { if (!open) setDeleteTarget(null); }}>
        <AlertDialogContent className="bg-slate-900 border border-white/10 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Client</AlertDialogTitle>
            <AlertDialogDescription className="text-white/60">
              Remove <strong>{deleteTarget?.businessName}</strong> from your clients list? This will not affect any existing invoices.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="text-white/70 border-white/20 bg-transparent hover:bg-white/5">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-700 hover:bg-red-800 text-white"
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
              data-testid="button-confirm-delete-client"
            >
              {deleteMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function CustomInvoiceGenerator() {
  const { toast } = useToast();
  const [clientId, setClientId] = useState<string>("");
  const [billingEmail, setBillingEmail] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [depositPaid, setDepositPaid] = useState("");
  const [lineItems, setLineItems] = useState<CustomLineItem[]>([
    { key: "1", description: "", quantity: "1", unitPriceDollars: "" },
  ]);

  const { data: clients = [] } = useQuery<Client[]>({ queryKey: ["/api/clients"] });

  function addRow() {
    setLineItems(prev => [...prev, { key: Date.now().toString(), description: "", quantity: "1", unitPriceDollars: "" }]);
  }
  function removeRow(key: string) {
    setLineItems(prev => prev.filter(i => i.key !== key));
  }
  function updateRow(key: string, field: keyof Omit<CustomLineItem, "key">, value: string) {
    setLineItems(prev => prev.map(i => i.key === key ? { ...i, [field]: value } : i));
  }

  function onClientChange(val: string) {
    setClientId(val);
    if (val === "manual") { setBillingEmail(""); return; }
    const client = clients.find(c => String(c.id) === val);
    if (client) setBillingEmail(client.billingEmail);
  }

  const subtotalCents = lineItems.reduce((s, i) => {
    const qty = Math.max(1, parseFloat(i.quantity) || 1);
    const unit = parseFloat(i.unitPriceDollars) || 0;
    return s + Math.round(qty * unit * 100);
  }, 0);
  const depositCents = Math.round((parseFloat(depositPaid) || 0) * 100);
  const totalDueCents = subtotalCents - depositCents;

  const [generating, setGenerating] = useState(false);

  async function handleGenerate() {
    if (!billingEmail) { toast({ title: "Billing email required", variant: "destructive" }); return; }
    if (lineItems.every(i => !i.description || !parseFloat(i.unitPriceDollars))) {
      toast({ title: "Add at least one line item with a description and price", variant: "destructive" }); return;
    }
    setGenerating(true);
    try {
      const res = await apiRequest("POST", "/api/billing/custom-invoice", {
        clientId: clientId && clientId !== "manual" ? parseInt(clientId) : undefined,
        billingEmail,
        invoiceDate: invoiceDate || undefined,
        lineItems: lineItems.filter(i => i.description && parseFloat(i.unitPriceDollars) > 0).map(i => ({
          description: i.description,
          quantity: Math.max(1, parseFloat(i.quantity) || 1),
          unitPriceDollars: i.unitPriceDollars,
        })),
        depositPaid: depositPaid || undefined,
      });
      if (!res.ok) { const e = await res.json(); throw new Error(e.message || "Failed"); }
      const data = await res.json();
      queryClient.invalidateQueries({ queryKey: ["/api/billing/vendors/invoices"] });
      toast({ title: "Invoice generated & sent", description: `${data.invoiceNumber} emailed to ${billingEmail}.` });
      if (data.hostedInvoiceUrl) window.open(data.hostedInvoiceUrl, "_blank");
      // Reset form
      setClientId(""); setBillingEmail(""); setInvoiceDate(""); setDepositPaid("");
      setLineItems([{ key: Date.now().toString(), description: "", quantity: "1", unitPriceDollars: "" }]);
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="bg-slate-800 border border-white/10 rounded-xl overflow-hidden">
      <div className="bg-slate-700/50 px-5 py-3 flex items-center gap-2">
        <FileText className="w-4 h-4 text-[#FF6B35]" />
        <span className="font-semibold text-white">Generate Custom Invoice</span>
      </div>
      <div className="p-5 space-y-5">
        {/* Client + date row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-1">
            <Label className="text-white/70 text-xs mb-1 block">Client</Label>
            <Select value={clientId} onValueChange={onClientChange}>
              <SelectTrigger className="bg-slate-700 border-white/10 text-white h-9" data-testid="select-custom-invoice-client">
                <SelectValue placeholder="Select a client…" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-white/10 text-white">
                <SelectItem value="manual">— Enter manually —</SelectItem>
                {clients.map(c => (
                  <SelectItem key={c.id} value={String(c.id)} data-testid={`option-client-${c.id}`}>
                    {c.businessName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="md:col-span-1">
            <Label className="text-white/70 text-xs mb-1 block">Billing Email *</Label>
            <Input
              type="email"
              className="bg-slate-700 border-white/10 text-white h-9"
              value={billingEmail}
              onChange={e => setBillingEmail(e.target.value)}
              placeholder="billing@company.com"
              data-testid="input-custom-invoice-email"
            />
          </div>
          <div className="md:col-span-1">
            <Label className="text-white/70 text-xs mb-1 block">Invoice Date</Label>
            <Input
              type="date"
              className="bg-slate-700 border-white/10 text-white h-9"
              value={invoiceDate}
              onChange={e => setInvoiceDate(e.target.value)}
              data-testid="input-custom-invoice-date"
            />
          </div>
        </div>

        {/* Line items */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <Label className="text-white/70 text-xs">Line Items</Label>
            <Button size="sm" variant="ghost" className="text-[#FF6B35] hover:text-white text-xs h-7 px-2 flex items-center gap-1" onClick={addRow} data-testid="button-add-line-item">
              <PlusCircle className="w-3.5 h-3.5" />Add Row
            </Button>
          </div>
          <div className="space-y-2">
            {/* Header */}
            <div className="grid grid-cols-12 gap-2 text-white/40 text-xs px-1">
              <span className="col-span-5">Description</span>
              <span className="col-span-2">Qty</span>
              <span className="col-span-2">Unit Price ($)</span>
              <span className="col-span-2 text-right">Total</span>
              <span className="col-span-1" />
            </div>
            {lineItems.map(item => {
              const qty = Math.max(1, parseFloat(item.quantity) || 1);
              const unit = parseFloat(item.unitPriceDollars) || 0;
              const total = qty * unit;
              return (
                <div key={item.key} className="grid grid-cols-12 gap-2 items-center" data-testid={`row-line-item-${item.key}`}>
                  <Input className="col-span-5 bg-slate-700 border-white/10 text-white h-8 text-sm" value={item.description} onChange={e => updateRow(item.key, "description", e.target.value)} placeholder="Description…" data-testid={`input-line-desc-${item.key}`} />
                  <Input className="col-span-2 bg-slate-700 border-white/10 text-white h-8 text-sm" type="number" min="1" value={item.quantity} onChange={e => updateRow(item.key, "quantity", e.target.value)} data-testid={`input-line-qty-${item.key}`} />
                  <Input className="col-span-2 bg-slate-700 border-white/10 text-white h-8 text-sm" type="number" min="0" step="0.01" value={item.unitPriceDollars} onChange={e => updateRow(item.key, "unitPriceDollars", e.target.value)} placeholder="0.00" data-testid={`input-line-price-${item.key}`} />
                  <span className="col-span-2 text-white/70 text-sm text-right">${total.toFixed(2)}</span>
                  <Button size="sm" variant="ghost" className="col-span-1 text-white/30 hover:text-red-400 h-8 px-1 flex justify-center" onClick={() => removeRow(item.key)} disabled={lineItems.length === 1} data-testid={`button-remove-line-${item.key}`}>
                    <X className="w-3.5 h-3.5" />
                  </Button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Deposit + Totals */}
        <div className="flex items-start justify-between gap-6 flex-wrap">
          <div className="w-56">
            <Label className="text-white/70 text-xs mb-1 block">Deposit Paid / Credit ($)</Label>
            <Input className="bg-slate-700 border-white/10 text-white h-9" type="number" min="0" step="0.01" value={depositPaid} onChange={e => setDepositPaid(e.target.value)} placeholder="0.00" data-testid="input-custom-invoice-deposit" />
          </div>
          <div className="text-right space-y-1 min-w-[180px]">
            <div className="flex justify-between gap-8 text-white/60 text-sm">
              <span>Subtotal</span>
              <span>${(subtotalCents / 100).toFixed(2)}</span>
            </div>
            {depositCents > 0 && (
              <div className="flex justify-between gap-8 text-white/60 text-sm">
                <span>Deposit</span>
                <span>−${(depositCents / 100).toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between gap-8 text-white font-bold text-base border-t border-white/10 pt-1">
              <span>Total Due</span>
              <span>${(totalDueCents / 100).toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button
            className="bg-[#FF6B35] hover:bg-[#e55a26] text-white flex items-center gap-2"
            disabled={generating}
            onClick={handleGenerate}
            data-testid="button-generate-custom-invoice"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
            Generate & Send Invoice
          </Button>
        </div>
      </div>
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
  const [activeSourceName, setActiveSourceName] = useState<string>("");

  const { data: sources = [], isLoading } = useQuery<WarehouseSource[]>({
    queryKey: ["/api/admin/warehouse/sources"],
  });

  const billableSources = sources.filter(s => s.billable);

  // Default to first source once loaded
  const effectiveSourceName = activeSourceName || billableSources[0]?.name || "";
  const activeSource = billableSources.find(s => s.name === effectiveSourceName);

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
    <div className="space-y-8">
      {/* ── 1. Custom Invoice Generator ─────────────────────────────────────── */}
      <CustomInvoiceGenerator />

      {/* ── 2. Vendor Selector ──────────────────────────────────────────────── */}
      <div className="bg-slate-800 border border-white/10 rounded-xl p-5">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-[#FF6B35]" />
            <span className="text-white font-semibold text-sm">Vendor / Service Type</span>
          </div>
          <div className="flex gap-2 flex-wrap">
            {billableSources.map(src => (
              <button
                key={src.name}
                onClick={() => setActiveSourceName(src.name)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors border ${
                  effectiveSourceName === src.name
                    ? "bg-[#FF6B35] border-[#FF6B35] text-white"
                    : "border-white/20 text-white/60 hover:text-white hover:border-white/40 bg-transparent"
                }`}
                data-testid={`tab-vendor-${src.name}`}
              >
                {src.label}
              </button>
            ))}
          </div>
          {activeSource && (
            <span className="ml-auto text-white/30 text-xs">
              ${(activeSource.billingRate).toFixed(2)}/piece
            </span>
          )}
        </div>
      </div>

      {/* ── 3. Form + batch table for the selected vendor ───────────────────── */}
      {activeSource && (
        <VendorSourceSection key={activeSource.name} source={activeSource} />
      )}

      {/* ── 4. All Generated Vendor Invoices ────────────────────────────────── */}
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
                const bd = inv.pieceCountBreakdown as any;
                const pieces = bd && bd.type !== "custom"
                  ? (bd.twin ?? 0) + (bd.full ?? 0) + (bd.queen ?? 0) + (bd.king ?? 0)
                  : bd?.type === "custom" ? "custom" : "—";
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

const CERT_DRIVE_URL = "https://drive.google.com/drive/folders/1B9i1F5tVNqB7xWC_lqyuNINb0GdvZ5FY";
const DIR_TYPES = ["University", "Hospitality", "Commercial", "Government", "Nonprofit"];
const WEIGHTS: Record<string, number> = { twin: 45, full: 50, queen: 60, king: 85 };
const STATUS_OPTIONS = ["Scheduled", "In Progress", "Complete"];

function statusColor(s: string) {
  if (s === "Complete") return "bg-green-700/30 text-green-300 border-green-700/40";
  if (s === "In Progress") return "bg-amber-700/30 text-amber-300 border-amber-700/40";
  return "bg-slate-700/50 text-white/50 border-white/10";
}

// ─── CLIENT DIRECTORY SECTION ─────────────────────────────────────────────────

function ClientDirectorySection({ onNewJob }: { onNewJob: (clientId: number) => void }) {
  const { toast } = useToast();
  const emptyForm = { name: "", type: "Commercial", contactName: "", contactEmail: "", contactPhone: "", address: "", city: "", state: "IL", notes: "" };
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<ClientDirEntry | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<ClientDirEntry | null>(null);

  const { data: entries = [], isLoading } = useQuery<ClientDirEntry[]>({ queryKey: ["/api/client-directory"] });

  function openAdd() { setForm(emptyForm); setEditTarget(null); setDialogOpen(true); }
  function openEdit(e: ClientDirEntry) {
    setForm({ name: e.name, type: e.type, contactName: e.contactName || "", contactEmail: e.contactEmail || "", contactPhone: e.contactPhone || "", address: e.address || "", city: e.city || "", state: e.state || "IL", notes: e.notes || "" });
    setEditTarget(e); setDialogOpen(true);
  }

  const saveMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest(editTarget ? "PATCH" : "POST", editTarget ? `/api/client-directory/${editTarget.id}` : "/api/client-directory", form);
      if (!res.ok) { const e = await res.json(); throw new Error(e.message || "Save failed"); }
      return res.json();
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/client-directory"] }); toast({ title: editTarget ? "Client updated" : "Client added" }); setDialogOpen(false); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/client-directory/${id}`);
      if (!res.ok) { const e = await res.json(); throw new Error(e.message || "Delete failed"); }
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/client-directory"] }); toast({ title: "Client removed" }); setDeleteTarget(null); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const f = (k: keyof typeof emptyForm, v: string) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-white/50 text-sm">Full client records for jobs, certificates, and invoicing.</p>
        <Button size="sm" onClick={openAdd} className="bg-[#FF6B35] hover:bg-[#e55a26] text-white flex items-center gap-1.5" data-testid="button-add-dir-client">
          <PlusCircle className="w-4 h-4" />Add Client
        </Button>
      </div>

      <div className="bg-slate-800 border border-white/10 rounded-xl overflow-hidden">
        {isLoading ? <div className="flex items-center justify-center py-10"><Loader2 className="w-6 h-6 text-white animate-spin" /></div>
          : entries.length === 0 ? <div className="p-8 text-center"><p className="text-white/40 text-sm" data-testid="text-no-dir-clients">No clients yet.</p></div>
          : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-white/5">
                  <tr>
                    {["Name", "Type", "Contact", "Email", "Phone", "Location", "Actions"].map(h => (
                      <th key={h} className="text-left px-4 py-2.5 text-white/50 font-medium whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {entries.map(e => (
                    <tr key={e.id} className="hover:bg-slate-700/30 transition-colors" data-testid={`row-dir-client-${e.id}`}>
                      <td className="px-4 py-3 text-white font-medium">{e.name}</td>
                      <td className="px-4 py-3"><span className="text-xs bg-slate-700 text-white/60 px-2 py-0.5 rounded">{e.type}</span></td>
                      <td className="px-4 py-3 text-white/70 text-xs">{e.contactName || "—"}</td>
                      <td className="px-4 py-3 text-white/60 text-xs">{e.contactEmail ? <a href={`mailto:${e.contactEmail}`} className="underline hover:text-white/80">{e.contactEmail}</a> : "—"}</td>
                      <td className="px-4 py-3 text-white/60 text-xs">{e.contactPhone || "—"}</td>
                      <td className="px-4 py-3 text-white/60 text-xs">{[e.city, e.state].filter(Boolean).join(", ") || "—"}</td>
                      <td className="px-4 py-3 flex items-center gap-1">
                        <Button size="sm" variant="ghost" className="text-white/50 hover:text-white h-7 px-2" onClick={() => openEdit(e)} data-testid={`button-edit-dir-${e.id}`}><Pencil className="w-3.5 h-3.5" /></Button>
                        <Button size="sm" variant="ghost" className="text-[#FF6B35]/70 hover:text-[#FF6B35] h-7 px-2 text-xs" onClick={() => onNewJob(e.id)} data-testid={`button-newjob-dir-${e.id}`}><Briefcase className="w-3.5 h-3.5 mr-1" />Job</Button>
                        <Button size="sm" variant="ghost" className="text-red-400/60 hover:text-red-400 h-7 px-2" onClick={() => setDeleteTarget(e)} data-testid={`button-del-dir-${e.id}`}><Trash2 className="w-3.5 h-3.5" /></Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-slate-900 border border-white/10 text-white max-w-lg">
          <DialogHeader><DialogTitle>{editTarget ? "Edit Client" : "Add Client"}</DialogTitle></DialogHeader>
          <div className="space-y-3 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <Label className="text-white/70 text-xs mb-1 block">Client Name *</Label>
                <Input className="bg-slate-800 border-white/10 text-white" value={form.name} onChange={e => f("name", e.target.value)} data-testid="input-dir-name" />
              </div>
              <div>
                <Label className="text-white/70 text-xs mb-1 block">Type</Label>
                <Select value={form.type} onValueChange={v => f("type", v)}>
                  <SelectTrigger className="bg-slate-800 border-white/10 text-white h-9" data-testid="select-dir-type"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-slate-800 border-white/10 text-white">
                    {DIR_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-white/70 text-xs mb-1 block">Contact Name</Label>
                <Input className="bg-slate-800 border-white/10 text-white" value={form.contactName} onChange={e => f("contactName", e.target.value)} data-testid="input-dir-contact-name" />
              </div>
              <div>
                <Label className="text-white/70 text-xs mb-1 block">Contact Email</Label>
                <Input type="email" className="bg-slate-800 border-white/10 text-white" value={form.contactEmail} onChange={e => f("contactEmail", e.target.value)} data-testid="input-dir-email" />
              </div>
              <div>
                <Label className="text-white/70 text-xs mb-1 block">Contact Phone</Label>
                <Input className="bg-slate-800 border-white/10 text-white" value={form.contactPhone} onChange={e => f("contactPhone", e.target.value)} data-testid="input-dir-phone" />
              </div>
              <div className="col-span-2">
                <Label className="text-white/70 text-xs mb-1 block">Address</Label>
                <Input className="bg-slate-800 border-white/10 text-white" value={form.address} onChange={e => f("address", e.target.value)} data-testid="input-dir-address" />
              </div>
              <div>
                <Label className="text-white/70 text-xs mb-1 block">City</Label>
                <Input className="bg-slate-800 border-white/10 text-white" value={form.city} onChange={e => f("city", e.target.value)} data-testid="input-dir-city" />
              </div>
              <div>
                <Label className="text-white/70 text-xs mb-1 block">State</Label>
                <Input className="bg-slate-800 border-white/10 text-white" value={form.state} onChange={e => f("state", e.target.value)} data-testid="input-dir-state" />
              </div>
              <div className="col-span-2">
                <Label className="text-white/70 text-xs mb-1 block">Notes</Label>
                <Textarea className="bg-slate-800 border-white/10 text-white text-sm resize-none" rows={2} value={form.notes} onChange={e => f("notes", e.target.value)} data-testid="input-dir-notes" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" className="text-white/60" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button className="bg-[#FF6B35] hover:bg-[#e55a26] text-white" disabled={!form.name || saveMutation.isPending} onClick={() => saveMutation.mutate()} data-testid="button-save-dir-client">
              {saveMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              {editTarget ? "Save Changes" : "Add Client"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={open => { if (!open) setDeleteTarget(null); }}>
        <AlertDialogContent className="bg-slate-900 border border-white/10 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Client</AlertDialogTitle>
            <AlertDialogDescription className="text-white/60">Remove <strong>{deleteTarget?.name}</strong> from the directory?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="text-white/70 border-white/20 bg-transparent hover:bg-white/5">Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-red-700 hover:bg-red-800 text-white" onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)} data-testid="button-confirm-del-dir">
              {deleteMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ─── JOB BATCH PANEL ─────────────────────────────────────────────────────────

function JobBatchPanel({ jobId, onBatchSaved }: { jobId: number; onBatchSaved: () => void }) {
  const { toast } = useToast();
  const { data: existingBatch, refetch } = useQuery<JobBatchRow | null>({ queryKey: ["/api/jobs", jobId, "batch"] });
  const [twin, setTwin] = useState("0");
  const [full, setFull] = useState("0");
  const [queen, setQueen] = useState("0");
  const [king, setKing] = useState("0");
  const [bol, setBol] = useState("");
  const [manualWeight, setManualWeight] = useState("");

  const autoWeight = (parseInt(twin) || 0) * WEIGHTS.twin + (parseInt(full) || 0) * WEIGHTS.full + (parseInt(queen) || 0) * WEIGHTS.queen + (parseInt(king) || 0) * WEIGHTS.king;
  const displayWeight = manualWeight ? parseInt(manualWeight) || 0 : autoWeight;
  const totalPieces = (parseInt(twin) || 0) + (parseInt(full) || 0) + (parseInt(queen) || 0) + (parseInt(king) || 0);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/jobs/${jobId}/batch`, {
        twinCount: parseInt(twin) || 0, fullCount: parseInt(full) || 0,
        queenCount: parseInt(queen) || 0, kingCount: parseInt(king) || 0,
        totalWeight: manualWeight ? parseInt(manualWeight) : undefined,
        bolNumber: bol || undefined,
      });
      if (!res.ok) { const e = await res.json(); throw new Error(e.message); }
      return res.json();
    },
    onSuccess: () => { refetch(); onBatchSaved(); toast({ title: "Batch logged", description: "Warehouse intake created automatically." }); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  if (existingBatch) {
    const tot = existingBatch.twinCount + existingBatch.fullCount + existingBatch.queenCount + existingBatch.kingCount;
    return (
      <div className="bg-slate-700/30 rounded-lg p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-white/60 uppercase tracking-wider">Batch Logged</span>
          <span className="text-xs text-green-400 flex items-center gap-1"><CheckCircle className="w-3.5 h-3.5" />Intake created</span>
        </div>
        <div className="grid grid-cols-4 gap-3">
          {[{ label: "Twin", val: existingBatch.twinCount }, { label: "Full", val: existingBatch.fullCount }, { label: "Queen", val: existingBatch.queenCount }, { label: "King", val: existingBatch.kingCount }].map(({ label, val }) => (
            <div key={label} className="bg-slate-800/60 rounded p-2 text-center">
              <div className="text-white font-bold text-lg">{val}</div>
              <div className="text-white/40 text-xs">{label}</div>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-6 text-sm text-white/60">
          <span><Weight className="w-3.5 h-3.5 inline mr-1" />{(existingBatch.totalWeight ?? 0).toLocaleString()} lbs</span>
          <span>{tot.toLocaleString()} pieces</span>
          {existingBatch.bolNumber && <span>BOL: {existingBatch.bolNumber}</span>}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-700/30 rounded-lg p-4 space-y-3">
      <span className="text-xs font-semibold text-white/60 uppercase tracking-wider">Log Batch</span>
      <div className="grid grid-cols-4 gap-2">
        {[{ label: "Twin", val: twin, set: setTwin }, { label: "Full", val: full, set: setFull }, { label: "Queen", val: queen, set: setQueen }, { label: "King", val: king, set: setKing }].map(({ label, val, set }) => (
          <div key={label}>
            <Label className="text-white/50 text-xs mb-1 block">{label}</Label>
            <Input type="number" min="0" className="bg-slate-800 border-white/10 text-white h-8 text-sm" value={val} onChange={e => set(e.target.value)} data-testid={`input-batch-${label.toLowerCase()}-${jobId}`} />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label className="text-white/50 text-xs mb-1 block">BOL #</Label>
          <Input className="bg-slate-800 border-white/10 text-white h-8 text-sm" value={bol} onChange={e => setBol(e.target.value)} placeholder="Optional" data-testid={`input-batch-bol-${jobId}`} />
        </div>
        <div>
          <Label className="text-white/50 text-xs mb-1 block">Weight (lbs) <span className="text-white/30">auto: {autoWeight.toLocaleString()}</span></Label>
          <Input type="number" min="0" className="bg-slate-800 border-white/10 text-white h-8 text-sm" value={manualWeight} onChange={e => setManualWeight(e.target.value)} placeholder={String(autoWeight)} data-testid={`input-batch-weight-${jobId}`} />
        </div>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-white/40 text-xs">{totalPieces} pieces · {displayWeight.toLocaleString()} lbs</span>
        <Button size="sm" className="bg-[#FF6B35] hover:bg-[#e55a26] text-white h-8" disabled={totalPieces === 0 || saveMutation.isPending} onClick={() => saveMutation.mutate()} data-testid={`button-save-batch-${jobId}`}>
          {saveMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : null}Log Batch
        </Button>
      </div>
    </div>
  );
}

// ─── JOB INVOICE MODAL ───────────────────────────────────────────────────────

interface LineItem { key: string; description: string; quantity: string; unitPriceDollars: string; }

function JobInvoiceModal({ jobId, client, batch, open, onClose }: { jobId: number; client: ClientDirEntry | undefined; batch: JobBatchRow | null | undefined; open: boolean; onClose: () => void; }) {
  const { toast } = useToast();
  const [invType, setInvType] = useState("recycling");
  const [billingEmail, setBillingEmail] = useState(client?.contactEmail || "");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [depositPaid, setDepositPaid] = useState("");
  const totalBatchPieces = batch ? (batch.twinCount + batch.fullCount + batch.queenCount + batch.kingCount) : 0;
  const [lineItems, setLineItems] = useState<LineItem[]>(() => {
    if (batch && totalBatchPieces > 0) return [{ key: "1", description: "Mattress Recycling", quantity: String(totalBatchPieces), unitPriceDollars: "" }];
    return [{ key: "1", description: "", quantity: "1", unitPriceDollars: "" }];
  });
  const [generating, setGenerating] = useState(false);

  const addRow = () => setLineItems(p => [...p, { key: Date.now().toString(), description: "", quantity: "1", unitPriceDollars: "" }]);
  const removeRow = (k: string) => setLineItems(p => p.filter(i => i.key !== k));
  const updateRow = (k: string, field: keyof Omit<LineItem, "key">, val: string) => setLineItems(p => p.map(i => i.key === k ? { ...i, [field]: val } : i));
  const subtotalCents = lineItems.reduce((s, i) => s + Math.round((Math.max(1, parseFloat(i.quantity) || 1)) * (parseFloat(i.unitPriceDollars) || 0) * 100), 0);
  const depositCents = Math.round((parseFloat(depositPaid) || 0) * 100);

  async function handleGenerate() {
    if (!billingEmail) { toast({ title: "Billing email required", variant: "destructive" }); return; }
    setGenerating(true);
    try {
      const res = await apiRequest("POST", "/api/billing/custom-invoice", {
        billingEmail, invoiceDate: invoiceDate || undefined, depositPaid: depositPaid || undefined,
        lineItems: lineItems.filter(i => i.description && parseFloat(i.unitPriceDollars) > 0).map(i => ({ description: i.description, quantity: Math.max(1, parseFloat(i.quantity) || 1), unitPriceDollars: i.unitPriceDollars })),
      });
      if (!res.ok) { const e = await res.json(); throw new Error(e.message || "Failed"); }
      const data = await res.json();
      if (data.vendorInvoiceId) {
        await apiRequest("POST", `/api/jobs/${jobId}/invoices`, { vendorInvoiceId: data.vendorInvoiceId, type: invType });
        queryClient.invalidateQueries({ queryKey: ["/api/jobs", jobId, "invoices"] });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/billing/vendors/invoices"] });
      toast({ title: "Invoice generated & sent", description: data.invoiceNumber });
      if (data.hostedInvoiceUrl) window.open(data.hostedInvoiceUrl, "_blank");
      onClose();
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setGenerating(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={v => { if (!v) onClose(); }}>
      <DialogContent className="bg-slate-900 border border-white/10 text-white max-w-2xl">
        <DialogHeader><DialogTitle>Generate Job Invoice</DialogTitle></DialogHeader>
        <div className="space-y-4 py-2">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label className="text-white/70 text-xs mb-1 block">Invoice Type</Label>
              <Select value={invType} onValueChange={setInvType}>
                <SelectTrigger className="bg-slate-800 border-white/10 text-white h-9" data-testid="select-job-inv-type"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-slate-800 border-white/10 text-white">
                  <SelectItem value="recycling">Recycling</SelectItem>
                  <SelectItem value="labor">Labor</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-white/70 text-xs mb-1 block">Billing Email *</Label>
              <Input type="email" className="bg-slate-800 border-white/10 text-white h-9" value={billingEmail} onChange={e => setBillingEmail(e.target.value)} data-testid="input-job-inv-email" />
            </div>
            <div>
              <Label className="text-white/70 text-xs mb-1 block">Invoice Date</Label>
              <Input type="date" className="bg-slate-800 border-white/10 text-white h-9" value={invoiceDate} onChange={e => setInvoiceDate(e.target.value)} data-testid="input-job-inv-date" />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="text-white/70 text-xs">Line Items</Label>
              <Button size="sm" variant="ghost" className="text-[#FF6B35] hover:text-white text-xs h-7 px-2 flex items-center gap-1" onClick={addRow} data-testid="button-job-add-line"><PlusCircle className="w-3.5 h-3.5" />Add Row</Button>
            </div>
            <div className="grid grid-cols-12 gap-2 text-white/40 text-xs px-1 mb-1">
              <span className="col-span-5">Description</span><span className="col-span-2">Qty</span><span className="col-span-2">Unit ($)</span><span className="col-span-2 text-right">Total</span><span className="col-span-1" />
            </div>
            {lineItems.map(item => {
              const qty = Math.max(1, parseFloat(item.quantity) || 1);
              const unit = parseFloat(item.unitPriceDollars) || 0;
              return (
                <div key={item.key} className="grid grid-cols-12 gap-2 items-center mb-1.5" data-testid={`row-job-line-${item.key}`}>
                  <Input className="col-span-5 bg-slate-800 border-white/10 text-white h-8 text-sm" value={item.description} onChange={e => updateRow(item.key, "description", e.target.value)} placeholder="Description…" />
                  <Input className="col-span-2 bg-slate-800 border-white/10 text-white h-8 text-sm" type="number" min="1" value={item.quantity} onChange={e => updateRow(item.key, "quantity", e.target.value)} />
                  <Input className="col-span-2 bg-slate-800 border-white/10 text-white h-8 text-sm" type="number" min="0" step="0.01" value={item.unitPriceDollars} onChange={e => updateRow(item.key, "unitPriceDollars", e.target.value)} placeholder="0.00" />
                  <span className="col-span-2 text-white/70 text-sm text-right">${(qty * unit).toFixed(2)}</span>
                  <Button size="sm" variant="ghost" className="col-span-1 text-white/30 hover:text-red-400 h-8 px-1 flex justify-center" onClick={() => removeRow(item.key)} disabled={lineItems.length === 1}><X className="w-3.5 h-3.5" /></Button>
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="w-40">
              <Label className="text-white/70 text-xs mb-1 block">Deposit Paid ($)</Label>
              <Input className="bg-slate-800 border-white/10 text-white h-9" type="number" min="0" step="0.01" value={depositPaid} onChange={e => setDepositPaid(e.target.value)} placeholder="0.00" data-testid="input-job-inv-deposit" />
            </div>
            <div className="text-right space-y-1 min-w-[160px]">
              <div className="flex justify-between gap-6 text-white/60 text-sm"><span>Subtotal</span><span>${(subtotalCents / 100).toFixed(2)}</span></div>
              {depositCents > 0 && <div className="flex justify-between gap-6 text-white/60 text-sm"><span>Deposit</span><span>−${(depositCents / 100).toFixed(2)}</span></div>}
              <div className="flex justify-between gap-6 text-white font-bold border-t border-white/10 pt-1"><span>Total Due</span><span>${((subtotalCents - depositCents) / 100).toFixed(2)}</span></div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" className="text-white/60" onClick={onClose}>Cancel</Button>
          <Button className="bg-[#FF6B35] hover:bg-[#e55a26] text-white flex items-center gap-2" disabled={generating} onClick={handleGenerate} data-testid="button-generate-job-invoice">
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}Generate & Send
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── JOB CARD ────────────────────────────────────────────────────────────────

function JobCard({ job, clients, allVendorInvoices }: { job: JobRow; clients: ClientDirEntry[]; allVendorInvoices: { id: number; invoiceStatus: string; totalAmount: number; hostedInvoiceUrl: string | null; createdAt: string | null; }[] }) {
  const { toast } = useToast();
  const [expanded, setExpanded] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  const client = clients.find(c => c.id === job.clientDirectoryId);

  const { data: batch, refetch: refetchBatch } = useQuery<JobBatchRow | null>({
    queryKey: ["/api/jobs", job.id, "batch"],
    enabled: expanded,
  });
  const { data: jobInvoices = [], refetch: refetchInvoices } = useQuery<JobInvoiceRow[]>({
    queryKey: ["/api/jobs", job.id, "invoices"],
    enabled: expanded,
  });

  const statusMutation = useMutation({
    mutationFn: async (status: string) => {
      const res = await apiRequest("PATCH", `/api/jobs/${job.id}`, { status });
      if (!res.ok) { const e = await res.json(); throw new Error(e.message); }
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/jobs"] }); toast({ title: "Status updated" }); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const linkedInvoices = jobInvoices.map(ji => ({
    ...ji,
    vendor: allVendorInvoices.find(vi => vi.id === ji.vendorInvoiceId),
  }));

  const batchLogged = !!batch;
  const hasBatchedUnitLines = linkedInvoices.some(i => i.type === "recycling");
  const showCertButton = job.status === "Complete" && batchLogged;
  const showBatchWarning = linkedInvoices.some(i => i.type === "recycling") && !batchLogged;

  return (
    <div className="bg-slate-800 border border-white/10 rounded-xl overflow-hidden" data-testid={`card-job-${job.id}`}>
      <div className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-slate-700/30 transition-colors" onClick={() => setExpanded(p => !p)}>
        <span className={`text-xs border px-2 py-0.5 rounded font-medium ${statusColor(job.status)}`}>{job.status}</span>
        <div className="flex-1 min-w-0">
          <span className="text-white font-medium">{client?.name || "Unknown Client"}</span>
          <span className="text-white/40 mx-2">—</span>
          <span className="text-white/80">{job.jobName}</span>
        </div>
        <span className="text-white/40 text-xs hidden sm:block">{job.jobDate}</span>
        {expanded ? <ChevronUp className="w-4 h-4 text-white/40" /> : <ChevronDown className="w-4 h-4 text-white/40" />}
      </div>

      {expanded && (
        <div className="border-t border-white/5 p-4 space-y-4">
          {/* Client info */}
          {client && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
              <div className="flex items-center gap-2 text-white/60"><Users className="w-3.5 h-3.5 text-white/30" />{client.contactName || "—"}</div>
              {client.contactEmail && <div className="flex items-center gap-2 text-white/60"><Mail className="w-3.5 h-3.5 text-white/30" /><a href={`mailto:${client.contactEmail}`} className="underline hover:text-white/80">{client.contactEmail}</a></div>}
              {client.contactPhone && <div className="flex items-center gap-2 text-white/60"><Phone className="w-3.5 h-3.5 text-white/30" />{client.contactPhone}</div>}
              {(client.city || client.state) && <div className="flex items-center gap-2 text-white/60"><MapPin className="w-3.5 h-3.5 text-white/30" />{[client.city, client.state].filter(Boolean).join(", ")}</div>}
            </div>
          )}

          {/* Status editor */}
          <div className="flex items-center gap-3">
            <span className="text-white/50 text-xs">Status:</span>
            <Select value={job.status} onValueChange={v => statusMutation.mutate(v)}>
              <SelectTrigger className="bg-slate-700 border-white/10 text-white h-8 w-40 text-sm" data-testid={`select-job-status-${job.id}`}><SelectValue /></SelectTrigger>
              <SelectContent className="bg-slate-800 border-white/10 text-white">
                {STATUS_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {/* Batch section */}
          <div>
            <p className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Batch</p>
            <JobBatchPanel jobId={job.id} onBatchSaved={() => { refetchBatch(); queryClient.invalidateQueries({ queryKey: ["/api/jobs", job.id, "batch"] }); }} />
            {showBatchWarning && <p className="text-amber-400 text-xs mt-1.5">⚠ Invoice has recycling line items but no batch logged yet.</p>}
          </div>

          {/* Invoices section */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-white/50 uppercase tracking-wider">Invoices</p>
              <Button size="sm" variant="ghost" className="text-[#FF6B35] hover:text-white text-xs h-7 px-2 flex items-center gap-1" onClick={() => setShowInvoiceModal(true)} data-testid={`button-add-job-invoice-${job.id}`}>
                <PlusCircle className="w-3.5 h-3.5" />Add Invoice
              </Button>
            </div>
            {linkedInvoices.length === 0 ? (
              <p className="text-white/30 text-xs">No invoices yet.</p>
            ) : (
              <div className="space-y-1.5">
                {linkedInvoices.map(li => (
                  <div key={li.id} className="flex items-center gap-3 bg-slate-700/30 rounded px-3 py-2 text-sm">
                    <span className="text-xs bg-slate-600 text-white/60 px-2 py-0.5 rounded capitalize">{li.type}</span>
                    {li.vendor && <>
                      <span className={`text-xs border px-1.5 py-0.5 rounded ${li.vendor.invoiceStatus === "paid" ? "border-green-700/40 text-green-300" : "border-amber-700/40 text-amber-300"}`}>{li.vendor.invoiceStatus}</span>
                      <span className="text-white/60">${(li.vendor.totalAmount / 100).toFixed(2)}</span>
                      {li.vendor.hostedInvoiceUrl && <a href={li.vendor.hostedInvoiceUrl} target="_blank" rel="noreferrer" className="ml-auto text-white/40 hover:text-white/80" data-testid={`link-job-invoice-${li.id}`}><ExternalLink className="w-3.5 h-3.5" /></a>}
                    </>}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Certificate button */}
          {showCertButton && (
            <div className="pt-1 border-t border-white/5">
              <Button size="sm" variant="ghost" className="text-[#C6A64F] hover:text-amber-300 flex items-center gap-2 text-sm" onClick={() => window.open(CERT_DRIVE_URL, "_blank")} data-testid={`button-gen-cert-${job.id}`}>
                <Award className="w-4 h-4" />Generate Certificate
              </Button>
            </div>
          )}
        </div>
      )}

      <JobInvoiceModal
        jobId={job.id}
        client={client}
        batch={batch}
        open={showInvoiceModal}
        onClose={() => { setShowInvoiceModal(false); refetchInvoices(); }}
      />
    </div>
  );
}

// ─── JOBS SECTION ─────────────────────────────────────────────────────────────

function JobsSection({ initialClientId }: { initialClientId?: number }) {
  const { toast } = useToast();
  const emptyJob = { clientDirectoryId: initialClientId ? String(initialClientId) : "", jobName: "", jobDate: "", status: "Scheduled" };
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyJob);

  const { data: jobs = [], isLoading: jobsLoading } = useQuery<JobRow[]>({ queryKey: ["/api/jobs"] });
  const { data: clients = [] } = useQuery<ClientDirEntry[]>({ queryKey: ["/api/client-directory"] });
  const { data: allVendorInvoices = [] } = useQuery<{ id: number; invoiceStatus: string; totalAmount: number; hostedInvoiceUrl: string | null; createdAt: string | null; }[]>({ queryKey: ["/api/billing/vendors/invoices"] });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/jobs", { clientDirectoryId: parseInt(form.clientDirectoryId), jobName: form.jobName, jobDate: form.jobDate, status: form.status });
      if (!res.ok) { const e = await res.json(); throw new Error(e.message || "Failed"); }
      return res.json();
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/jobs"] }); toast({ title: "Job created" }); setDialogOpen(false); setForm(emptyJob); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const f = (k: keyof typeof emptyJob, v: string) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-white/50 text-sm">Commercial recycling jobs with batch tracking and invoicing.</p>
        <Button size="sm" onClick={() => { setForm({ ...emptyJob, clientDirectoryId: initialClientId ? String(initialClientId) : "" }); setDialogOpen(true); }} className="bg-[#FF6B35] hover:bg-[#e55a26] text-white flex items-center gap-1.5" data-testid="button-new-job">
          <PlusCircle className="w-4 h-4" />New Job
        </Button>
      </div>

      {jobsLoading ? (
        <div className="flex items-center justify-center py-10"><Loader2 className="w-6 h-6 text-white animate-spin" /></div>
      ) : jobs.length === 0 ? (
        <div className="bg-slate-800 border border-white/10 rounded-xl p-8 text-center"><p className="text-white/40 text-sm" data-testid="text-no-jobs">No jobs yet. Create one from the Client Directory or use the button above.</p></div>
      ) : (
        <div className="space-y-2">
          {jobs.map(job => (
            <JobCard key={job.id} job={job} clients={clients} allVendorInvoices={allVendorInvoices} />
          ))}
        </div>
      )}

      {/* New Job Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-slate-900 border border-white/10 text-white max-w-md">
          <DialogHeader><DialogTitle>New Job</DialogTitle></DialogHeader>
          <div className="space-y-3 py-2">
            <div>
              <Label className="text-white/70 text-xs mb-1 block">Client *</Label>
              <Select value={form.clientDirectoryId} onValueChange={v => f("clientDirectoryId", v)}>
                <SelectTrigger className="bg-slate-800 border-white/10 text-white h-9" data-testid="select-job-client"><SelectValue placeholder="Select client…" /></SelectTrigger>
                <SelectContent className="bg-slate-800 border-white/10 text-white">
                  {clients.map(c => <SelectItem key={c.id} value={String(c.id)} data-testid={`option-job-client-${c.id}`}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-white/70 text-xs mb-1 block">Job Name / Description *</Label>
              <Input className="bg-slate-800 border-white/10 text-white" value={form.jobName} onChange={e => f("jobName", e.target.value)} placeholder="e.g. NIU Patterson East" data-testid="input-job-name" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-white/70 text-xs mb-1 block">Job Date</Label>
                <Input type="date" className="bg-slate-800 border-white/10 text-white" value={form.jobDate} onChange={e => f("jobDate", e.target.value)} data-testid="input-job-date" />
              </div>
              <div>
                <Label className="text-white/70 text-xs mb-1 block">Status</Label>
                <Select value={form.status} onValueChange={v => f("status", v)}>
                  <SelectTrigger className="bg-slate-800 border-white/10 text-white h-9" data-testid="select-job-new-status"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-slate-800 border-white/10 text-white">
                    {STATUS_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" className="text-white/60" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button className="bg-[#FF6B35] hover:bg-[#e55a26] text-white" disabled={!form.clientDirectoryId || !form.jobName || saveMutation.isPending} onClick={() => saveMutation.mutate()} data-testid="button-save-new-job">
              {saveMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}Create Job
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

type BillingTab = "agencies" | "vendors" | "clients" | "directory" | "jobs";

interface BillingManagerProps {
  embedded?: boolean;
}

export default function BillingManager({ embedded = false }: BillingManagerProps) {
  const [activeTab, setActiveTab] = useState<BillingTab>("agencies");
  const [preselectedClientId, setPreselectedClientId] = useState<number | undefined>();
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
        <button
          onClick={() => setActiveTab("clients")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors rounded-t-md ${
            activeTab === "clients"
              ? "bg-slate-900 text-[#FF6B35] border-b-2 border-[#FF6B35]"
              : "text-white/60 hover:text-white/90"
          }`}
          data-testid="tab-clients"
        >
          <Users className="w-4 h-4" />
          <span>Clients</span>
        </button>
        <button
          onClick={() => setActiveTab("directory")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors rounded-t-md ${
            activeTab === "directory"
              ? "bg-slate-900 text-[#FF6B35] border-b-2 border-[#FF6B35]"
              : "text-white/60 hover:text-white/90"
          }`}
          data-testid="tab-directory"
        >
          <MapPin className="w-4 h-4" />
          <span>Client Directory</span>
        </button>
        <button
          onClick={() => setActiveTab("jobs")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors rounded-t-md ${
            activeTab === "jobs"
              ? "bg-slate-900 text-[#FF6B35] border-b-2 border-[#FF6B35]"
              : "text-white/60 hover:text-white/90"
          }`}
          data-testid="tab-jobs"
        >
          <Briefcase className="w-4 h-4" />
          <span>Jobs</span>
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
      {activeTab === "clients" && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-5 h-5 text-[#FF6B35]" />
            <h2 className="text-xl font-bold text-white">Clients</h2>
          </div>
          <p className="text-white/50 text-sm mb-4">Manage saved billing contacts used for custom invoice generation.</p>
          <ClientsSection />
        </div>
      )}
      {activeTab === "directory" && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="w-5 h-5 text-[#FF6B35]" />
            <h2 className="text-xl font-bold text-white">Client Directory</h2>
          </div>
          <ClientDirectorySection onNewJob={(clientId) => { setPreselectedClientId(clientId); setActiveTab("jobs"); }} />
        </div>
      )}
      {activeTab === "jobs" && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Briefcase className="w-5 h-5 text-[#FF6B35]" />
            <h2 className="text-xl font-bold text-white">Jobs</h2>
          </div>
          <JobsSection initialClientId={preselectedClientId} />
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
