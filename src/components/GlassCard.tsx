import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'elevated' | 'minimal';
}

const variants = {
  default: 'bg-gradient-glass backdrop-blur-glass border border-glass-border shadow-glass',
  elevated: 'bg-gradient-glass backdrop-blur-glass border border-glass-border shadow-glass transform hover:scale-[1.02] transition-transform duration-300',
  minimal: 'bg-glass/50 backdrop-blur-sm border border-glass-border/50',
};

export const GlassCard = ({ children, className, variant = 'default' }: GlassCardProps) => {
  return (
    <div 
      className={cn(
        'rounded-lg overflow-hidden',
        variants[variant],
        className
      )}
    >
      {children}
    </div>
  );
};