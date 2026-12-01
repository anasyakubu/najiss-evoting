import { cn } from '@/lib/utils';

import logo from '@/assets/najiss-logo.jpg';
export function BrandMark({ size = 40, className }: { size?: number; className?: string }) {
  return <img src={logo} alt="NAJISS BUK" width={size} height={size} className={className} />;
}
export function BrandWordmark({
  size = 40,
  subtitle = 'NAJISS · BUK',
  className,
  compact,
}: {
  size?: number;
  subtitle?: string;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <BrandMark size={size} />
      {!compact && (
        <div className="leading-tight">
          <p className="font-display text-base font-bold tracking-tight text-charcoal-900">
            NAJISS BUK
          </p>
          <p className="text-[11px] font-medium text-charcoal-500">{subtitle}</p>
        </div>
      )}
    </div>
  );
}
