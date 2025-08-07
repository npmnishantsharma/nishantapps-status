import { cn } from "@/lib/utils";

type Status = 'operational' | 'degraded' | 'outage' | 'maintenance';

interface StatusIndicatorProps {
  status: Status;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const statusConfig = {
  operational: {
    label: 'Operational',
    color: 'bg-status-operational',
    textColor: 'text-status-operational',
    gradient: 'bg-gradient-status-operational',
  },
  degraded: {
    label: 'Degraded Performance',
    color: 'bg-status-degraded',
    textColor: 'text-status-degraded',
    gradient: 'bg-gradient-status-degraded',
  },
  outage: {
    label: 'Major Outage',
    color: 'bg-status-outage',
    textColor: 'text-status-outage', 
    gradient: 'bg-gradient-status-outage',
  },
  maintenance: {
    label: 'Under Maintenance',
    color: 'bg-status-maintenance',
    textColor: 'text-status-maintenance',
    gradient: 'bg-gradient-primary',
  },
};

const sizeConfig = {
  sm: 'h-2 w-2',
  md: 'h-3 w-3', 
  lg: 'h-4 w-4',
};

export const StatusIndicator = ({ status, size = 'md', className }: StatusIndicatorProps) => {
  const config = statusConfig[status];
  const sizeClass = sizeConfig[size];
  
  return (
    <div 
      className={cn(
        'rounded-full border border-white/20 shadow-lg animate-pulse',
        config.color,
        sizeClass,
        className
      )}
      title={config.label}
    />
  );
};

export const StatusBadge = ({ status, className }: { status: Status; className?: string }) => {
  const config = statusConfig[status];
  
  return (
    <div 
      className={cn(
        'inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border',
        'backdrop-blur-sm',
        config.gradient,
        'text-white border-white/20',
        className
      )}
    >
      <StatusIndicator status={status} size="sm" className="animate-none" />
      {config.label}
    </div>
  );
};