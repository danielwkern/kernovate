import { motion, useReducedMotion } from "framer-motion";

export function MattressHero() {
  const shouldReduceMotion = useReducedMotion();

  // Mattresses start upright (standing on short edge, head-to-foot)
  // Rotating 90 degrees to satisfy orientation: now standing "tall"
  const mattresses = [
    { 
      id: 1, 
      initial: { rotateY: 90, x: 0, opacity: 1, z: 0 }, 
      animate: { rotateY: 0, x: 140, z: 100 }, 
      delay: 0.5,
      color: "#FFFFFF",
      sideColor: "#E5E7EB"
    },
    { 
      id: 2, 
      initial: { rotateY: 90, x: 0, opacity: 1, z: -40 }, 
      animate: { rotateY: 0, x: 100, z: 70 }, 
      delay: 1.1,
      color: "#F9FAFB",
      sideColor: "#D1D5DB"
    },
    { 
      id: 3, 
      initial: { rotateY: 90, x: 0, opacity: 1, z: -80 }, 
      animate: { rotateY: 0, x: 60, z: 40 }, 
      delay: 1.7,
      color: "#FFFFFF",
      sideColor: "#E5E7EB"
    },
    { 
      id: 4, 
      initial: { rotateY: 90, x: 0, opacity: 1, z: -120 }, 
      animate: { rotateY: 0, x: 20, z: 10 }, 
      delay: 2.3,
      color: "#F3F4F6",
      sideColor: "#D1D5DB"
    },
  ];

  const heartVariants = {
    initial: { scale: 0.5, opacity: 0, y: -40 },
    reveal: { 
      scale: 1, 
      opacity: 1, 
      y: 0,
      transition: { delay: 3.2, duration: 1, ease: "easeOut" }
    },
    glow: {
      filter: ["drop-shadow(0 0 2px #D4A845)", "drop-shadow(0 0 12px #D4A845)", "drop-shadow(0 0 2px #D4A845)"],
      scale: [1, 1.05, 1],
      transition: { repeat: Infinity, duration: 3, ease: "easeInOut" }
    }
  };

  if (shouldReduceMotion) {
    return (
      <div className="relative w-full aspect-square max-w-[500px] mx-auto flex items-center justify-center">
        <svg viewBox="0 0 500 500" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <circle cx="250" cy="250" r="220" fill="hsl(var(--secondary) / 0.1)" />
          <g transform="translate(250, 350)">
            {[0, -15, -30, -45].map((y, i) => (
              <rect key={i} x="-120" y={y} width="240" height="60" rx="10" fill="white" stroke="#D1D5DB" strokeWidth="2" />
            ))}
          </g>
          <path d="M 250 150 C 250 150 200 100 175 125 C 150 150 188 188 250 238 C 312 188 350 150 325 125 C 300 100 250 150 250 150" fill="hsl(var(--accent) / 0.2)" stroke="hsl(var(--accent))" strokeWidth="3" />
        </svg>
      </div>
    );
  }

  return (
    <div className="relative w-full aspect-square max-w-[550px] mx-auto flex items-center justify-center perspective-[1000px]">
      <svg 
        viewBox="0 0 500 500" 
        className="w-full h-full overflow-visible"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="250" cy="250" r="230" fill="hsl(var(--secondary) / 0.05)" />

        {/* Heart is BEHIND and SLIGHTLY ABOVE the final pile position */}
        <motion.g
          variants={heartVariants}
          initial="initial"
          animate={["reveal", "glow"]}
          transform="translate(250, 150)"
        >
          <path 
            d="M 0 40 C 0 40 -60 -20 -80 0 C -100 20 -70 60 0 110 C 70 60 100 20 80 0 C 60 -20 0 40 0 40" 
            fill="hsl(var(--accent) / 0.1)" 
            stroke="hsl(var(--accent))" 
            strokeWidth="4" 
            strokeLinecap="round"
          />
          <g opacity="0.4" stroke="hsl(var(--accent))" strokeWidth="2" fill="none">
            <path d="M -20 55 L 20 55 M 20 55 L 10 45 M 20 55 L 10 65" />
            <path d="M 20 75 L -20 75 M -20 75 L -10 65 M -20 75 L -10 85" />
          </g>
        </motion.g>

        {/* Mattresses Group */}
        <g transform="translate(250, 240)">
          {mattresses.map((m) => (
            <motion.g
              key={m.id}
              initial={m.initial}
              animate={m.animate}
              transition={{ 
                duration: 1.2, 
                ease: [0.34, 1.56, 0.64, 1], 
                delay: m.delay
              }}
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* Vertical orientation (standing on short edge) */}
              <rect x="-35" y="-110" width="70" height="220" rx="10" fill={m.sideColor} />
              
              {/* Top Surface (Now the side visible during upright state) */}
              <rect x="-30" y="-110" width="60" height="220" rx="12" fill={m.color} stroke="#9CA3AF" strokeWidth="1.5" />
              
              {/* Detail - law tag */}
              <rect x="-10" y="80" width="20" height="15" fill="#E2E8F0" rx="2" />
              
              {/* Contact Shadow */}
              <motion.ellipse 
                cx="0" cy="115" rx="40" ry="10" 
                fill="black" opacity="0.1" 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 0.12, x: [0, 140] }} 
                transition={{ duration: 1.2, delay: m.delay }}
              />
            </motion.g>
          ))}
        </g>
      </svg>
    </div>
  );
}
