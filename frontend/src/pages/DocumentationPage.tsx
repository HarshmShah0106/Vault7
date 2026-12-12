import { BookOpen, FileText, Layers, Shield } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { SecurityNote } from '@/components/education/SecurityNote';

export function DocumentationPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" />
            <CardTitle>Vault7 Architecture & Documentation</CardTitle>
          </div>
          <CardDescription>
            Reference summary of Task 1 scope, environment separation, and repository docs.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div className="rounded-md border border-border bg-muted/30 p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Layers className="h-4 w-4 text-primary" />
              Two Separate Environments
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              The <strong className="text-foreground">Cryptography Laboratory</strong> uses
              synthetic values for interactive learning. The{' '}
              <strong className="text-foreground">Master Vault</strong> (future task) will
              handle real AES-256-GCM encrypted payloads and finite-field shares.
            </p>
          </div>

          <div className="rounded-md border border-border bg-muted/30 p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <BookOpen className="h-4 w-4 text-primary" />
              Mathematical Core
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Dynamic <span className="font-mono">(k, n)</span> thresholds use degree{' '}
              <span className="font-mono">k - 1</span> polynomials. Exact{' '}
              <span className="font-mono">BigInt</span> arithmetic computes{' '}
              <span className="font-mono">C(n, k)</span> unlocking combinations up to{' '}
              <span className="font-mono">n = 100</span>.
            </p>
          </div>

          <div className="rounded-md border border-border bg-muted/30 p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Shield className="h-4 w-4 text-primary" />
              Honest Security Boundaries
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Task 1 intentionally omits key generation, share reconstruction, encryption,
              and authentication. No simulated state is presented as production security.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Repository Documentation Files</CardTitle>
          <CardDescription>
            Detailed markdown guides available in the project repository.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {[
            {
              file: 'README.md',
              desc: 'Project overview, stack, setup commands, and milestone scope.',
            },
            {
              file: 'docs/ARCHITECTURE.md',
              desc: 'Frontend/backend modular layout, API versioning, and data boundaries.',
            },
            {
              file: 'docs/MATHEMATICAL_FOUNDATION.md',
              desc: 'Polynomial degree, Lagrange interpolation, and real vs GF(p) arithmetic.',
            },
            {
              file: 'docs/SECURITY_MODEL.md',
              desc: 'Threat model, environment separation, and Task 1 security guardrails.',
            },
            {
              file: 'docs/DEVELOPMENT_ROADMAP.md',
              desc: 'Phased implementation plan from Task 1 through production vault.',
            },
          ].map((doc) => (
            <div
              key={doc.file}
              className="flex items-start justify-between gap-3 rounded-md border border-border bg-muted/30 p-3.5"
            >
              <div>
                <div className="font-mono text-xs font-semibold text-foreground">
                  {doc.file}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{doc.desc}</p>
              </div>
              <Badge variant="outline">Docs</Badge>
            </div>
          ))}
        </CardContent>
      </Card>

      <SecurityNote title="Task 1 Readiness" tone="info">
        Next milestone (Task 2) will introduce the interactive Polynomial Visualizer
        using Plotly.js to plot degree k - 1 curves and demonstrate why k - 1 points
        leave the y-intercept undetermined.
      </SecurityNote>
    </div>
  );
}
