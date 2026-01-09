import { motion, useReducedMotion } from "framer-motion";

export function MattressHero() {
  const shouldReduceMotion = useReducedMotion();

  const mattresses = [
    { id: 1, initial: { x: -60, y: -40, rotate: -45, opacity: 0 }, animate: { x: 0, y: 0, rotate: 0, opacity: 1 }, delay: 0.5 },
    { id: 2, initial: { x: -40, y: -40, rotate: -45, opacity: 0 }, animate: { x: 0, y: -15, rotate: 0, opacity: 1 }, delay: 1.2 },
    { id: 3, initial: { x: -20, y: -40, rotate: -45, opacity: 0 }, animate: { x: 0, y: -30, rotate: 0, opacity: 1 }, delay: 1.9 },
    { id: 4, initial: { x: 0, y: -40, rotate: -45, opacity: 0 }, animate: { x: 0, y: -45, rotate: 0, opacity: 1 }, delay: 2.6 },
  ];

  const heartVariants = {
    initial: { scale: 0.8, opacity: 0, filter: "blur(10px)" },
    animate: { 
      scale: 1, 
      opacity: 1, 
      filter: "blur(0px)",
      transition: { delay: 3.5, duration: 0.8, ease: "easeOut" }
    },
    glow: {
      filter: ["drop-shadow(0 0 2px hsl(var(--accent)))", "drop-shadow(0 0 8px hsl(var(--accent)))", "drop-shadow(0 0 2px hsl(var(--accent)))"],
      scale: [1, 1.05, 1],
      transition: { repeat: Infinity, duration: 3, ease: "easeInOut" }
    }
  };

  if (shouldReduceMotion) {
    return (
      <div className="relative w-full aspect-square max-w-[500px] mx-auto flex items-center justify-center overflow-hidden">
        <svg viewBox="0 0 400 400" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <circle cx="200" cy="200" r="180" fill="hsl(var(--secondary) / 0.1)" />
          <g transform="translate(200, 300)">
            {[0, -15, -30, -45].map((y, i) => (
              <g key={i} transform={`translate(0, ${y})`}>
                <rect x="-110" y="-25" width="220" height="50" rx="6" fill="white" stroke="hsl(var(--secondary))" strokeWidth="2" />
                <path d="M -90 -10 L 90 -10 M -90 10 L 90 10" stroke="hsl(var(--secondary) / 0.2)" strokeWidth="1" strokeDasharray="4 4" />
              </g>
            ))}
          </g>
          <path d="M 200 120 C 200 120 160 80 140 100 C 120 120 150 150 200 190 C 250 150 280 120 260 100 C 240 80 200 120 200 120" fill="hsl(var(--accent) / 0.2)" stroke="hsl(var(--accent))" strokeWidth="3" />
        </svg>
      </div>
    );
  }

  return (
    <div className="relative w-full aspect-square max-w-[500px] mx-auto flex items-center justify-center overflow-hidden">
      <svg 
        viewBox="0 0 400 400" 
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="200" cy="200" r="180" fill="hsl(var(--secondary) / 0.1)" />
        
        <g transform="translate(200, 300)">
          {mattresses.map((m) => (
            <motion.g
              key={m.id}
              initial={m.initial}
              animate={m.animate}
              transition={{ duration: 1, ease: "easeOut", delay: m.delay }}
            >
              {/* Mattress Detail: Quilting and Piping */}
              <rect x="-110" y="-25" width="220" height="50" rx="6" fill="white" stroke="hsl(var(--secondary))" strokeWidth="2" />
              <rect x="-110" y="-25" width="220" height="50" rx="6" fill="none" stroke="hsl(var(--secondary) / 0.1)" strokeWidth="8" />
              
              {/* Quilting pattern */}
              <path d="M -90 -10 L 90 -10 M -90 10 L 90 10" stroke="hsl(var(--secondary) / 0.2)" strokeWidth="1" strokeDasharray="4 4" />
              <path d="M -60 -25 L -60 25 M 0 -25 L 0 25 M 60 -25 L 60 25" stroke="hsl(var(--secondary) / 0.1)" strokeWidth="1" />
              
              {/* Side detail (tag) */}
              <rect x="80" y="-15" width="15" height="10" fill="hsl(var(--primary) / 0.1)" rx="1" />
            </motion.g>
          ))}
        </g>

        {/* Retro Heart + Recycle Symbol */}
        <motion.g
          variants={heartVariants}
          initial="initial"
          animate={["animate", "glow"]}
        >
          {/* Heart Shape */}
          <path 
            d="M 200 120 C 200 120 160 80 140 100 C 120 120 150 150 200 190 C 250 150 280 120 260 100 C 240 80 200 120 200 120" 
            fill="hsl(var(--accent) / 0.1)" 
            stroke="hsl(var(--accent))" 
            strokeWidth="3" 
            strokeLinecap="round"
          />
          {/* Inner Recycle Arrows inside Heart */}
          <path 
            d="M 185 130 L 215 130 M 215 130 L 205 120 M 215 130 L 205 140" 
            fill="none" 
            stroke="hsl(var(--accent))" 
            strokeWidth="2" 
            opacity="0.6"
          />
          <path 
            d="M 215 150 L 185 150 M 185 150 L 195 140 M 185 150 L 195 160" 
            fill="none" 
            stroke="hsl(var(--accent))" 
            strokeWidth="2" 
            opacity="0.6"
          />
        </motion.g>
      </svg>
    </div>
  );
}
