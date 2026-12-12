import { NavLink } from 'react-router-dom';

export interface SectionTab {
  label: string;
  to: string;
}

interface SectionNavProps {
  items: SectionTab[];
  ariaLabel: string;
}

export function SectionNav({ items, ariaLabel }: SectionNavProps) {
  return (
    <nav
      aria-label={ariaLabel}
      className="flex items-center gap-1 overflow-x-auto border-b border-border/60 pb-3"
    >
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-150 ${
              isActive
                ? 'bg-primary/15 text-primary'
                : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
            }`
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
