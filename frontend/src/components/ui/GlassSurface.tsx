import type { HTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export type GlassVariant = 'clear' | 'frosted' | 'elevated' | 'subtle' | 'solid';

interface GlassSurfaceProps extends HTMLAttributes<HTMLDivElement> {
  variant?: GlassVariant;
}

const VARIANT_CLASSES: Record<GlassVariant, string> = {
  clear: 'glass-clear',
  frosted: 'glass-frosted',
  elevated: 'glass-elevated',
  subtle: 'glass-subtle',
  solid: 'surface-solid',
};

export function GlassSurface({
  variant = 'clear',
  className,
  ...props
}: GlassSurfaceProps) {
  return <div className={cn(VARIANT_CLASSES[variant], className)} {...props} />;
}
