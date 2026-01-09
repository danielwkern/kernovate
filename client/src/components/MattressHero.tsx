import { motion, useReducedMotion } from "framer-motion";

export function MattressHero() {
  const shouldReduceMotion = useReducedMotion();

  // Mattresses start upright (vertical, tall) and fall forward into a pile
  const mattresses = [
    { 
      id: 1, 
      initial: { rotateX: -90, y: 0, opacity: 1, z: 0 }, 
      animate: { rotateX: 0, y: 160, z: 100 }, 
      delay: 0.5,
      color: "#FFFFFF",
      sideColor: "#E5E7EB"
    },
    { 
      id: 2, 
      initial: { rotateX: -90, y: 0, opacity: 1, z: -40 }, 
      animate: { rotateX: 0, y: 140, z: 80 }, 
      delay: 1.1,
      color: "#F9FAFB",
      sideColor: "#D1D5DB"
    },
    { 
      id: 3, 
      initial: { rotateX: -90, y: 0, opacity: 1, z: -80 }, 
      animate: { rotateX: 0, y: 120, z: 60 }, 
      delay: 1.7,
      color: "#FFFFFF",
      sideColor: "#E5E7EB"
    },
    { 
      id: 4, 
      initial: { rotateX: -90, y: 0, opacity: 1, z: -120 }, 
      animate: { rotateX: 0, y: 100, z: 40 }, 
      delay: 2.3,
      color: "#F3F4F6",
      sideColor: "#D1D5DB"
    },
  ];

  const heartVariants = {
    initial: { scale: 0.5, opacity: 0, y: -20 },
    reveal: { 
      scale: 1, 
      opacity: 1, 
      y: 0,
      transition: { delay: 3.2, duration: 1, ease: "easeOut" }
    },
    glow: {
      filter: ["drop-shadow(0 0 2px #C6A64F)", "drop-shadow(0 0 12px #C6A64F)", "drop-shadow(0 0 2px #C6A64F)"],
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
        {/* Environment Decor */}
        <circle cx="250" cy="250" r="230" fill="hsl(var(--secondary) / 0.05)" />

        {/* Occlusion Layer: Heart is BEHIND the stack initial position */}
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
          <g opacity="0.4" stroke="hsl(var(--accent))" strokeWidth="2" fill="none">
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
                duration: 1.2, 
                ease: [0.34, 1.56, 0.64, 1], 
                delay: m.delay,
                y: {
                  type: "spring",
                  stiffness: 200,
                  damping: 15,
                  delay: m.delay
                }
              }}
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* Recognizability: Thickness, Quilting, Piping */}
              {/* Sidewall (Perspective thickness) */}
              <rect x="-110" y="-10" width="220" height="70" rx="8" fill={m.sideColor} />
              
              {/* Top Surface */}
              <rect x="-110" y="-45" width="220" height="90" rx="12" fill={m.color} stroke="#9CA3AF" strokeWidth="1.5" />
              
              {/* Large Diamond Quilt Pattern */}
              <path 
                d="M -80 -25 L 80 -25 M -80 -5 L 80 -5 M -80 15 L 80 15 M -45 -45 L -45 45 M 0 -45 L 0 45 M 45 -45 L 45 45" 
                stroke="#E5E7EB" 
                strokeWidth="2" 
                strokeDasharray="10 5" 
                opacity="0.8"
              />
              
              {/* Perimeter Piping */}
              <rect x="-105" y="-40" width="210" height="80" rx="8" fill="none" stroke="#F3F4F6" strokeWidth="1.5" opacity="0.5" />
              
              {/* Tell Details: Law Tag & Handles */}
              <rect x="75" y="-30" width="22" height="16" fill="#E2E8F0" rx="2" />
              <rect x="78" y="-26" width="16" height="2" fill="#CBD5E1" />
              <rect x="-100" y="-15" width="10" height="30" fill="#CBD5E1" rx="1" opacity="0.4" />
              <rect x="90" y="-15" width="10" height="30" fill="#CBD5E1" rx="1" opacity="0.4" />

              {/* Contact Shadow */}
              <motion.ellipse 
                cx="0" cy="55" rx="110" ry="12" 
                fill="black" opacity="0.1" 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 0.12, y: [0, 160] }} 
                transition={{ duration: 1.2, delay: m.delay }}
              />
            </motion.g>
          ))}
        </g>
      </svg>
    </div>
  );
}
