import { useState } from "react";
import { Link } from "wouter";
import { 
  Calendar, 
  Clock, 
  MapPin, 
  User, 
  Phone, 
  Mail, 
  DollarSign, 
  Package, 
  Search, 
  Filter, 
  CheckCircle, 
  XCircle, 
  Truck,
  ArrowLeft,
  Eye,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { usePickupRequests, useUpdatePickupStatus } from "@/hooks/use-pickup";
import type { PickupRequest } from "@shared/schema";

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function getItemsList(booking: PickupRequest): string[] {
  const items: string[] = [];
  if (booking.hasMattress) items.push(`${booking.mattressSize || ''} Mattress`.trim());
  if (booking.hasBoxSpring) items.push(`${booking.boxSpringSize || ''} Box Spring`.trim());
  if (booking.hasBedFrame) items.push(`${booking.bedFrameSize || ''} Bed Frame`.trim());
  if (booking.hasMattressTopper) items.push(`${booking.mattressTopperSize || ''} Mattress Topper`.trim());
  if (booking.hasAdjustableBase) items.push(`${booking.adjustableBaseSize || ''} Adjustable Base`.trim());
  return items;
}

export default function AdminDashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedBooking, setSelectedBooking] = useState<PickupRequest | null>(null);

  const { data: bookings = [], isLoading } = usePickupRequests();
  const updateStatus = useUpdatePickupStatus();

  const filteredBookings = bookings.filter((booking) => {
    const matchesSearch =
      booking.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.confirmationNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.address1.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || booking.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const upcomingCount = bookings.filter((b) => b.status === "upcoming").length;
  const completedCount = bookings.filter((b) => b.status === "completed").length;
  const totalRevenue = bookings.filter((b) => b.status === "completed").reduce(
    (sum, b) => sum + (b.amount || 0),
    0
  );
  const projectedRevenue = bookings.filter(
    (b) => b.status === "completed" || b.status === "upcoming"
  ).reduce((sum, b) => sum + (b.amount || 0), 0);

  const handleStatusUpdate = async (id: number, status: "completed" | "cancelled") => {
    await updateStatus.mutateAsync({ id, status });
    if (selectedBooking && selectedBooking.id === id) {
      setSelectedBooking({ ...selectedBooking, status });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "upcoming":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
            <Truck className="w-3 h-3" />
            Upcoming
          </span>
        );
      case "completed":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
            <CheckCircle className="w-3 h-3" />
            Completed
          </span>
        );
      case "cancelled":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
            <XCircle className="w-3 h-3" />
            Cancelled
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" data-testid="link-home">
              <Button variant="ghost" size="icon" className="rounded-full">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <img src="/logo-side.png" alt="Kernovate" className="h-10 w-auto" />
              <span className="text-xs text-muted-foreground block">Admin Dashboard</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-foreground">Admin</p>
              <p className="text-xs text-muted-foreground">Pickup Management</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Pickup Dashboard</h1>
          <p className="text-muted-foreground">Manage mattress recycling pickups</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-card border border-border rounded-xl p-5" data-testid="stat-upcoming">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <Truck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <p className="text-2xl font-bold text-foreground">{upcomingCount}</p>
            <p className="text-sm text-muted-foreground">Upcoming Pickups</p>
          </div>

          <div className="bg-card border border-border rounded-xl p-5" data-testid="stat-completed">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <p className="text-2xl font-bold text-foreground">{completedCount}</p>
            <p className="text-sm text-muted-foreground">Completed</p>
          </div>

          <div className="bg-card border border-border rounded-xl p-5" data-testid="stat-revenue">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-primary" />
              </div>
            </div>
            <p className="text-2xl font-bold text-foreground">${totalRevenue}</p>
            <p className="text-sm text-muted-foreground">Revenue (Completed)</p>
          </div>

          <div className="bg-card border border-border rounded-xl p-5" data-testid="stat-projected">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              </div>
            </div>
            <p className="text-2xl font-bold text-foreground">${projectedRevenue}</p>
            <p className="text-sm text-muted-foreground">Projected Revenue</p>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="p-4 border-b border-border flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, ID, or address..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48" data-testid="select-status-filter">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Bookings</SelectItem>
                <SelectItem value="upcoming">Upcoming</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            <div className="p-12 text-center">
              <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-4" />
              <p className="text-muted-foreground">Loading bookings...</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">
                        Booking
                      </th>
                      <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3 hidden md:table-cell">
                        Customer
                      </th>
                      <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">
                        Pickup
                      </th>
                      <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3 hidden lg:table-cell">
                        Items
                      </th>
                      <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">
                        Status
                      </th>
                      <th className="text-right text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredBookings.map((booking) => (
                      <tr
                        key={booking.id}
                        className="hover:bg-muted/30 transition-colors"
                        data-testid={`row-booking-${booking.confirmationNumber}`}
                      >
                        <td className="px-4 py-4">
                          <p className="font-mono text-sm font-medium text-foreground">{booking.confirmationNumber}</p>
                          <p className="text-xs text-muted-foreground md:hidden">{booking.fullName}</p>
                        </td>
                        <td className="px-4 py-4 hidden md:table-cell">
                          <p className="font-medium text-foreground">{booking.fullName}</p>
                          <p className="text-sm text-muted-foreground">{booking.email}</p>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            <div>
                              <p className="text-sm font-medium text-foreground">
                                {formatDate(booking.scheduledDate)}
                              </p>
                              <p className="text-xs text-muted-foreground">{booking.scheduledTime}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 hidden lg:table-cell">
                          <div className="flex flex-wrap gap-1">
                            {getItemsList(booking).map((item, idx) => (
                              <span
                                key={idx}
                                className="inline-block px-2 py-0.5 bg-muted rounded text-xs text-muted-foreground"
                              >
                                {item}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-4">{getStatusBadge(booking.status)}</td>
                        <td className="px-4 py-4 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedBooking(booking)}
                            data-testid={`button-view-${booking.confirmationNumber}`}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredBookings.length === 0 && !isLoading && (
                <div className="p-12 text-center">
                  <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No bookings found</p>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {selectedBooking && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-foreground">Booking Details</h2>
                <p className="text-sm text-muted-foreground font-mono">{selectedBooking.confirmationNumber}</p>
              </div>
              {getStatusBadge(selectedBooking.status)}
            </div>
            <div className="p-6 space-y-5">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Customer</p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span className="text-foreground">{selectedBooking.fullName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <span className="text-foreground">{selectedBooking.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span className="text-foreground">{selectedBooking.phone}</span>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Pickup Address</p>
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-foreground">{selectedBooking.address1}</p>
                    {selectedBooking.address2 && <p className="text-foreground">{selectedBooking.address2}</p>}
                    <p className="text-foreground">
                      {selectedBooking.city}, {selectedBooking.state} {selectedBooking.zip}
                    </p>
                    {selectedBooking.instructions && (
                      <p className="text-sm text-muted-foreground mt-1">Note: {selectedBooking.instructions}</p>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Scheduled</p>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span className="text-foreground">{formatDate(selectedBooking.scheduledDate)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span className="text-foreground">{selectedBooking.scheduledTime}</span>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Items</p>
                <div className="flex flex-wrap gap-2">
                  {getItemsList(selectedBooking).map((item, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-muted rounded-lg text-sm text-foreground"
                    >
                      <Package className="w-3 h-3" />
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Payment</p>
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-primary" />
                  <span className="text-lg font-bold text-foreground">${selectedBooking.amount}.00</span>
                  <span className="text-sm text-muted-foreground">paid</span>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-border flex gap-3">
              {selectedBooking.status === "upcoming" && (
                <>
                  <Button 
                    className="flex-1" 
                    onClick={() => handleStatusUpdate(selectedBooking.id, "completed")}
                    disabled={updateStatus.isPending}
                    data-testid="button-mark-complete"
                  >
                    {updateStatus.isPending ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <CheckCircle className="w-4 h-4 mr-2" />
                    )}
                    Mark Complete
                  </Button>
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => handleStatusUpdate(selectedBooking.id, "cancelled")}
                    disabled={updateStatus.isPending}
                    data-testid="button-cancel-booking"
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                </>
              )}
              <Button
                variant="ghost"
                onClick={() => setSelectedBooking(null)}
                className={selectedBooking.status !== "upcoming" ? "flex-1" : ""}
                data-testid="button-close-modal"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
