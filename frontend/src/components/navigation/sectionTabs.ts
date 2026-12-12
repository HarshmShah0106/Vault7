import type { SectionTab } from '@/components/navigation/SectionNav';

export const MASTER_VAULT_TABS: SectionTab[] = [
  { label: 'Vault Workspace', to: '/vault' },
  { label: 'Key Holders', to: '/key-holders' },
  { label: 'Access Requests', to: '/access-requests' },
];

export const CRYPTO_LAB_TABS: SectionTab[] = [
  { label: 'Threshold Simulator', to: '/lab/threshold-simulator' },
  { label: 'Foundations', to: '/lab/foundations' },
  { label: 'Polynomial Visualizer', to: '/lab/polynomials' },
  { label: 'Finite Fields', to: '/lab/finite-fields' },
  { label: 'Secret Sharing', to: '/lab/secret-sharing' },
  { label: 'Lagrange Interpolation', to: '/lab/lagrange' },
];

export const SECURITY_TABS: SectionTab[] = [
  { label: 'Security Overview', to: '/security/dashboard' },
  { label: 'Audit Logs', to: '/security/audit-logs' },
];
