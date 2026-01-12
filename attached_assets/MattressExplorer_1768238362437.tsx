import { useState } from "react";
import { X, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

export const MRC_WHY_RECYCLE_URL = "https://mattressrecyclingcouncil.org";

interface MaterialInfo {
  id: string;
  name: string;
  description: string;
  recyclability: string;
  color: string;
}

const MATERIALS: MaterialInfo[] = [
  {
    id: "foam",
    name: "Foam",
    description: "Memory foam, polyurethane foam, and latex foam make up the comfort layers of most mattresses.",
    recyclability: "Foam can be shredded and repurposed into carpet padding, pet beds, packaging materials, and sports equipment cushioning.",
    color: "hsl(45 80% 65%)",
  },
  {
    id: "springs",
    name: "Steel Springs",
    description: "The innerspring coil system provides support and is made from high-quality steel.",
    recyclability: "Steel is 100% recyclable and can be melted down to create new steel products like car parts, appliances, and construction materials.",
    color: "hsl(220 15% 55%)",
  },
  {
    id: "wood",
    name: "Wood Frame",
    description: "Box springs and foundations contain wooden frames that provide structural support.",
    recyclability: "Wood can be chipped for mulch, composted, or repurposed into engineered wood products and biomass fuel.",
    color: "hsl(30 50% 45%)",
  },
  {
    id: "fabric",
    name: "Fabric & Textiles",
    description: "The outer covering includes quilted fabric, cotton, polyester, and other textiles.",
    recyclability: "Textiles are cleaned and shredded for use in insulation, industrial rags, and fiber-based products.",
    color: "hsl(200 40% 60%)",
  },
  {
    id: "fiber",
    name: "Natural Fibers",
    description: "Cotton, wool, and other natural fibers are used in padding and comfort layers.",
    recyclability: "Natural fibers can be processed into insulation materials, acoustic panels, and agricultural applications.",
    color: "hsl(90 30% 55%)",
  },
];

export default function MattressExplorer() {
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialInfo | null>(null);
  const [hoveredMaterial, setHoveredMaterial] = useState<string | null>(null);

  return (
    <div className="relative">
      <div className="grid lg:grid-cols-2 gap-8 items-center">
        <div className="relative">
          <svg
            viewBox="0 0 400 300"
            className="w-full max-w-lg mx-auto"
            style={{ filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.1))" }}
          >
            <defs>
              <linearGradient id="mattressGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="hsl(0 0% 95%)" />
                <stop offset="100%" stopColor="hsl(0 0% 88%)" />
              </linearGradient>
              <linearGradient id="boxspringGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="hsl(30 20% 75%)" />
                <stop offset="100%" stopColor="hsl(30 25% 65%)" />
              </linearGradient>
            </defs>

            <rect x="30" y="180" width="340" height="90" rx="4" fill="url(#boxspringGradient)" stroke="hsl(30 30% 50%)" strokeWidth="2" />
            
            <g className="wood-frame">
              <rect x="40" y="240" width="320" height="20" fill="hsl(30 50% 45%)" rx="2" />
              <line x1="100" y1="190" x2="100" y2="260" stroke="hsl(30 50% 40%)" strokeWidth="8" />
              <line x1="200" y1="190" x2="200" y2="260" stroke="hsl(30 50% 40%)" strokeWidth="8" />
              <line x1="300" y1="190" x2="300" y2="260" stroke="hsl(30 50% 40%)" strokeWidth="8" />
            </g>

            <rect x="30" y="60" width="340" height="115" rx="8" fill="url(#mattressGradient)" stroke="hsl(0 0% 80%)" strokeWidth="2" />

            <rect x="35" y="65" width="330" height="30" rx="4" fill="hsl(200 40% 85%)" opacity="0.8" />

            <rect x="35" y="100" width="330" height="35" rx="4" fill="hsl(45 70% 85%)" opacity="0.9" />

            <g className="springs">
              {[70, 130, 190, 250, 310].map((x, i) => (
                <g key={i}>
                  <ellipse cx={x} cy="155" rx="18" ry="8" fill="none" stroke="hsl(220 15% 55%)" strokeWidth="2" />
                  <path d={`M${x-12} 155 Q${x-12} 140 ${x} 140 Q${x+12} 140 ${x+12} 155`} fill="none" stroke="hsl(220 15% 55%)" strokeWidth="2" />
                </g>
              ))}
            </g>

            <g className="fiber-layer">
              <rect x="35" y="138" width="330" height="10" rx="2" fill="hsl(90 30% 75%)" opacity="0.6" />
            </g>

            <g
              className="hotspot cursor-pointer transition-all duration-200"
              onClick={() => setSelectedMaterial(MATERIALS.find(m => m.id === "fabric") || null)}
              onMouseEnter={() => setHoveredMaterial("fabric")}
              onMouseLeave={() => setHoveredMaterial(null)}
              data-testid="hotspot-fabric"
            >
              <circle cx="350" cy="80" r="14" fill={hoveredMaterial === "fabric" ? "hsl(152 60% 38%)" : "hsl(152 55% 45%)"} className="transition-colors" />
              <circle cx="350" cy="80" r="10" fill="white" />
              <text x="350" y="84" textAnchor="middle" fontSize="12" fontWeight="bold" fill="hsl(152 60% 35%)">1</text>
            </g>

            <g
              className="hotspot cursor-pointer transition-all duration-200"
              onClick={() => setSelectedMaterial(MATERIALS.find(m => m.id === "foam") || null)}
              onMouseEnter={() => setHoveredMaterial("foam")}
              onMouseLeave={() => setHoveredMaterial(null)}
              data-testid="hotspot-foam"
            >
              <circle cx="350" cy="118" r="14" fill={hoveredMaterial === "foam" ? "hsl(152 60% 38%)" : "hsl(152 55% 45%)"} className="transition-colors" />
              <circle cx="350" cy="118" r="10" fill="white" />
              <text x="350" y="122" textAnchor="middle" fontSize="12" fontWeight="bold" fill="hsl(152 60% 35%)">2</text>
            </g>

            <g
              className="hotspot cursor-pointer transition-all duration-200"
              onClick={() => setSelectedMaterial(MATERIALS.find(m => m.id === "fiber") || null)}
              onMouseEnter={() => setHoveredMaterial("fiber")}
              onMouseLeave={() => setHoveredMaterial(null)}
              data-testid="hotspot-fiber"
            >
              <circle cx="350" cy="143" r="14" fill={hoveredMaterial === "fiber" ? "hsl(152 60% 38%)" : "hsl(152 55% 45%)"} className="transition-colors" />
              <circle cx="350" cy="143" r="10" fill="white" />
              <text x="350" y="147" textAnchor="middle" fontSize="12" fontWeight="bold" fill="hsl(152 60% 35%)">3</text>
            </g>

            <g
              className="hotspot cursor-pointer transition-all duration-200"
              onClick={() => setSelectedMaterial(MATERIALS.find(m => m.id === "springs") || null)}
              onMouseEnter={() => setHoveredMaterial("springs")}
              onMouseLeave={() => setHoveredMaterial(null)}
              data-testid="hotspot-springs"
            >
              <circle cx="190" cy="155" r="14" fill={hoveredMaterial === "springs" ? "hsl(152 60% 38%)" : "hsl(152 55% 45%)"} className="transition-colors" />
              <circle cx="190" cy="155" r="10" fill="white" />
              <text x="190" y="159" textAnchor="middle" fontSize="12" fontWeight="bold" fill="hsl(152 60% 35%)">4</text>
            </g>

            <g
              className="hotspot cursor-pointer transition-all duration-200"
              onClick={() => setSelectedMaterial(MATERIALS.find(m => m.id === "wood") || null)}
              onMouseEnter={() => setHoveredMaterial("wood")}
              onMouseLeave={() => setHoveredMaterial(null)}
              data-testid="hotspot-wood"
            >
              <circle cx="200" cy="225" r="14" fill={hoveredMaterial === "wood" ? "hsl(152 60% 38%)" : "hsl(152 55% 45%)"} className="transition-colors" />
              <circle cx="200" cy="225" r="10" fill="white" />
              <text x="200" y="229" textAnchor="middle" fontSize="12" fontWeight="bold" fill="hsl(152 60% 35%)">5</text>
            </g>

            <text x="200" y="25" textAnchor="middle" fontSize="11" fill="hsl(160 10% 45%)" fontWeight="500">MATTRESS</text>
            <text x="200" y="290" textAnchor="middle" fontSize="11" fill="hsl(160 10% 45%)" fontWeight="500">BOX SPRING / FOUNDATION</text>
          </svg>
        </div>

        <div className="space-y-4">
          <p className="text-muted-foreground mb-4">
            Click the numbered hotspots on the diagram to learn about each recyclable component:
          </p>
          <div className="grid grid-cols-1 gap-2">
            {MATERIALS.map((material, index) => (
              <button
                key={material.id}
                onClick={() => setSelectedMaterial(material)}
                onMouseEnter={() => setHoveredMaterial(material.id)}
                onMouseLeave={() => setHoveredMaterial(null)}
                className={`flex items-center gap-3 p-3 rounded-lg border text-left transition-all ${
                  hoveredMaterial === material.id || selectedMaterial?.id === material.id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-muted-foreground"
                }`}
                data-testid={`button-material-${material.id}`}
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                  style={{ backgroundColor: "hsl(152 55% 45%)" }}
                >
                  {index + 1}
                </div>
                <div>
                  <span className="font-medium text-foreground">{material.name}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {selectedMaterial && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedMaterial(null)}
          data-testid="modal-overlay"
        >
          <div
            className="bg-card border border-border rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: selectedMaterial.color }}
                >
                  <span className="text-white font-bold text-lg">
                    {MATERIALS.findIndex(m => m.id === selectedMaterial.id) + 1}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-foreground">{selectedMaterial.name}</h3>
              </div>
              <button
                onClick={() => setSelectedMaterial(null)}
                className="text-muted-foreground hover:text-foreground transition-colors p-1"
                data-testid="button-close-modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                  What is it?
                </h4>
                <p className="text-foreground leading-relaxed">{selectedMaterial.description}</p>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                  How is it recycled?
                </h4>
                <p className="text-foreground leading-relaxed">{selectedMaterial.recyclability}</p>
              </div>
            </div>
            <Button
              onClick={() => setSelectedMaterial(null)}
              className="w-full mt-6 gradient-eco hover:opacity-90"
              data-testid="button-got-it"
            >
              Got it
            </Button>
          </div>
        </div>
      )}

      <div className="mt-8 pt-6 border-t border-border">
        <p className="text-sm text-muted-foreground mb-3">
          Inspired by Mattress Recycling Council educational materials
        </p>
        <a
          href={MRC_WHY_RECYCLE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium transition-colors"
          data-testid="link-mrc-learn-more"
        >
          Learn more
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}