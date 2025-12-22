import { motion } from "framer-motion";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  centered?: boolean;
  light?: boolean;
}

export function SectionHeader({ title, subtitle, centered = false, light = false }: SectionHeaderProps) {
  return (
    <div className={`mb-12 ${centered ? 'text-center' : ''}`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
      >
        <h2 className={`font-display font-bold text-3xl md:text-4xl lg:text-5xl mb-4 ${light ? 'text-white' : 'text-primary'}`}>
          {title}
        </h2>
        {subtitle && (
          <p className={`text-lg md:text-xl max-w-2xl ${centered ? 'mx-auto' : ''} ${light ? 'text-white/80' : 'text-muted-foreground'}`}>
            {subtitle}
          </p>
        )}
        <div className={`mt-6 h-1 w-20 bg-accent rounded-full ${centered ? 'mx-auto' : ''}`} />
      </motion.div>
    </div>
  );
}
