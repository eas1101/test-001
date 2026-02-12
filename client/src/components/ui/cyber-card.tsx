import { cn } from "@/lib/utils";

interface CyberCardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  decorative?: boolean;
}

export function CyberCard({ children, className, title, subtitle, decorative = true }: CyberCardProps) {
  return (
    <div className={cn("glass-panel p-6 relative group overflow-hidden", className)}>
      {decorative && (
        <>
          <div className="absolute top-0 left-0 w-16 h-16 border-t-2 border-l-2 border-primary/40 rounded-tl-sm pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-16 h-16 border-b-2 border-r-2 border-primary/40 rounded-br-sm pointer-events-none" />
          <div className="absolute top-4 right-4 text-[10px] font-mono text-muted-foreground/30 opacity-0 group-hover:opacity-100 transition-opacity">
            SYS.ID.{Math.floor(Math.random() * 9999)}
          </div>
        </>
      )}

      {(title || subtitle) && (
        <div className="mb-6 border-b border-border/50 pb-4">
          {title && <h3 className="text-xl font-bold font-display uppercase tracking-wider text-foreground neon-text-sm">{title}</h3>}
          {subtitle && <p className="text-sm font-mono text-muted-foreground mt-1">{subtitle}</p>}
        </div>
      )}
      
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}
