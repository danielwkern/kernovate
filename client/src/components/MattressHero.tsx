import { motion, useReducedMotion } from "framer-motion";

export function MattressHero() {
  const shouldReduceMotion = useReducedMotion();

  const mattresses = [
    { 
      id: 1, 
      initial: { rotateX: -90, y: -40, opacity: 1, z: 0 }, 
      animate: { rotateX: 0, y: 100, z: 100 }, 
      delay: 0.5,
      color: "#FFFFFF",
      sideColor: "#E5E7EB"
    },
    { 
      id: 2, 
      initial: { rotateX: -90, y: -40, opacity: 1, z: -40 }, 
      animate: { rotateX: 0, y: 85, z: 80 }, 
      delay: 1.2,
      color: "#F9FAFB",
      sideColor: "#D1D5DB"
    },
    { 
      id: 3, 
      initial: { rotateX: -90, y: -40, opacity: 1, z: -80 }, 
      animate: { rotateX: 0, y: 70, z: 60 }, 
      delay: 1.9,
      color: "#FFFFFF",
      sideColor: "#E5E7EB"
    },
    { 
      id: 4, 
      initial: { rotateX: -90, y: -40, opacity: 1, z: -120 }, 
      animate: { rotateX: 0, y: 55, z: 40 }, 
      delay: 2.6,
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
      transition: { delay: 3.8, duration: 1, ease: "easeOut" }
    },
    glow: {
      filter: ["drop-shadow(0 0 2px hsl(var(--accent)))", "drop-shadow(0 0 12px hsl(var(--accent)))", "drop-shadow(0 0 2px hsl(var(--accent)))"],
      scale: [1, 1.05, 1],
      transition: { repeat: Infinity, duration: 3, ease: "easeInOut" }
    }
  };

  if (shouldReduceMotion) {
    return (
      <div className="relative w-full aspect-square max-w-[500px] mx-auto flex items-center justify-center">
        <svg viewBox="0 0 500 500" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <circle cx="250" cy="250" r="220" fill="hsl(var(--secondary) / 0.1)" />
          <rect x="50" y="400" width="400" height="40" fill="hsl(var(--secondary) / 0.2)" />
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
        <g opacity="0.2">
          <path d="M 50 450 L 450 450 M 80 450 L 80 100 M 420 450 L 420 100" stroke="currentColor" strokeWidth="2" fill="none" />
          <rect x="50" y="240" width="400" height="20" fill="currentColor" />
          <path d="M 50 260 L 450 260" stroke="currentColor" strokeWidth="1" />
          <path d="M 50 450 L 450 450" stroke="currentColor" strokeWidth="4" />
          <path d="M 50 255 L 70 240 M 80 255 L 100 240 M 110 255 L 130 240" stroke="currentColor" strokeWidth="1" opacity="0.5" />
        </g>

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

        <g transform="translate(250, 240)">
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
                  stiffness: 260,
                  damping: 20,
                  delay: m.delay
                }
              }}
              style={{ transformStyle: "preserve-3d" }}
            >
              <rect x="-130" y="-5" width="260" height="50" rx="8" fill={m.sideColor} />
              <rect x="-130" y="-30" width="260" height="65" rx="10" fill={m.color} stroke="#9CA3AF" strokeWidth="1.5" />
              <path 
                d="M -100 -10 L 100 -10 M -100 10 L 100 10 M -60 -30 L -60 35 M 0 -30 L 0 35 M 60 -30 L 60 35" 
                stroke="#E5E7EB" 
                strokeWidth="1.5" 
                strokeDasharray="8 4" 
                opacity="0.8"
              />
              <rect x="-125" y="-25" width="250" height="55" rx="6" fill="none" stroke="#F3F4F6" strokeWidth="1" opacity="0.5" />
              <rect x="90" y="-20" width="25" height="18" fill="#E2E8F0" rx="2" />
              <rect x="94" y="-14" width="16" height="2" fill="#CBD5E1" />
              <rect x="-115" y="-10" width="12" height="25" fill="#CBD5E1" rx="1" opacity="0.3" />
              <rect x="103" y="-10" width="12" height="25" fill="#CBD5E1" rx="1" opacity="0.3" />

              <motion.ellipse 
                cx="0" cy="40" rx="120" ry="10" 
                fill="black" opacity="0.1" 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 0.15, y: [0, 160] }} 
                transition={{ duration: 1.2, delay: m.delay }}
              />

              {/* Impact Dust/Puff */}
              <motion.g
                initial={{ opacity: 0, scale: 0, y: 40 }}
                animate={{ 
                  opacity: [0, 0.4, 0], 
                  scale: [0.5, 1.5, 2],
                  y: [40, 30, 20] 
                }}
                transition={{ 
                  delay: m.delay + 0.9, 
                  duration: 0.6,
                  ease: "easeOut" 
                }}
              >
                <circle cx="-100" cy="0" r="10" fill="#E2E8F0" />
                <circle cx="100" cy="0" r="10" fill="#E2E8F0" />
                <circle cx="0" cy="5" r="8" fill="#E2E8F0" />
              </motion.g>
            </motion.g>
          ))}
        </g>
      </svg>
    </div>
  );
}
