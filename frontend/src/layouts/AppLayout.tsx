import { useState, type ComponentType } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  HelpCircle,
  LayoutDashboard,
  Lock,
  Menu,
  Moon,
  Settings,
  Shield,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ModeToggle } from '@/components/education/ModeToggle';
import { useTheme } from '@/hooks/useTheme';
import { useBackendHealth } from '@/hooks/useSystemStatus';

interface PrimaryNavItem {
  label: string;
  to: string;
  icon: ComponentType<{ className?: string }>;
  matchPrefixes: string[];
}

const PRIMARY_NAV: PrimaryNavItem[] = [
  {
    label: 'Overview',
    to: '/',
    icon: LayoutDashboard,
    matchPrefixes: ['/'],
  },
  {
    label: 'Master Vault',
    to: '/vault',
    icon: Lock,
    matchPrefixes: ['/vault', '/access-requests'],
  },
  {
    label: 'Key Holders',
    to: '/key-holders',
    icon: Users,
    matchPrefixes: ['/key-holders'],
  },
  {
    label: 'Shamir Visualizer',
    to: '/shamir-visualizer',
    icon: FlaskConical,
    matchPrefixes: ['/shamir-visualizer', '/lab'],
  },
  {
    label: 'Settings',
    to: '/system/settings',
    icon: Settings,
    matchPrefixes: ['/system/settings'],
  },
];

const ROUTE_TITLES: Array<{ match: string; title: string }> = [
  { match: '/vault', title: 'Master Vault' },
  { match: '/access-requests', title: 'Master Vault' },
  { match: '/key-holders', title: 'Key Holders' },
  { match: '/shamir-visualizer', title: 'Shamir Visualizer' },
  { match: '/lab', title: 'Shamir Visualizer' },
  { match: '/security', title: 'Master Vault' },
  { match: '/system/documentation', title: 'Documentation' },
  { match: '/system/settings', title: 'Settings' },
];

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { resolvedTheme, toggleTheme } = useTheme();
  const { data: health, isError: healthError } = useBackendHealth();
  const location = useLocation();

  const pageTitle =
    ROUTE_TITLES.find((r) => location.pathname.startsWith(r.match))?.title ??
    'Overview';

  const isNavActive = (item: PrimaryNavItem) => {
    if (item.to === '/') return location.pathname === '/';
    return item.matchPrefixes.some((prefix) => location.pathname.startsWith(prefix));
  };

  const renderNavContent = (isMobile = false) => {
    const showLabels = !collapsed || isMobile;
    return (
      <div className="flex h-full flex-col justify-between py-4">
        <div className="space-y-6">
          {/* Brand Row */}
          <div className="flex h-10 items-center justify-between px-3.5">
            <NavLink
              to="/"
              onClick={() => isMobile && setMobileOpen(false)}
              className="flex items-center gap-2.5 overflow-hidden"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Shield className="h-4 w-4" />
              </div>
              {showLabels && (
                <span className="truncate text-sm font-semibold tracking-tight text-foreground">
                  Vault7
                </span>
              )}
            </NavLink>

            {!isMobile ? (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setCollapsed((prev) => !prev)}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="hidden h-7 w-7 text-muted-foreground hover:text-foreground lg:inline-flex"
              >
                {collapsed ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronLeft className="h-4 w-4" />
                )}
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="h-8 w-8"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          {/* Primary 5 Items */}
          <nav aria-label="Primary navigation" className="space-y-1 px-2.5">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => isMobile && setMobileOpen(false)}
                  title={!showLabels ? item.label : undefined}
                  aria-label={!showLabels ? item.label : undefined}
                  className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors duration-150 ${
                    active
                      ? 'bg-primary/12 font-medium text-foreground'
                      : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-primary"
                    />
                  )}
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-colors ${
                      active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'
                    }`}
                  />
                  {showLabels && <span className="truncate">{item.label}</span>}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Discreet Help / Documentation */}
        <div className="px-2.5">
          <NavLink
            to="/system/documentation"
            onClick={() => isMobile && setMobileOpen(false)}
            title={!showLabels ? 'Documentation & Help' : undefined}
            aria-label={!showLabels ? 'Documentation & Help' : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors duration-150 ${
                isActive
                  ? 'bg-primary/12 font-medium text-foreground'
                  : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
              }`
            }
          >
            <HelpCircle className="h-4 w-4 shrink-0" />
            {showLabels && <span className="truncate">Documentation</span>}
          </NavLink>
        </div>
      </div>
    );
  };

  return (
    <div className="vault7-ambient-bg flex min-h-screen text-foreground">
      {/* Desktop Sidebar */}
      <aside
        className={`glass-subtle relative z-20 hidden shrink-0 border-r transition-[width] duration-200 ease-out lg:block ${
          collapsed ? 'w-[68px]' : 'w-[232px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderNavContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-background/75 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="glass-frosted relative z-10 w-64 max-w-[82vw] rounded-none border-r"
            >
              {renderNavContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Column */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-border/50 bg-background/60 px-5 backdrop-blur-md lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <h1 className="truncate text-base font-medium tracking-tight text-foreground sm:text-lg">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Discreet Connectivity Indicator */}
            <div
              className="hidden items-center gap-2 px-2 py-1 text-xs text-muted-foreground sm:flex"
              title={
                health?.status === 'ok'
                  ? `Backend API connected (${health.service} v${health.version})`
                  : healthError
                    ? 'Backend API unreachable — start FastAPI on port 8000'
                    : 'Checking backend API connectivity'
              }
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  health?.status === 'ok'
                    ? 'bg-success'
                    : healthError
                      ? 'bg-destructive'
                      : 'bg-warning'
                }`}
              />
              <span>
                {health?.status === 'ok'
                  ? 'API Online'
                  : healthError
                    ? 'API Offline'
                    : 'Checking'}
              </span>
            </div>

            <ModeToggle />

            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label={
                resolvedTheme === 'dark'
                  ? 'Switch to light theme'
                  : 'Switch to dark theme'
              }
              title={
                resolvedTheme === 'dark'
                  ? 'Switch to light theme'
                  : 'Switch to dark theme'
              }
              className="text-muted-foreground hover:text-foreground"
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>
          </div>
        </header>

        <main className="flex-1 px-5 py-8 lg:px-10 lg:py-10">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="mx-auto max-w-6xl space-y-10"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
