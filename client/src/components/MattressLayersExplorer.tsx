import { useState, type KeyboardEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import mattressImage from "@assets/mrc/mattress_layers.png";
import foundationImage from "@assets/mrc/foundation_layers.png";

interface LayerData {
  id: string;
  name: string;
  altName?: string;
  composition: string;
  reuse: string;
  challenges: string;
  top: number;
  height: number;
}

const mattressLayers: LayerData[] = [
  {
    id: "quilt-panels",
    name: "Quilt Panels",
    top: 0,
    height: 14,
    composition: "The outermost decorative layer of a quilt panel is the \"ticking\" which may be constructed from different kinds of fibers, including cotton, rayon, polyester, etc. The ticking is often quilted or otherwise attached to layers of other materials, including foam, cotton, polyester fiber or other fabrics.",
    reuse: "Shredded and used as a component in carpet padding.",
    challenges: "Multi-layered construction that contains different material types. Visually contaminated quilt is commonly landfilled."
  },
  {
    id: "memory-foam",
    name: "Memory foam",
    top: 14,
    height: 12,
    composition: "A type of polyurethane foam layer commonly found in newer construction mattresses",
    reuse: "Shredded and blended into carpet padding",
    challenges: "Memory foam has unique physical properties and are by design, less resilient than other polyurethane foams. Some carpet padding manufacturers consider memory foam to be a contaminant when blended with other materials, however some carpet pad is constructed from 100% memory foam."
  },
  {
    id: "polyurethane-foam",
    name: "Polyurethane foam",
    altName: "or Latex Foam",
    top: 26,
    height: 18,
    composition: "Polyurethane foam: Polyurethane is the most common type of mattress foam.\n\nLatex Foam: Latex foam is produced from natural latex rubber, synthetic or a blend of both.",
    reuse: "Shredded and blended into carpet padding.",
    challenges: "Polyurethane foam: Clean polyurethane foam is highly valued by carpet padding manufacturers where post-consumer mattress foam is blended with post-industrial scrap foam.\n\nLatex Foam: Natural, synthetic and blended latex foams are not visually distinguishable. Some scrap foam buyers consider latex foam to be a contaminant and a fire hazard at higher temperatures."
  },
  {
    id: "fibers",
    name: "Fibers",
    altName: "or Cotton",
    top: 44,
    height: 10,
    composition: "Fibers: Resilient mattress layers that may consist of coconut fibers, polyester, wool, horsehair or other materials.\n\nCotton: Gin mote cotton is a byproduct of the cotton industry. These are short cotton fibers that may be attached to very small seeds or stems.",
    reuse: "Fibers: Limited uses, typically landfilled.\n\nCotton: Limited use, currently blended with other materials into insulation products.",
    challenges: "Fibers: Limited volumes of these materials make accumulating a sufficient amount difficult to market to potential buyers.\n\nCotton: Limited end markets."
  },
  {
    id: "shoddy-felt",
    name: "Shoddy Felt",
    top: 54,
    height: 8,
    composition: "A common barrier layer separating coils from foam comfort layers. Constructed of mixed post-industrial fabrics that have been shredded and bonded forming a dense felt like layer.",
    reuse: "Limited applications",
    challenges: "Shoddy felt has already been recycled once. The short fiber construction and mixed composition limits use in secondary markets."
  },
  {
    id: "coils",
    name: "Pocketed Coils",
    altName: "or Bonnell Coils",
    top: 62,
    height: 28,
    composition: "Pocketed Coils: Individual high carbon steel coil springs, typically encased in polypropylene fabric sleeve.\n\nBonnell Coils: Hourglass shaped continuous coil layer; common in older construction mattresses. The metal is very hard and has a high carbon content.",
    reuse: "Pocketed Coils: When mechanically separated, strong market exists for scrap ferrous steel and polypropylene.\n\nBonnell Coils: Strong markets exists for scrap ferrous steel.",
    challenges: "Pocketed Coils: Must separate the steel from the polypropylene using shredders or other means.\n\nBonnell Coils: High value for steel is only achieved when shredded or compressed per secondary market buyer specifications."
  },
  {
    id: "bottom-layer",
    name: "Bottom layer",
    top: 90,
    height: 10,
    composition: "Flippable mattress will have same construction as the top quilt panel. Single sided mattresses may have cotton, polyester or mixed woven ticking as the bottom layer",
    reuse: "Limited, some blended into carpet padding",
    challenges: "There are few markets for textiles"
  }
];

const foundationLayers: LayerData[] = [
  {
    id: "top-layer",
    name: "Top Layer",
    top: 0,
    height: 12,
    composition: "The top layer is typically a woven decorative fabric constructed of cotton, polyester or a blend of fibers that is quilted together with a resilient layer to isolate and protect the mattress from the wood foundation structure.",
    reuse: "Limited use, some may be shredded and blended into carpet padding applications",
    challenges: "Lack consistent materials; few markets for textiles."
  },
  {
    id: "foundation-shoddy",
    name: "Shoddy Felt",
    top: 12,
    height: 10,
    composition: "A common barrier layer separating coils from foam comfort layers. Constructed of mixed post-industrial fabrics that have been shredded and bonded forming a dense felt like layer.",
    reuse: "Limited applications",
    challenges: "Shoddy felt has already been recycled once. The short fiber construction and mixed composition limits use in secondary markets."
  },
  {
    id: "foundation-springs",
    name: "Foundation Springs",
    top: 22,
    height: 25,
    composition: "Typically constructed of a lower hardness and lower carbon steel than mattress springs.",
    reuse: "Strong markets exists for scrap ferrous steel",
    challenges: "Requires separation of steel from the wood structure. High value for steel is only achieved when shredded or compressed per secondary market buyer specifications."
  },
  {
    id: "wood-frame",
    name: "Wood frame",
    top: 47,
    height: 40,
    composition: "Constructed of soft wood, typically Canadian pine",
    reuse: "Mulch, fuel pellets, biomass fuel, reconstructed into shipping pallets",
    challenges: "Must separate the wood from the steel frame. Certain markets intolerant of nails, staples or fabric contamination."
  },
  {
    id: "foundation-bottom",
    name: "Bottom layer",
    top: 87,
    height: 13,
    composition: "Polyester, polypropylene or similar non-woven fabric",
    reuse: "Markets exist for polyester and polypropylene if material type is known",
    challenges: "Requires clean separation of fabric for resale in secondary markets"
  }
];

interface ImageMapProps {
  layers: LayerData[];
  selectedLayer: LayerData | null;
  focusedLayerId: string | null;
  onSelectLayer: (layer: LayerData) => void;
  onFocus: (id: string) => void;
  onBlur: () => void;
  imageSrc: string;
  type: "mattress" | "foundation";
}

function ImageMap({ layers, selectedLayer, focusedLayerId, onSelectLayer, onFocus, onBlur, imageSrc, type }: ImageMapProps) {
  return (
    <div className="relative w-full max-w-sm mx-auto">
      <img 
        src={imageSrc} 
        alt={`${type === "mattress" ? "Mattress" : "Foundation"} cross-section showing recyclable components`}
        className="w-full h-auto"
      />
      <div className="absolute inset-0">
        {layers.map((layer) => {
          const isSelected = selectedLayer?.id === layer.id;
          const isFocused = focusedLayerId === layer.id;
          const isHighlighted = isSelected || isFocused;
          
          const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectLayer(layer);
            }
          };
          
          return (
            <button
              key={layer.id}
              type="button"
              tabIndex={0}
              aria-label={`${layer.name}${layer.altName ? ` ${layer.altName}` : ''} layer. Click to learn about its materials and recycling.`}
              aria-pressed={isSelected}
              onClick={() => onSelectLayer(layer)}
              onKeyDown={handleKeyDown}
              onFocus={() => onFocus(layer.id)}
              onBlur={onBlur}
              className={`absolute left-0 right-0 cursor-pointer transition-all duration-200 focus:outline-none ${
                isHighlighted 
                  ? 'bg-primary/20 ring-2 ring-primary ring-inset' 
                  : 'hover:bg-primary/10'
              }`}
              style={{
                top: `${layer.top}%`,
                height: `${layer.height}%`,
              }}
              data-testid={`layer-${layer.id}`}
            >
              <span className="sr-only">{layer.name}{layer.altName ? ` ${layer.altName}` : ''}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function MattressLayersExplorer() {
  const [selectedLayer, setSelectedLayer] = useState<LayerData | null>(null);
  const [focusedLayerId, setFocusedLayerId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"mattress" | "foundation">("mattress");

  const handleTabChange = (value: string) => {
    setActiveTab(value as "mattress" | "foundation");
    setSelectedLayer(null);
  };

  return (
    <div className="relative" data-testid="mattress-layers-explorer">
      <div className="text-center mb-8">
        <h3 className="font-display font-bold text-2xl md:text-3xl text-primary mb-2">
          Recycled Mattresses Contain Valuable Materials
        </h3>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Explore how mattress and foundation components can be recycled into new consumer and industrial products
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8">
          <TabsTrigger value="mattress" data-testid="tab-mattress">Mattresses</TabsTrigger>
          <TabsTrigger value="foundation" data-testid="tab-foundation">Foundations</TabsTrigger>
        </TabsList>

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <div className="relative flex-1 w-full lg:max-w-md">
            <TabsContent value="mattress" className="mt-0">
              <ImageMap
                layers={mattressLayers}
                selectedLayer={selectedLayer}
                focusedLayerId={focusedLayerId}
                onSelectLayer={setSelectedLayer}
                onFocus={setFocusedLayerId}
                onBlur={() => setFocusedLayerId(null)}
                imageSrc={mattressImage}
                type="mattress"
              />
            </TabsContent>
            <TabsContent value="foundation" className="mt-0">
              <ImageMap
                layers={foundationLayers}
                selectedLayer={selectedLayer}
                focusedLayerId={focusedLayerId}
                onSelectLayer={setSelectedLayer}
                onFocus={setFocusedLayerId}
                onBlur={() => setFocusedLayerId(null)}
                imageSrc={foundationImage}
                type="foundation"
              />
            </TabsContent>
            <p className="text-center text-sm text-muted-foreground mt-4">
              Click on a component to learn more.
            </p>
          </div>

          <AnimatePresence mode="wait">
            {selectedLayer ? (
              <motion.div
                key={selectedLayer.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1 bg-white dark:bg-card rounded-xl border border-border shadow-lg p-6 relative"
                data-testid="layer-detail-panel"
              >
                <button
                  onClick={() => setSelectedLayer(null)}
                  className="absolute top-4 right-4 p-2 rounded-full hover-elevate transition-colors"
                  aria-label="Close details"
                  data-testid="button-close-layer-detail"
                >
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>

                <div className="mb-4">
                  <h4 className="font-display font-bold text-xl text-primary">
                    {selectedLayer.name}
                  </h4>
                  {selectedLayer.altName && (
                    <p className="text-sm text-muted-foreground italic">{selectedLayer.altName}</p>
                  )}
                </div>

                <div className="space-y-5">
                  <div>
                    <p className="font-semibold text-sm text-primary mb-1">Composition:</p>
                    <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{selectedLayer.composition}</p>
                  </div>

                  <div>
                    <p className="font-semibold text-sm text-green-700 dark:text-green-500 mb-1">Current re-use:</p>
                    <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{selectedLayer.reuse}</p>
                  </div>

                  <div>
                    <p className="font-semibold text-sm text-amber-600 dark:text-amber-500 mb-1">Challenges:</p>
                    <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{selectedLayer.challenges}</p>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 bg-secondary/30 dark:bg-secondary/10 rounded-xl border border-secondary p-8 flex flex-col items-center justify-center text-center min-h-[300px]"
              >
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <svg viewBox="0 0 24 24" className="w-10 h-10 text-primary" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M15 15l6 6m-11-4a7 7 0 110-14 7 7 0 010 14z" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <p className="text-muted-foreground max-w-xs">
                  Click on any layer in the {activeTab} diagram to learn about its materials and recycling process.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Tabs>

      <div className="mt-10 p-5 bg-primary/5 rounded-xl border border-primary/20 text-center">
        <p className="text-primary font-medium">
          More than <strong className="text-accent text-lg">75%</strong> of a mattress can be recycled into other products, diverting valuable resources from local landfills.
        </p>
      </div>
    </div>
  );
}
