import { motion, useReducedMotion } from "framer-motion";

export function MattressHero() {
  const shouldReduceMotion = useReducedMotion();

  // Mattresses start upright (vertical) and tip forward (towards viewer)
  const mattresses = [
    { 
      id: 1, 
      initial: { rotateX: -90, y: 0, opacity: 0, z: -100 }, 
      animate: { rotateX: 0, y: 120, opacity: 1, z: 0 }, 
      delay: 0.5 
    },
    { 
      id: 2, 
      initial: { rotateX: -90, y: 0, opacity: 0, z: -150 }, 
      animate: { rotateX: 0, y: 100, opacity: 1, z: -20 }, 
      delay: 1.2 
    },
    { 
      id: 3, 
      initial: { rotateX: -90, y: 0, opacity: 0, z: -200 }, 
      animate: { rotateX: 0, y: 80, opacity: 1, z: -40 }, 
      delay: 1.9 
    },
    { 
      id: 4, 
      initial: { rotateX: -90, y: 0, opacity: 0, z: -250 }, 
      animate: { rotateX: 0, y: 60, opacity: 1, z: -60 }, 
      delay: 2.6 
    },
  ];

  const sceneVariants = {
    initial: { scale: 1 },
    reveal: { 
      scale: 0.85, 
      y: 40,
      transition: { delay: 3.5, duration: 1.2, ease: "easeInOut" } 
    }
  };

  const heartVariants = {
    initial: { scale: 0.5, opacity: 0, y: -50 },
    animate: { 
      scale: 1, 
      opacity: 1, 
      y: 0,
      transition: { delay: 4.2, duration: 0.8, ease: "easeOut" }
    },
    glow: {
      filter: ["drop-shadow(0 0 2px hsl(var(--accent)))", "drop-shadow(0 0 10px hsl(var(--accent)))", "drop-shadow(0 0 2px hsl(var(--accent)))"],
      transition: { repeat: Infinity, duration: 3, ease: "easeInOut" }
    }
  };

  if (shouldReduceMotion) {
    return (
      <div className="relative w-full aspect-square max-w-[500px] mx-auto flex items-center justify-center">
        <svg viewBox="0 0 400 400" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <circle cx="200" cy="200" r="180" fill="hsl(var(--secondary) / 0.1)" />
          <g transform="translate(200, 250)">
            {[60, 80, 100, 120].map((y, i) => (
              <rect key={i} x="-100" y={y-200} width="200" height="60" rx="8" fill="white" stroke="hsl(var(--secondary))" strokeWidth="2" />
            ))}
          </g>
          <path d="M 200 120 C 200 120 160 80 140 100 C 120 120 150 150 200 190 C 250 150 280 120 260 100 C 240 80 200 120 200 120" fill="hsl(var(--accent) / 0.2)" stroke="hsl(var(--accent))" strokeWidth="3" />
        </svg>
      </div>
    );
  }

  return (
    <div className="relative w-full aspect-square max-w-[550px] mx-auto flex items-center justify-center perspective-[1000px]">
      <motion.div 
        className="w-full h-full"
        variants={sceneVariants}
        initial="initial"
        animate="reveal"
      >
        <svg 
          viewBox="0 0 500 500" 
          className="w-full h-full overflow-visible"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Background environment */}
          <g opacity="0.1" stroke="currentColor">
            <path d="M 50 400 L 450 400 M 100 400 L 100 100 M 400 400 L 400 100" strokeWidth="2" />
            <path d="M 100 150 L 400 150 M 100 250 L 400 250" strokeWidth="1" strokeDasharray="5 5" />
          </g>

          {/* Mattresses Group */}
          <g transform="translate(250, 200)">
            {mattresses.map((m) => (
              <motion.g
                key={m.id}
                initial={m.initial}
                animate={m.animate}
                transition={{ duration: 1, ease: "easeOut", delay: m.delay }}
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* Mattress "Body" with depth */}
                {/* Sidewall */}
                <rect x="-110" y="-5" width="220" height="55" rx="8" fill="#E5E7EB" />
                {/* Top Surface */}
                <rect x="-110" y="-30" width="220" height="60" rx="10" fill="white" stroke="#D1D5DB" strokeWidth="2" />
                
                {/* Details */}
                <path d="M -90 -10 L 90 -10 M -90 10 L 90 10" stroke="#F3F4F6" strokeWidth="1.5" strokeDasharray="6 4" />
                <rect x="85" y="-15" width="15" height="10" fill="#CBD5E1" rx="1" />
                
                {/* Shadow */}
                <motion.ellipse 
                  cx="0" cy="40" rx="100" ry="10" 
                  fill="black" opacity="0.05"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.1 }}
                  transition={{ delay: m.delay + 0.5 }}
                />
              </motion.g>
            ))}
          </g>

          {/* BEDS Heart Reveal */}
          <motion.g
            variants={heartVariants}
            initial="initial"
            animate={["animate", "glow"]}
            transform="translate(250, 120)"
          >
            <path 
              d="M 0 40 C 0 40 -60 -20 -80 0 C -100 20 -70 60 0 110 C 70 60 100 20 80 0 C 60 -20 0 40 0 40" 
              fill="hsl(var(--accent) / 0.1)" 
              stroke="hsl(var(--accent))" 
              strokeWidth="4" 
              strokeLinecap="round"
            />
            {/* Inner Arrows */}
            <g opacity="0.4" stroke="hsl(var(--accent))" strokeWidth="2" fill="none">
              <path d="M -20 50 L 20 50 M 20 50 L 10 40 M 20 50 L 10 60" />
              <path d="M 20 70 L -20 70 M -20 70 L -10 60 M -20 70 L -10 80" />
            </g>
          </motion.g>
        </svg>
      </motion.div>
    </div>
  );
}
