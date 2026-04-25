import { Truck, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function PickupsTab() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Truck className="w-6 h-6 text-orange-500" />
        <div>
          <h2 className="text-2xl font-semibold">Pickups</h2>
          <p className="text-sm text-muted-foreground">
            Schedule a mattress recycling pickup from a phone call, soft-block form, walk-in, or referral.
          </p>
        </div>
      </div>

      <Card className="max-w-3xl">
        <CardContent className="pt-6 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b">
            <h3 className="text-lg font-medium">New pickup</h3>
            <Select defaultValue="phone">
              <SelectTrigger className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="phone">Phone call</SelectItem>
                <SelectItem value="soft_block_form">Soft-block form</SelectItem>
                <SelectItem value="walk_in">Walk-in</SelectItem>
                <SelectItem value="referral">Referral</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <section className="space-y-2">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Customer</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <Input placeholder="Full name" />
              <Input type="tel" placeholder="Phone" />
            </div>
            <Input type="email" placeholder="Email (optional)" />
          </section>

          <section className="space-y-2">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Pickup address</Label>
            <Input placeholder="Street address" />
            <Input placeholder="Apartment / suite / unit (optional)" />
            <div className="grid grid-cols-12 gap-2">
              <Input className="col-span-7" placeholder="City" />
              <Input className="col-span-2" defaultValue="IL" />
              <Input className="col-span-3" placeholder="ZIP" />
            </div>
            <div className="rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 px-3 py-2 text-sm text-amber-900 dark:text-amber-200 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-current" />
              Service area check appears here once ZIP is entered
            </div>
          </section>

          <section className="space-y-2">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Items</Label>
            <div className="grid grid-cols-12 gap-2 items-center">
              <Select defaultValue="mattress">
                <SelectTrigger className="col-span-4">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mattress">Mattress</SelectItem>
                  <SelectItem value="box_spring">Box spring</SelectItem>
                  <SelectItem value="foundation">Foundation</SelectItem>
                  <SelectItem value="frame">Frame</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              <Select defaultValue="queen">
                <SelectTrigger className="col-span-3">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="twin">Twin</SelectItem>
                  <SelectItem value="twin_xl">Twin XL</SelectItem>
                  <SelectItem value="full">Full</SelectItem>
                  <SelectItem value="queen">Queen</SelectItem>
                  <SelectItem value="king">King</SelectItem>
                  <SelectItem value="cal_king">Cal King</SelectItem>
                  <SelectItem value="crib">Crib</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              <Input className="col-span-4" placeholder="Notes (optional)" />
              <Button variant="ghost" size="icon" className="col-span-1">
                <X className="w-4 h-4" />
              </Button>
            </div>
            <Button variant="outline" className="w-full">+ Add item</Button>
          </section>

          <section className="space-y-2">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Schedule</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <Input type="date" />
              <Select defaultValue="anytime">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="anytime">Anytime</SelectItem>
                  <SelectItem value="morning">Morning (8a–12p)</SelectItem>
                  <SelectItem value="afternoon">Afternoon (12p–5p)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Textarea placeholder="Pickup notes — gate codes, access instructions, etc. (optional)" rows={2} />
          </section>

          <section className="space-y-2">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Pricing</Label>
            <div className="rounded-md bg-muted/50 px-4 py-3 space-y-1 text-sm">
              <div className="grid grid-cols-2 gap-2 items-center">
                <span className="text-muted-foreground">Base fee</span>
                <Input type="number" step="0.01" defaultValue="40.00" className="text-right" />
              </div>
              <div className="grid grid-cols-2 gap-2 items-center">
                <span className="text-muted-foreground">Distance fee</span>
                <Input type="number" step="0.01" defaultValue="0.00" className="text-right" />
              </div>
              <div className="grid grid-cols-2 gap-2 items-center">
                <span className="text-muted-foreground">Extras</span>
                <Input type="number" step="0.01" defaultValue="0.00" className="text-right" />
              </div>
              <div className="flex justify-between pt-2 mt-2 border-t font-medium">
                <span>Total</span>
                <span>$40.00</span>
              </div>
            </div>
          </section>

          <section className="space-y-2">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Payment method</Label>
            <RadioGroup defaultValue="cash_on_pickup" className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <Label className="flex items-center gap-2 rounded-md border px-3 py-2 cursor-pointer has-[[data-state=checked]]:bg-muted has-[[data-state=checked]]:border-foreground/30">
                <RadioGroupItem value="stripe_link" />
                Stripe link (text/email)
              </Label>
              <Label className="flex items-center gap-2 rounded-md border px-3 py-2 cursor-pointer has-[[data-state=checked]]:bg-muted has-[[data-state=checked]]:border-foreground/30">
                <RadioGroupItem value="cash_on_pickup" />
                Cash on pickup
              </Label>
              <Label className="flex items-center gap-2 rounded-md border px-3 py-2 cursor-pointer has-[[data-state=checked]]:bg-muted has-[[data-state=checked]]:border-foreground/30">
                <RadioGroupItem value="invoice" />
                Invoice
              </Label>
              <Label className="flex items-center gap-2 rounded-md border px-3 py-2 cursor-pointer has-[[data-state=checked]]:bg-muted has-[[data-state=checked]]:border-foreground/30">
                <RadioGroupItem value="waived" />
                Waived
              </Label>
            </RadioGroup>
          </section>

          <section className="space-y-2">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Send confirmation via</Label>
            <div className="flex gap-6">
              <Label className="flex items-center gap-2 cursor-pointer">
                <Checkbox /> Email
              </Label>
              <Label className="flex items-center gap-2 cursor-pointer">
                <Checkbox defaultChecked /> SMS
              </Label>
            </div>
          </section>

          <section className="space-y-2">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Internal notes</Label>
            <Textarea placeholder="Staff-only notes (not sent to customer)" rows={2} />
          </section>

          <div className="flex gap-2 pt-2">
            <Button className="flex-1">Schedule pickup</Button>
            <Button variant="outline">Cancel</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
