import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, ChevronRight } from 'lucide-react';
import { SectionNav } from '@/components/navigation/SectionNav';
import { CRYPTO_LAB_TABS } from '@/components/navigation/sectionTabs';
import { Button } from '@/components/ui/Button';
import { GlassSurface } from '@/components/ui/GlassSurface';
import { KnowledgeCheck } from '@/components/education/KnowledgeCheck';
import { SecurityNote } from '@/components/education/SecurityNote';
import { ChapterPlayground, type ChapterId } from '@/features/lab/ChapterPlayground';
import { useExplanationMode } from '@/hooks/useExplanationMode';
import { LAB_KNOWLEDGE_CHECKS } from '@/math/knowledgeChecks';

interface ChapterMeta {
  id: ChapterId;
  number: string;
  title: string;
  vaultConnection: string;
  beginnerSummary: string;
  technicalSummary: string;
  securitySignificance: string;
  formula: string;
}

const CHAPTERS: ChapterMeta[] = [
  {
    id: 'ch1',
    number: '01',
    title: 'Coordinates & Functions',
    vaultConnection: 'Each secret share is stored as a coordinate pair (x, y).',
    beginnerSummary:
      'A coordinate (x, y) marks a location on a grid. When we plug an x-value into a mathematical rule f(x), the output y gives us a point on the graph.',
    technicalSummary:
      'A function f: X -> Y maps an independent share index x_i != 0 to a dependent evaluation y_i = f(x_i), forming the ordered pair (x_i, y_i).',
    securitySignificance:
      'Knowing a single coordinate pair (x, y) tells you where one point sits, not the rule that created it.',
    formula: 'f(x) = 2x + 3  =>  f(2) = 7  =>  (2, 7)',
  },
  {
    id: 'ch2',
    number: '02',
    title: 'The Secret Intercept',
    vaultConnection: 'The synthetic secret S is placed at x = 0: f(0) = S.',
    beginnerSummary:
      'Anything multiplied by zero becomes zero. So when we evaluate a polynomial at x = 0, every x-term vanishes and only the constant secret remains.',
    technicalSummary:
      'Evaluating f(x) = a_0 + a_1 x + ... + a_d x^d at x = 0 annihilates all non-constant monomials, yielding f(0) = a_0 = S.',
    securitySignificance:
      'Share holders only receive points at nonzero x-coordinates (x != 0) so nobody receives f(0) directly.',
    formula: 'f(0) = a_0 + a_1(0) + ... + a_d(0)^d = a_0 = S',
  },
  {
    id: 'ch3',
    number: '03',
    title: 'Linear Polynomials (2-of-n)',
    vaultConnection: 'Models a 2-of-n threshold vault where any 2 shares unlock S.',
    beginnerSummary:
      'A degree-1 equation draws a straight line. One point lets the line spin in any direction, but two distinct points lock in one exact line.',
    technicalSummary:
      'f(x) = a_1 x + S has 2 parameters (slope a_1, intercept S). Two distinct points uniquely solve the 2x2 linear system.',
    securitySignificance:
      'With 1 share, any y-intercept is still possible; 2 shares uniquely reveal S.',
    formula: 'f(x) = a_1 x + S  (deg <= 1)',
  },
  {
    id: 'ch4',
    number: '04',
    title: 'Quadratic Polynomials (3-of-n)',
    vaultConnection: 'Models a 3-of-n threshold vault using parabolas.',
    beginnerSummary:
      'A degree-2 equation bends into a U-shape (parabola). Two points still leave infinitely many parabolas, while three points lock it in.',
    technicalSummary:
      'f(x) = a_2 x^2 + a_1 x + S has 3 coefficients. If a_2 = 0, the actual degree drops to <= 1, though a real Shamir scheme still requires k = 3 shares.',
    securitySignificance:
      'Even if a random coefficient happens to be zero, holders cannot know that in advance—the 3-share threshold holds.',
    formula: 'f(x) = a_2 x^2 + a_1 x + S  (deg <= 2)',
  },
  {
    id: 'ch5',
    number: '05',
    title: 'Cubic Polynomials (4-of-n)',
    vaultConnection: 'Models a 4-of-n threshold vault.',
    beginnerSummary:
      'A degree-3 curve can bend twice, so it takes 4 distinct points to pin down its exact shape and y-intercept.',
    technicalSummary:
      'f(x) = a_3 x^3 + a_2 x^2 + a_1 x + S requires 4 distinct evaluations (x_i, y_i) for unique interpolation.',
    securitySignificance:
      'Three shares leave the constant term S completely undetermined.',
    formula: 'f(x) = a_3 x^3 + a_2 x^2 + a_1 x + S  (deg <= 3)',
  },
  {
    id: 'ch6',
    number: '06',
    title: 'Quartic Polynomials (5-of-7)',
    vaultConnection: 'Directly models Vault7’s default 5-of-7 demonstration.',
    beginnerSummary:
      'With 7 holders and threshold 5, we use a degree-4 curve. Any 4 shares leave multiple possible curves, while any 5 shares lock in the exact curve.',
    technicalSummary:
      'A degree <= 4 polynomial over a field is uniquely determined by any 5 of 7 distinct shares via Lagrange interpolation.',
    securitySignificance:
      'Any 5 valid shares work—not just Holders #1 through #5—providing tolerance for up to 2 offline holders.',
    formula: 'f(x) = a_4 x^4 + a_3 x^3 + a_2 x^2 + a_1 x + S  (deg <= 4)',
  },
  {
    id: 'ch7',
    number: '07',
    title: 'Generalized Threshold Math (k, n)',
    vaultConnection: 'Powers Vault7’s dynamic (k, n) configuration for 2 <= k <= n <= 100.',
    beginnerSummary:
      'Whatever threshold k you choose, the polynomial degree is at most k - 1, and up to n - k holders can be offline without blocking recovery.',
    technicalSummary:
      'Generalized Shamir construction: f(x) = S + sum_{i=1}^{k-1} a_i x^i. Uniqueness theorem: two distinct polynomials of degree <= d agree at most at d points.',
    securitySignificance:
      'Real cryptographic implementations evaluate this exact structure over a prime finite field GF(p) rather than real numbers.',
    formula: 'f(x) = S + sum_{i=1}^{k-1} a_i x^i',
  },
];

export function FoundationsPage() {
  const { mode } = useExplanationMode();
  const [activeChapterId, setActiveChapterId] = useState<ChapterId>('ch1');
  const [showDetails, setShowDetails] = useState(false);

  const activeChapter = CHAPTERS.find((c) => c.id === activeChapterId) ?? CHAPTERS[0];

  return (
    <div className="space-y-8">
      <SectionNav items={CRYPTO_LAB_TABS} ariaLabel="Cryptography Laboratory sections" />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Mathematical Learning Path
          </h2>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Seven interactive chapters connecting coordinate geometry to dynamic (k, n)
            threshold cryptography.
          </p>
        </div>

        <Link to="/lab/polynomials">
          <Button size="sm" variant="outline">
            Open Full Polynomial Visualizer
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {/* Compact Chapter Selector */}
      <div
        role="tablist"
        aria-label="Learning path chapters"
        className="flex flex-wrap gap-1.5"
      >
        {CHAPTERS.map((ch) => {
          const active = ch.id === activeChapterId;
          return (
            <button
              key={ch.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveChapterId(ch.id)}
              className={`rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'glass-clear text-muted-foreground hover:text-foreground'
              }`}
            >
              <span className="font-mono opacity-75">{ch.number}</span> · {ch.title}
            </button>
          );
        })}
      </div>

      {/* Graph-First Chapter Workspace */}
      <GlassSurface variant="elevated" className="p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <div className="font-mono text-xs uppercase tracking-wider text-primary">
            Chapter {activeChapter.number}
          </div>
          <h3 className="text-xl font-semibold text-foreground">
            {activeChapter.title}
          </h3>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
            {mode === 'beginner'
              ? activeChapter.beginnerSummary
              : activeChapter.technicalSummary}
          </p>
        </div>

        <ChapterPlayground chapterId={activeChapter.id} />

        {/* Progressive Disclosure Details */}
        <div className="border-t border-border/50 pt-4">
          <button
            type="button"
            onClick={() => setShowDetails((prev) => !prev)}
            aria-expanded={showDetails}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
          >
            {showDetails ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
            Vault7 Connection, Formula & Security Significance
          </button>

          {showDetails && (
            <div className="mt-3 grid gap-4 rounded-xl border border-border/50 bg-background/40 p-4 text-xs leading-relaxed sm:grid-cols-3">
              <div>
                <div className="font-semibold text-foreground">Formula</div>
                <div className="mt-1 font-mono text-primary">{activeChapter.formula}</div>
              </div>
              <div>
                <div className="font-semibold text-foreground">Vault7 Connection</div>
                <p className="mt-1 text-muted-foreground">{activeChapter.vaultConnection}</p>
              </div>
              <div>
                <div className="font-semibold text-foreground">Security Significance</div>
                <p className="mt-1 text-muted-foreground">
                  {activeChapter.securitySignificance}
                </p>
              </div>
            </div>
          )}
        </div>
      </GlassSurface>

      {/* Optional Knowledge Check */}
      <KnowledgeCheck questions={LAB_KNOWLEDGE_CHECKS} />

      <SecurityNote title="Real Numbers vs. Finite Fields" tone="info">
        These interactive chapters plot synthetic curves over real numbers for visual
        clarity. Explore the{' '}
        <Link to="/lab/finite-fields" className="font-medium text-primary underline">
          Finite-Field Arithmetic Playground
        </Link>{' '}
        to see why real cryptography wraps all arithmetic modulo a prime p.
      </SecurityNote>
    </div>
  );
}
