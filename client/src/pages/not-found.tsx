import { CyberCard } from "@/components/ui/cyber-card";
import { AlertTriangle } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
      <CyberCard className="max-w-md w-full text-center border-destructive/50">
        <div className="flex justify-center mb-6">
          <AlertTriangle className="w-16 h-16 text-destructive animate-pulse" />
        </div>
        <h1 className="text-4xl font-display font-bold text-destructive mb-2">404 ERROR</h1>
        <p className="font-mono text-muted-foreground mb-8">
          SIGNAL LOST. SECTOR NOT FOUND.
        </p>
        <Link href="/" className="text-primary hover:underline font-mono uppercase tracking-widest">
          Return to Mission Control
        </Link>
      </CyberCard>
    </div>
  );
}
