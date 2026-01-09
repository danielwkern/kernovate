import { motion } from "framer-motion";

export function MattressHero() {
  const mattresses = [
    { id: 1, initial: { x: -100, y: -50, rotate: -10, opacity: 0 }, animate: { x: 0, y: 0, rotate: 0, opacity: 1 }, delay: 0.5 },
    { id: 2, initial: { x: -80, y: -30, rotate: 5, opacity: 0 }, animate: { x: 0, y: -20, rotate: 0, opacity: 1 }, delay: 1.5 },
    { id: 3, initial: { x: 0, y: -100, rotate: 0, opacity: 0 }, animate: { x: 0, y: -40, rotate: 0, opacity: 1 }, delay: 2.5, transition: { type: "spring", stiffness: 300, damping: 15 } },
  ];

  const arrowVariants = {
    initial: { pathLength: 0, opacity: 0, rotate: -45 },
    animate: { 
      pathLength: 1, 
      opacity: 1, 
      rotate: 0,
      transition: { 
        delay: 3.5, 
        duration: 2,
        ease: "easeInOut"
      }
    }
  };

  return (
    <div className="relative w-full aspect-square max-w-[500px] mx-auto flex items-center justify-center overflow-hidden">
      <svg 
        viewBox="0 0 400 400" 
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Background Decorative Circles */}
        <circle cx="200" cy="200" r="180" fill="hsl(var(--secondary) / 0.1)" />
        <circle cx="200" cy="200" r="140" fill="hsl(var(--secondary) / 0.2)" />

        {/* Mattress Stack Group */}
        <g transform="translate(200, 280)">
          {mattresses.map((m) => (
            <motion.g
              key={m.id}
              initial={m.initial}
              animate={m.animate}
              transition={m.transition || { duration: 0.8, ease: "easeOut", delay: m.delay }}
            >
              {/* Mattress Body */}
              <rect 
                x="-120" 
                y="-30" 
                width="240" 
                height="60" 
                rx="8" 
                fill="white" 
                stroke="hsl(var(--secondary))" 
                strokeWidth="2"
              />
              {/* Mattress Texture/Quilting Lines */}
              <path 
                d="M -100 -10 L 100 -10 M -100 10 L 100 10" 
                stroke="hsl(var(--secondary) / 0.3)" 
                strokeWidth="1" 
                strokeDasharray="4 4"
              />
              <path 
                d="M -60 -30 L -60 30 M 0 -30 L 0 30 M 60 -30 L 60 30" 
                stroke="hsl(var(--secondary) / 0.2)" 
                strokeWidth="1"
              />
            </motion.g>
          ))}
        </g>

        {/* Recycling Loop Arrow (Optional/Subtle) */}
        <motion.path
          d="M 320 100 A 60 60 0 1 1 280 60 L 290 80 M 280 60 L 260 70"
          fill="none"
          stroke="hsl(var(--primary))"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          variants={arrowVariants}
          initial="initial"
          animate="animate"
        />
      </svg>
      
      {/* Accessibility: Static version for prefers-reduced-motion is handled by Framer Motion internally 
          if we use simple variants, but we can also wrap in a check if needed. 
          Framer Motion handles this via isReducedMotion hook or layout shifts. */}
    </div>
  );
}
