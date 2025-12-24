import { motion } from "framer-motion";

export function HeroGraphic() {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <motion.svg
        viewBox="0 0 400 400"
        className="w-full h-full max-w-md"
        aria-hidden="true"
        focusable="false"
        animate={{ y: [0, 20, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* Background decorative circles */}
        <circle
          cx="200"
          cy="200"
          r="180"
          fill="none"
          stroke="hsl(149 41% 31% / 0.05)"
          strokeWidth="2"
        />
        <circle
          cx="200"
          cy="200"
          r="140"
          fill="none"
          stroke="hsl(44 49% 54% / 0.1)"
          strokeWidth="1.5"
        />

        {/* Mattress icon - animated downward */}
        <motion.g
          animate={{ y: [0, 40, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Mattress body */}
          <rect
            x="120"
            y="50"
            width="160"
            height="80"
            rx="12"
            fill="hsl(149 41% 31%)"
            opacity="0.9"
          />

          {/* Mattress stitching/quilting pattern */}
          <g stroke="hsl(149 41% 31%)" strokeWidth="2" fill="none" opacity="0.5">
            <circle cx="150" cy="85" r="4" />
            <circle cx="200" cy="75" r="4" />
            <circle cx="250" cy="85" r="4" />
            <circle cx="180" cy="115" r="4" />
            <circle cx="220" cy="115" r="4" />
          </g>

          {/* Mattress highlight */}
          <rect
            x="120"
            y="50"
            width="160"
            height="10"
            rx="12"
            fill="hsl(149 41% 41%)"
            opacity="0.6"
          />
        </motion.g>

        {/* Recycling loop - 3 arrows forming circle */}
        <g
          stroke="hsl(44 49% 54%)"
          strokeWidth="3.5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Arrow 1 - Top right */}
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "200px 200px" }}
          >
            <path d="M 280 140 A 80 80 0 0 1 320 200" />
            <path d="M 310 185 L 325 195 L 320 215" />
          </motion.g>

          {/* Arrow 2 - Bottom right */}
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear", delay: 2.67 }}
            style={{ transformOrigin: "200px 200px" }}
          >
            <path d="M 280 260 A 80 80 0 0 1 200 300" />
            <path d="M 220 305 L 195 310 L 185 290" />
          </motion.g>

          {/* Arrow 3 - Left */}
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear", delay: 5.33 }}
            style={{ transformOrigin: "200px 200px" }}
          >
            <path d="M 120 200 A 80 80 0 0 1 140 140" />
            <path d="M 125 155 L 110 145 L 120 125" />
          </motion.g>
        </g>

        {/* Center dot */}
        <circle cx="200" cy="200" r="4" fill="hsl(149 41% 31%)" opacity="0.4" />

        {/* Subtle radial gradient effect (using circle opacity for depth) */}
        <circle
          cx="200"
          cy="200"
          r="160"
          fill="none"
          stroke="hsl(44 49% 54%)"
          strokeWidth="0.5"
          opacity="0.2"
        />
      </motion.svg>
    </div>
  );
}
