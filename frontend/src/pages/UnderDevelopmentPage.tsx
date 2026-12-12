import { Link } from 'react-router-dom';
import { ArrowLeft, Construction } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { GlassSurface } from '@/components/ui/GlassSurface';
import { SecurityNote } from '@/components/education/SecurityNote';

interface UnderDevelopmentPageProps {
  title: string;
  category: 'Workspace' | 'Cryptography Laboratory' | 'Security';
  plannedTask: string;
  description: string;
  plannedCapabilities: string[];
}

export function UnderDevelopmentPage({
  title,
  category,
  plannedTask,
  description,
  plannedCapabilities,
}: UnderDevelopmentPageProps) {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {title}
          </h2>
          <Badge variant="outline">{category}</Badge>
          <Badge variant="warning">Planned — {plannedTask}</Badge>
        </div>
        <p className="max-w-2xl text-sm text-muted-foreground">{description}</p>
      </div>

      <GlassSurface variant="clear" className="p-6 space-y-5">
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <Construction className="h-4 w-4 text-warning" />
          <span>Planned Capabilities</span>
        </div>

        <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
          {plannedCapabilities.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <SecurityNote title="No Simulated Security Claims" tone="info">
          This module is intentionally marked as planned. Vault7 does not implement fake
          cryptographic operations or present placeholder UI as production security.
        </SecurityNote>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link to="/">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4" />
              Back to Overview
            </Button>
          </Link>
          <Link to="/shamir-visualizer">
            <Button size="sm">Open Shamir Visualizer</Button>
          </Link>
        </div>
      </GlassSurface>
    </div>
  );
}
