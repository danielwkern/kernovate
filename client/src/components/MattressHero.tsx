import { motion, useReducedMotion } from "framer-motion";

export function MattressHero() {
  const shouldReduceMotion = useReducedMotion();

  // Mattresses start upright (vertical, tall) on the dock and tip forward/down
  const mattresses = [
    { 
      id: 1, 
      initial: { rotateX: -90, y: -80, opacity: 1, z: 0 }, 
      animate: { rotateX: 0, y: 150, z: 120 }, 
      delay: 0.5,
      color: "#FFFFFF",
      sideColor: "#E5E7EB"
    },
    { 
      id: 2, 
      initial: { rotateX: -90, y: -80, opacity: 1, z: -50 }, 
      animate: { rotateX: 0, y: 130, z: 90 }, 
      delay: 1.2,
      color: "#F9FAFB",
      sideColor: "#D1D5DB"
    },
    { 
      id: 3, 
      initial: { rotateX: -90, y: -80, opacity: 1, z: -100 }, 
      animate: { rotateX: 0, y: 110, z: 60 }, 
      delay: 1.9,
      color: "#FFFFFF",
      sideColor: "#E5E7EB"
    },
    { 
      id: 4, 
      initial: { rotateX: -90, y: -80, opacity: 1, z: -150 }, 
      animate: { rotateX: 0, y: 90, z: 30 }, 
      delay: 2.6,
      color: "#F3F4F6",
      sideColor: "#D1D5DB"
    },
  ];

  const heartVariants = {
    initial: { scale: 0.4, opacity: 0, y: -30 },
    reveal: { 
      scale: 1, 
      opacity: 1, 
      y: 0,
      transition: { delay: 4.0, duration: 1.2, ease: "easeOut" }
    },
    glow: {
      filter: ["drop-shadow(0 0 2px hsl(var(--accent)))", "drop-shadow(0 0 15px hsl(var(--accent)))", "drop-shadow(0 0 2px hsl(var(--accent)))"],
      scale: [1, 1.05, 1],
      transition: { repeat: Infinity, duration: 3, ease: "easeInOut" }
    }
  };

  if (shouldReduceMotion) {
    return (
      <div className="relative w-full aspect-square max-w-[500px] mx-auto flex items-center justify-center">
        <svg viewBox="0 0 500 500" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <circle cx="250" cy="250" r="220" fill="hsl(var(--secondary) / 0.1)" />
          <rect x="50" y="420" width="400" height="30" fill="hsl(var(--secondary) / 0.2)" />
          <g transform="translate(250, 380)">
            {[0, -20, -40, -60].map((y, i) => (
              <rect key={i} x="-110" y={y} width="220" height="70" rx="10" fill="white" stroke="#D1D5DB" strokeWidth="2" />
            ))}
          </g>
          <path d="M 250 160 C 250 160 200 110 175 135 C 150 160 188 198 250 248 C 312 198 350 160 325 135 C 300 110 250 160 250 160" fill="hsl(var(--accent) / 0.2)" stroke="hsl(var(--accent))" strokeWidth="3" />
        </svg>
      </div>
    );
  }

  return (
    <div className="relative w-full aspect-square max-w-[550px] mx-auto flex items-center justify-center perspective-[1200px]">
      <svg 
        viewBox="0 0 500 500" 
        className="w-full h-full overflow-visible"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Environment - Loading Dock Staging */}
        <g opacity="0.15">
          {/* Warehouse Background */}
          <path d="M 50 100 L 50 450 L 450 450 L 450 100" stroke="currentColor" strokeWidth="2" fill="none" />
          <path d="M 50 150 L 450 150 M 50 250 L 450 250" stroke="currentColor" strokeWidth="1" strokeDasharray="10 5" />
          
          {/* Dock Platform Ledge */}
          <rect x="50" y="240" width="400" height="20" fill="currentColor" />
          <path d="M 50 260 L 450 260" stroke="currentColor" strokeWidth="1" />
          {/* Safety Stripes */}
          <g stroke="currentColor" strokeWidth="1" opacity="0.6">
            <line x1="60" y1="260" x2="80" y2="240" />
            <line x1="90" y1="260" x2="110" y2="240" />
            <line x1="120" y1="260" x2="140" y2="240" />
          </g>
          
          {/* Floor Plane */}
          <rect x="50" y="440" width="400" height="10" fill="currentColor" />
        </g>

        {/* Occluded BEDS Heart (Truly behind the initial stack) */}
        <motion.g
          variants={heartVariants}
          initial="initial"
          animate={["reveal", "glow"]}
          transform="translate(250, 180)"
        >
          <path 
            d="M 0 40 C 0 40 -60 -20 -80 0 C -100 20 -70 60 0 110 C 70 60 100 20 80 0 C 60 -20 0 40 0 40" 
            fill="hsl(var(--accent) / 0.1)" 
            stroke="hsl(var(--accent))" 
            strokeWidth="4" 
            strokeLinecap="round"
          />
          <g opacity="0.5" stroke="hsl(var(--accent))" strokeWidth="2" fill="none">
            <path d="M -20 55 L 20 55 M 20 55 L 10 45 M 20 55 L 10 65" />
            <path d="M 20 75 L -20 75 M -20 75 L -10 65 M -20 75 L -10 85" />
          </g>
        </motion.g>

        {/* Mattresses Group */}
        <g transform="translate(250, 220)">
          {mattresses.map((m) => (
            <motion.g
              key={m.id}
              initial={m.initial}
              animate={m.animate}
              transition={{ 
                duration: 1.3, 
                ease: [0.34, 1.56, 0.64, 1], 
                delay: m.delay,
                y: {
                  type: "spring",
                  stiffness: 220,
                  damping: 18,
                  delay: m.delay
                }
              }}
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* Mattress Detail - Tall Perspective */}
              {/* Sidewall thickness */}
              <rect x="-110" y="-10" width="220" height="70" rx="8" fill={m.sideColor} />
              
              {/* Top Quilted Surface */}
              <rect x="-110" y="-45" width="220" height="90" rx="12" fill={m.color} stroke="#9CA3AF" strokeWidth="1.5" />
              
              {/* Large Quilt Pattern */}
              <path 
                d="M -80 -25 L 80 -25 M -80 -5 L 80 -5 M -80 15 L 80 15 M -45 -45 L -45 45 M 0 -45 L 0 45 M 45 -45 L 45 45" 
                stroke="#E5E7EB" 
                strokeWidth="2" 
                strokeDasharray="10 5" 
                opacity="0.7"
              />
              
              {/* Perimeter Piping */}
              <rect x="-105" y="-40" width="210" height="80" rx="8" fill="none" stroke="#F3F4F6" strokeWidth="1.5" opacity="0.4" />
              
              {/* Tell Details: Law Tag & Handles */}
              <rect x="75" y="-30" width="22" height="16" fill="#E2E8F0" rx="2" />
              <rect x="78" y="-26" width="16" height="2" fill="#CBD5E1" />
              <rect x="-100" y="-15" width="10" height="30" fill="#CBD5E1" rx="1" opacity="0.4" /> {/* Handle L */}
              <rect x="90" y="-15" width="10" height="30" fill="#CBD5E1" rx="1" opacity="0.4" /> {/* Handle R */}

              {/* Contact Shadow for Floor landing */}
              <motion.ellipse 
                cx="0" cy="55" rx="110" ry="12" 
                fill="black" opacity="0.1" 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 0.12, y: [0, 210] }} 
                transition={{ duration: 1.3, delay: m.delay }}
              />

              {/* Impact Puff */}
              <motion.g
                initial={{ opacity: 0, scale: 0, y: 50 }}
                animate={{ 
                  opacity: [0, 0.4, 0], 
                  scale: [0.5, 1.8, 2.2],
                  y: [50, 30, 10] 
                }}
                transition={{ 
                  delay: m.delay + 0.9, 
                  duration: 0.7,
                  ease: "easeOut" 
                }}
              >
                <circle cx="-90" cy="0" r="12" fill="#E5E7EB" />
                <circle cx="90" cy="0" r="12" fill="#E5E7EB" />
                <circle cx="0" cy="8" r="10" fill="#E5E7EB" />
              </motion.g>
            </motion.g>
          ))}
        </g>
      </svg>
    </div>
  );
}
