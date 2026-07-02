import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Header } from "@/components/Header";
import { Card } from "@/components/ui/Card";

export function Placeholder({
  title,
  subtitle,
  nota,
}: {
  title: string;
  subtitle: string;
  nota: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      <Header title={title} subtitle={subtitle} />
      <Card className="flex flex-col items-center justify-center px-6 py-24 text-center">
        <span className="glow-accent flex h-14 w-14 items-center justify-center rounded-[16px] bg-accent/12 text-accent">
          <Sparkles size={24} strokeWidth={1.8} />
        </span>
        <h3 className="mt-5 text-lg font-semibold text-fg">Próximamente</h3>
        <p className="mt-2 max-w-sm text-sm text-fg-secondary">{nota}</p>
      </Card>
    </motion.div>
  );
}
