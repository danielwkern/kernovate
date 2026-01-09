import { useState, type KeyboardEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Recycle, AlertTriangle, Package } from "lucide-react";

interface LayerData {
  id: string;
  name: string;
  color: string;
  composition: string;
  reuse: string;
  challenges: string;
}

const mattressLayers: LayerData[] = [
  {
    id: "quilt",
    name: "Quilt Panel (Ticking)",
    color: "#E8E0D5",
    composition: "The outermost decorative layer made from cotton, rayon, polyester, or blended fibers. Often quilted to layers of foam, cotton, or other fabrics.",
    reuse: "Shredded and used as a component in carpet padding.",
    challenges: "Multi-layered construction with different material types. Visually contaminated quilt is commonly landfilled."
  },
  {
    id: "memory-foam",
    name: "Memory Foam",
    color: "#F5E6C8",
    composition: "A type of polyurethane foam layer commonly found in newer mattresses, designed to contour to body shape.",
    reuse: "Shredded and blended into carpet padding.",
    challenges: "Less resilient than other foams. Some carpet padding manufacturers consider it a contaminant when blended."
  },
  {
    id: "poly-foam",
    name: "Polyurethane Foam",
    color: "#FFF8DC",
    composition: "The most common type of mattress foam, providing cushioning and support layers.",
    reuse: "Shredded and blended into carpet padding. Clean foam is highly valued by manufacturers.",
    challenges: "Post-consumer mattress foam is blended with post-industrial scrap foam for carpet padding."
  },
  {
    id: "fibers",
    name: "Fiber Layer",
    color: "#D4C4A8",
    composition: "Resilient layers that may consist of coconut fibers, polyester, wool, horsehair, or cotton.",
    reuse: "Limited uses; some blended into insulation products.",
    challenges: "Limited volumes make it difficult to accumulate enough for viable secondary markets."
  },
  {
    id: "shoddy",
    name: "Shoddy Felt",
    color: "#A0A0A0",
    composition: "A barrier layer separating coils from foam. Made of mixed post-industrial fabrics that have been shredded and bonded.",
    reuse: "Limited applications in secondary markets.",
    challenges: "Already recycled once. Short fiber construction and mixed composition limits further recycling."
  },
  {
    id: "coils",
    name: "Steel Coil Springs",
    color: "#6B7280",
    composition: "High carbon steel coil springs (pocketed or bonnell style) that provide the primary support structure.",
    reuse: "Strong markets exist for scrap ferrous steel. Polypropylene fabric sleeves are also recyclable.",
    challenges: "Must separate steel from fabric. High value only achieved when shredded or compressed to buyer specs."
  },
  {
    id: "bottom",
    name: "Bottom Layer",
    color: "#C9B896",
    composition: "Single-sided mattresses have cotton, polyester, or mixed woven ticking. Flippable mattresses mirror the top quilt panel.",
    reuse: "Limited; some may be shredded and blended into carpet padding.",
    challenges: "Few markets exist for mixed textiles."
  }
];

export function MattressLayersExplorer() {
  const [selectedLayer, setSelectedLayer] = useState<LayerData | null>(null);
  const [focusedLayerId, setFocusedLayerId] = useState<string | null>(null);

  return (
    <div className="relative" data-testid="mattress-layers-explorer">
      <div className="text-center mb-8">
        <h3 className="font-display font-bold text-2xl text-primary mb-2">
          What's Inside a Mattress?
        </h3>
        <p className="text-muted-foreground">
          Click on each layer to discover how it's recycled
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <div className="relative flex-1 max-w-md mx-auto lg:mx-0">
          <svg 
            viewBox="0 0 300 400" 
            className="w-full h-auto drop-shadow-xl"
            aria-label="Interactive mattress cross-section diagram"
          >
            <defs>
              <filter id="layer-shadow" x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.15"/>
              </filter>
            </defs>

            <g filter="url(#layer-shadow)">
              {mattressLayers.map((layer, index) => {
                const yStart = 40 + index * 45;
                const isSelected = selectedLayer?.id === layer.id;
                
                const handleKeyDown = (e: KeyboardEvent<SVGGElement>) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedLayer(layer);
                  }
                };

                const isFocused = focusedLayerId === layer.id;
                const strokeColor = isSelected || isFocused ? "#2F6F4E" : "#00000020";
                const strokeW = isSelected || isFocused ? 3 : 1;
                
                return (
                  <g 
                    key={layer.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${layer.name} layer. Click to learn about its materials and recycling.`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedLayer(layer)}
                    onKeyDown={handleKeyDown}
                    onFocus={() => setFocusedLayerId(layer.id)}
                    onBlur={() => setFocusedLayerId(null)}
                    className="cursor-pointer focus:outline-none"
                    data-testid={`layer-${layer.id}`}
                  >
                    <motion.rect
                      x="30"
                      y={yStart}
                      width="240"
                      height="40"
                      rx="4"
                      fill={layer.color}
                      stroke={strokeColor}
                      strokeWidth={strokeW}
                      whileHover={{ scale: 1.02, x: -3 }}
                      style={{ outline: 'none' }}
                    />
                    <motion.text
                      x="150"
                      y={yStart + 25}
                      textAnchor="middle"
                      className="pointer-events-none text-xs font-semibold fill-gray-700"
                      initial={{ opacity: 0.8 }}
                      whileHover={{ opacity: 1 }}
                    >
                      {layer.name}
                    </motion.text>
                  </g>
                );
              })}
            </g>

            <rect x="25" y="35" width="250" height="325" rx="8" fill="none" stroke="#2F6F4E" strokeWidth="2" strokeDasharray="4 2" opacity="0.3"/>
          </svg>
        </div>

        <AnimatePresence mode="wait">
          {selectedLayer ? (
            <motion.div
              key={selectedLayer.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 bg-white rounded-2xl border border-border shadow-lg p-6 relative"
              data-testid="layer-detail-panel"
            >
              <button
                onClick={() => setSelectedLayer(null)}
                className="absolute top-4 right-4 p-1 rounded-full hover:bg-secondary/50 transition-colors"
                aria-label="Close details"
                data-testid="button-close-layer-detail"
              >
                <X className="w-5 h-5 text-muted-foreground" />
              </button>

              <div 
                className="w-12 h-12 rounded-lg mb-4 border border-border"
                style={{ backgroundColor: selectedLayer.color }}
              />
              
              <h4 className="font-display font-bold text-xl text-primary mb-4">
                {selectedLayer.name}
              </h4>

              <div className="space-y-4">
                <div className="flex gap-3">
                  <Package className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-sm text-primary mb-1">Composition</p>
                    <p className="text-sm text-muted-foreground">{selectedLayer.composition}</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Recycle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-sm text-green-700 mb-1">How It's Recycled</p>
                    <p className="text-sm text-muted-foreground">{selectedLayer.reuse}</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-sm text-amber-600 mb-1">Challenges</p>
                    <p className="text-sm text-muted-foreground">{selectedLayer.challenges}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-1 bg-secondary/20 rounded-2xl border border-secondary p-8 flex flex-col items-center justify-center text-center min-h-[300px]"
            >
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <Recycle className="w-8 h-8 text-primary" />
              </div>
              <p className="text-muted-foreground">
                Click on any layer in the mattress diagram to learn about its materials and recycling process.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-8 p-4 bg-accent/10 rounded-xl border border-accent/20 text-center">
        <p className="text-sm text-primary font-medium">
          Up to <strong className="text-accent">80%</strong> of a mattress can be recycled into new products, keeping valuable materials out of landfills.
        </p>
      </div>
    </div>
  );
}
