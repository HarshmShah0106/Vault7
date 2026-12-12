import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/layouts/AppLayout';
import { OverviewPage } from '@/pages/OverviewPage';
import { ShamirVisualizerPage } from '@/pages/ShamirVisualizerPage';
import { DocumentationPage } from '@/pages/DocumentationPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { UnderDevelopmentPage } from '@/pages/UnderDevelopmentPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<OverviewPage />} />

          {/* Master Vault & Key Holders (Future Tasks) */}
          <Route
            path="/vault"
            element={
              <UnderDevelopmentPage
                title="Master Vault"
                category="Workspace"
                plannedTask="Task 3+"
                description="Encrypted master secret storage protected by AES-256-GCM and dynamic (k, n) Shamir key splitting."
                plannedCapabilities={[
                  'Authenticated AES-256-GCM payload encryption and decryption',
                  'Strict separation from synthetic educational laboratory data',
                  'Authorized threshold resharing workflow for modifying (k, n)',
                ]}
              />
            }
          />
          <Route
            path="/key-holders"
            element={
              <UnderDevelopmentPage
                title="Key Holders"
                category="Workspace"
                plannedTask="Task 3+"
                description="Custodian registry for authorized key holders and share distribution tracking."
                plannedCapabilities={[
                  'Authorized key holder enrollment and identity verification',
                  'Share metadata tracking without storing plaintext shares on server',
                  'Quorum availability and rotation readiness status',
                ]}
              />
            }
          />

          {/* Simplified Primary Shamir Visualizer */}
          <Route path="/shamir-visualizer" element={<ShamirVisualizerPage />} />
          <Route
            path="/lab/*"
            element={<Navigate to="/shamir-visualizer" replace />}
          />

          {/* System */}
          <Route path="/system/documentation" element={<DocumentationPage />} />
          <Route path="/system/settings" element={<SettingsPage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
