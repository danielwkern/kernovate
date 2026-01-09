import { motion, useReducedMotion } from "framer-motion";

export function MattressHero() {
  const shouldReduceMotion = useReducedMotion();

  const mattresses = [
    { id: 1, initial: { x: -80, y: -60, rotate: -35, opacity: 0 }, animate: { x: 0, y: 0, rotate: 0, opacity: 1 }, delay: 0.5, color: "#FFFFFF", sideColor: "#E5E7EB" },
    { id: 2, initial: { x: -60, y: -60, rotate: -35, opacity: 0 }, animate: { x: 0, y: -18, rotate: 0, opacity: 1 }, delay: 1.2, color: "#F9FAFB", sideColor: "#D1D5DB" },
    { id: 3, initial: { x: -40, y: -60, rotate: -35, opacity: 0 }, animate: { x: 0, y: -36, rotate: 0, opacity: 1 }, delay: 1.9, color: "#FFFFFF", sideColor: "#E5E7EB" },
    { id: 4, initial: { x: -20, y: -60, rotate: -35, opacity: 0 }, animate: { x: 0, y: -54, rotate: 0, opacity: 1 }, delay: 2.6, color: "#F3F4F6", sideColor: "#D1D5DB" },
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

  const ambientVariants = {
    animate: {
      y: [0, -10, 0],
      opacity: [0.2, 0.4, 0.2],
      transition: { repeat: Infinity, duration: 6, ease: "easeInOut" }
    }
  };

  const StaticView = () => (
    <div className="relative w-full aspect-square max-w-[550px] mx-auto flex items-center justify-center overflow-hidden">
      <svg viewBox="0 0 500 500" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <circle cx="250" cy="250" r="220" fill="hsl(var(--secondary) / 0.1)" />
        <g transform="translate(250, 380)">
          {[0, -18, -36, -54].map((y, i) => (
            <g key={i} transform={`translate(0, ${y})`}>
              <rect x="-140" y="-35" width="280" height="70" rx="10" fill="white" stroke="#D1D5DB" strokeWidth="2" />
              <path d="M -120 -15 L 120 -15 M -120 15 L 120 15" stroke="#E5E7EB" strokeWidth="1" strokeDasharray="6 6" />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );

  if (shouldReduceMotion) return <StaticView />;

  return (
    <div className="relative w-full aspect-square max-w-[550px] mx-auto flex items-center justify-center overflow-hidden">
      <svg 
        viewBox="0 0 500 500" 
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Environment - Background Elements */}
        <g opacity="0.15">
          <rect x="50" y="350" width="100" height="10" fill="currentColor" />
          <rect x="350" y="350" width="100" height="10" fill="currentColor" />
          <path d="M 80 350 L 80 200 M 120 350 L 120 200" stroke="currentColor" strokeWidth="2" />
          <path d="M 380 350 L 380 200 M 420 350 L 420 200" stroke="currentColor" strokeWidth="2" />
          <path 
            d="M 220 100 L 280 100 L 290 150 L 300 300 L 250 400 L 200 350 L 190 200 Z" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="1" 
            strokeDasharray="5 5"
            transform="translate(0, 20) scale(0.8)"
          />
        </g>

        {/* Floating Icons */}
        <motion.g variants={ambientVariants} animate="animate">
          <circle cx="100" cy="150" r="5" fill="hsl(var(--primary) / 0.2)" />
          <path d="M 400 120 L 415 120 L 407 105 Z" fill="hsl(var(--accent) / 0.2)" transform="rotate(15, 407, 112)" />
          <path d="M 150 80 Q 160 70 170 80 T 190 80" stroke="hsl(var(--secondary) / 0.3)" fill="none" />
        </motion.g>

        {/* Main Animation: Stacking */}
        <g transform="translate(250, 380)">
          {mattresses.map((m) => (
            <motion.g
              key={m.id}
              initial={m.initial}
              animate={m.animate}
              transition={{ duration: 1.2, ease: [0.34, 1.56, 0.64, 1], delay: m.delay }}
            >
              <rect x="-140" y="-10" width="280" height="45" rx="8" fill={m.sideColor} />
              <rect x="-140" y="-35" width="280" height="70" rx="10" fill={m.color} stroke="#9CA3AF" strokeWidth="1.5" />
              <path 
                d="M -110 -15 L 110 -15 M -110 5 L 110 5 M -110 25 L 110 25 M -70 -35 L -70 35 M 0 -35 L 0 35 M 70 -35 L 70 35" 
                stroke="#E5E7EB" 
                strokeWidth="1.5" 
                strokeDasharray="6 3" 
                opacity="0.8"
              />
              <rect x="-135" y="-30" width="270" height="60" rx="6" fill="none" stroke="#F3F4F6" strokeWidth="1" opacity="0.5" />
              <rect x="100" y="-20" width="20" height="15" fill="#E2E8F0" rx="2" />
              <rect x="104" y="-16" width="12" height="2" fill="#CBD5E1" />
              <rect x="104" y="-12" width="8" height="2" fill="#CBD5E1" />
              <motion.ellipse 
                cx="0" cy="40" rx="120" ry="10" 
                fill="black" opacity="0.1" 
                initial={{ scale: 0 }} 
                animate={{ scale: 1 }} 
                transition={{ delay: m.delay + 0.5 }}
              />
            </motion.g>
          ))}
        </g>

        {/* Step 4: Heart from Second Attempt (Retro Glow style) */}
        <motion.g
          variants={heartVariants}
          initial="initial"
          animate={["animate", "glow"]}
          transform="translate(250, 160)"
        >
          {/* Heart Shape */}
          <path 
            d="M 0 40 C 0 40 -60 -20 -80 0 C -100 20 -70 60 0 110 C 70 60 100 20 80 0 C 60 -20 0 40 0 40" 
            fill="hsl(var(--accent) / 0.1)" 
            stroke="hsl(var(--accent))" 
            strokeWidth="3" 
            strokeLinecap="round"
          />
          {/* Inner Recycle Arrows inside Heart */}
          <path 
            d="M -15 10 L 15 10 M 15 10 L 5 0 M 15 10 L 5 20" 
            fill="none" 
            stroke="hsl(var(--accent))" 
            strokeWidth="2" 
            opacity="0.6"
            transform="translate(0, 40)"
          />
          <path 
            d="M 15 30 L -15 30 M -15 30 L -5 20 M -15 30 L -5 40" 
            fill="none" 
            stroke="hsl(var(--accent))" 
            strokeWidth="2" 
            opacity="0.6"
            transform="translate(0, 40)"
          />
        </motion.g>
      </svg>
    </div>
  );
}
