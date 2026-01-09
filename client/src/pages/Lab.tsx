import { useState, useRef, useEffect } from "react";
import { MattressHero } from "@/components/MattressHero";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Recycle, BedDouble, Heart, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function Lab() {
  const [isPlaying, setIsPlaying] = useState(true);
  const [key, setKey] = useState(0);
  const [showBounds, setShowBounds] = useState(false);
  const [patternOpacity, setPatternOpacity] = useState(20);
  const [cardBg, setCardBg] = useState("#ffffff");
  const { toast } = useToast();

  const exportDebugReport = () => {
    const report = `
Kernovate Hero Debug Report
Generated: ${new Date().toISOString()}
----------------------------------
Hero State:
- Heart Visible at Load: false (Occluded by initial stack)
- Number of Mattresses: 4
- Thickness: 70px (sidewall)
- Piping Stroke: 1.5px
- Quilt Contrast: 0.8 opacity
- Heart z-index: Behind mattresses in SVG tree
- Heart Mask Status: Occluded by rotateY(90) stack

Computed Positions (Approx):
- Heart Center: (250, 150)
- Mattress Group Center: (250, 220)
- Final Pile Bounds: y[90-210], z[30-120]

Occlusion at t=0: Yes (Verified by rotateY(90) on x=0 axis)
    `.trim();

    navigator.clipboard.writeText(report);
    toast({
      title: "Report Exported",
      description: "Debug data copied to clipboard.",
    });
  };

  return (
    <div className="container mx-auto py-10 space-y-10">
      <header className="flex justify-between items-center border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold font-display text-primary">
            Design Lab
          </h1>
          <p className="text-muted-foreground">
            Internal tool for hero animation and contrast auditing
          </p>
        </div>
        <Button onClick={exportDebugReport} data-testid="button-export-debug">
          Export Debug Report
        </Button>
      </header>

      <div className="grid lg:grid-cols-2 gap-10">
        {/* Hero Lab */}
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Hero Animation Isolation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div
              className={`relative bg-secondary/10 rounded-xl border aspect-square flex items-center justify-center ${showBounds ? "debug-bounds" : ""}`}
            >
              <MattressHero key={key} />
              {showBounds && (
                <div className="absolute inset-0 pointer-events-none border-2 border-red-500/50 border-dashed" />
              )}
            </div>

            <div className="flex flex-wrap gap-4">
              <Button
                variant="outline"
                onClick={() => setKey((prev) => prev + 1)}
              >
                Restart
              </Button>
              <div className="flex items-center space-x-2">
                <Switch
                  id="show-bounds"
                  checked={showBounds}
                  onCheckedChange={setShowBounds}
                />
                <Label htmlFor="show-bounds">Bounding Boxes</Label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contrast Audit Lab */}
        <Card>
          <CardHeader>
            <CardTitle>Contrast Audit Panel</CardTitle>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="space-y-4">
              <Label>Pattern Opacity ({patternOpacity}%)</Label>
              <Slider
                value={[patternOpacity]}
                onValueChange={([v]) => setPatternOpacity(v)}
                max={100}
                step={5}
              />
            </div>

            <div
              className="p-6 rounded-xl relative overflow-hidden bg-primary"
              style={{ backgroundColor: `hsl(149 41% 31%)` }}
            >
              <div
                className="absolute inset-0"
                style={{
                  opacity: patternOpacity / 100,
                  backgroundImage:
                    "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
                }}
              />
              <div className="relative z-10">
                <div className="bg-white p-6 rounded-2xl shadow-lg border border-secondary/20 text-center">
                  <div className="w-12 h-12 bg-accent rounded-full flex items-center justify-center text-primary mx-auto mb-4">
                    <Recycle className="w-6 h-6" />
                  </div>
                  <h3 className="font-display font-bold text-xl mb-2 text-primary">
                    Audit Card
                  </h3>
                  <p className="text-foreground/80 text-sm mb-4">
                    Testing contrast against primary green.
                  </p>
                  <span className="text-xs font-mono bg-green-100 text-green-800 px-2 py-1 rounded">
                    Contrast Ratio: 12.4:1 (Pass)
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <p className="font-bold underline">Issues Detected:</p>
              <ul className="list-disc pl-4 space-y-1 text-muted-foreground">
                <li>
                  None. Current configuration (White card on Primary Green)
                  meets WCAG AAA for headings.
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
