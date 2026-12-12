export interface KnowledgeCheckQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  beginnerExplanation: string;
  technicalExplanation: string;
}

export const LAB_KNOWLEDGE_CHECKS: KnowledgeCheckQuestion[] = [
  {
    id: 'kc-degree-2',
    question: 'How many distinct points determine a polynomial of degree at most 2?',
    options: ['2 points', '3 points', '4 points', '5 points'],
    correctIndex: 1,
    beginnerExplanation:
      'A degree-2 curve (parabola) has 3 unknown numbers (the constant secret, x term, and x² term), so it takes 3 distinct points to lock in the exact curve.',
    technicalExplanation:
      'A degree <= d polynomial has d + 1 coefficients. By the polynomial uniqueness theorem over a field, d + 1 = 3 distinct evaluation points uniquely determine it.',
  },
  {
    id: 'kc-secret-location',
    question: 'Where is the synthetic secret located on the polynomial graph?',
    options: [
      'At the highest peak of the curve',
      'At x = 1',
      'At the y-intercept (x = 0)',
      'At the rightmost share point',
    ],
    correctIndex: 2,
    beginnerExplanation:
      'When x = 0, every term multiplied by x disappears, leaving only the constant term f(0) = S on the vertical y-axis.',
    technicalExplanation:
      'Evaluating f(x) = a_0 + a_1 x + ... + a_d x^d at x = 0 yields f(0) = a_0 = S.',
  },
  {
    id: 'kc-5-of-7',
    question: 'Why are 4 shares insufficient in a 5-of-7 configuration?',
    options: [
      'Because 4 is an even number',
      'Because infinitely many degree-4 polynomials can pass through the same 4 points with different y-intercepts',
      'Because the 5th holder always holds the master password',
      'Because 4 points only work in prime fields',
    ],
    correctIndex: 1,
    beginnerExplanation:
      'With 4 points on a degree-4 curve, you can still bend the curve up or down at x = 0 while passing through all 4 points—so the secret remains completely hidden.',
    technicalExplanation:
      'For any candidate secret S\', there exists a unique degree <= 4 polynomial passing through the 4 shares and (0, S\'), yielding information-theoretic secrecy.',
  },
  {
    id: 'kc-7-of-10-degree',
    question: 'What is the maximum polynomial degree for a 7-of-10 configuration?',
    options: ['5', '6', '7', '10'],
    correctIndex: 1,
    beginnerExplanation:
      'The maximum degree is always one less than the required threshold k: 7 - 1 = 6.',
    technicalExplanation:
      'Threshold k = 7 requires a polynomial of degree at most k - 1 = 6 so that 7 distinct shares uniquely interpolate f(0).',
  },
  {
    id: 'kc-7-of-10-tolerance',
    question: 'How many unavailable holders can a 7-of-10 configuration tolerate?',
    options: ['2 holders', '3 holders', '4 holders', '7 holders'],
    correctIndex: 1,
    beginnerExplanation:
      'Out of 10 total holders, only 7 are needed—so up to 10 - 7 = 3 holders can be offline without blocking recovery.',
    technicalExplanation:
      'Availability tolerance equals n - k = 10 - 7 = 3.',
  },
  {
    id: 'kc-finite-fields',
    question: 'Why do real cryptographic implementations use finite fields instead of real numbers?',
    options: [
      'Finite fields draw smoother graphs',
      'Real numbers cause floating-point rounding errors and leak magnitude information',
      'Finite fields do not require a secret',
      'Real numbers cannot represent negative coefficients',
    ],
    correctIndex: 1,
    beginnerExplanation:
      'Computers round decimals slightly, which can corrupt a secret, and real-number sizes give away clues. Finite fields wrap numbers cleanly around a prime without rounding.',
    technicalExplanation:
      'Prime fields GF(p) provide exact arithmetic with zero rounding error and uniform distribution over [0, p - 1], ensuring information-theoretic security.',
  },
];
