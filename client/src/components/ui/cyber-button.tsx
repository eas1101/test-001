import { cn } from "@/lib/utils";
import React from "react";

interface CyberButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "destructive" | "ghost";
  size?: "sm" | "md" | "lg";
  icon?: React.ReactNode;
}

export function CyberButton({ 
  className, 
  variant = "primary", 
  size = "md", 
  icon,
  children, 
  ...props 
}: CyberButtonProps) {
  const variants = {
    primary: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_15px_rgba(var(--primary),0.3)] border-primary",
    secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80 border-secondary-foreground/20",
    destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-[0_0_15px_rgba(var(--destructive),0.3)] border-destructive",
    ghost: "bg-transparent hover:bg-primary/10 text-primary border-transparent hover:border-primary/30"
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-6 py-3 text-sm",
    lg: "px-8 py-4 text-base"
  };

  return (
    <button
      className={cn(
        "relative font-mono font-bold uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2",
        "border overflow-hidden group clip-path-slant",
        variants[variant],
        sizes[size],
        props.disabled && "opacity-50 cursor-not-allowed grayscale",
        className
      )}
      style={{ clipPath: "polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)" }}
      {...props}
    >
      {/* Glitch/Scanline effect on hover */}
      <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
      
      {icon && <span className="relative z-10">{icon}</span>}
      <span className="relative z-10">{children}</span>
    </button>
  );
}
