import type { ClassBand, Difficulty, QuizQuestion } from '../types/quiz';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function buildNumericOptions(
  correct: number,
  offsets: number[],
  unit = ''
): { options: [string, string, string, string]; correctIndex: number } {
  const unique = new Set<number>([correct]);
  for (const offset of offsets) {
    const candidate = correct + offset;
    if (candidate !== correct && (correct < 0 || candidate >= 0)) {
      unique.add(candidate);
    }
    if (unique.size === 4) break;
  }
  let step = 1;
  while (unique.size < 4) {
    unique.add(correct + step);
    if (unique.size < 4 && correct - step >= 0) {
      unique.add(correct - step);
    }
    step += 1;
  }
  const values = Array.from(unique).slice(0, 4);
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  const correctIndex = values.indexOf(correct);
  const formatted = values.map((v) => `${v}${unit}`) as [
    string,
    string,
    string,
    string
  ];
  return { options: formatted, correctIndex };
}

function bandRange(band: ClassBand): { minClass: number; maxClass: number } {
  switch (band) {
    case '1-2':
      return { minClass: 1, maxClass: 2 };
    case '3-4':
      return { minClass: 3, maxClass: 4 };
    case '5-6':
      return { minClass: 5, maxClass: 6 };
    case '7-8':
      return { minClass: 7, maxClass: 8 };
    case '9-10':
      return { minClass: 9, maxClass: 10 };
    case '11-12':
      return { minClass: 11, maxClass: 12 };
    default:
      return { minClass: 1, maxClass: 12 };
  }
}

export function generateMathQuestion(
  classBand: ClassBand,
  difficulty: Difficulty,
  topic: string,
  seq: number
): QuizQuestion {
  const { minClass, maxClass } = bandRange(classBand);
  const id = `gen-math-${classBand}-${difficulty}-${topic}-${seq}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;

  if (topic === 'Arithmetic') {
    if (maxClass <= 2) {
      const a = difficulty === 'easy' ? randInt(2, 12) : randInt(8, 30);
      const b = difficulty === 'easy' ? randInt(1, 9) : randInt(5, 19);
      const isAdd = Math.random() > 0.4;
      if (isAdd) {
        const ans = a + b;
        const { options, correctIndex } = buildNumericOptions(ans, [1, -1, 2, -2, 10]);
        return {
          id,
          subject: 'Mathematics',
          topic: 'Arithmetic',
          minClass,
          maxClass,
          difficulty,
          question: `What is ${a} + ${b}?`,
          options,
          correctIndex,
          explanation: `Counting up ${b} from ${a} gives ${ans}.`,
        };
      }
      const big = Math.max(a, b);
      const small = Math.min(a, b);
      const ans = big - small;
      const { options, correctIndex } = buildNumericOptions(ans, [1, -1, 2, 3]);
      return {
        id,
        subject: 'Mathematics',
        topic: 'Arithmetic',
        minClass,
        maxClass,
        difficulty,
        question: `What is ${big} − ${small}?`,
        options,
        correctIndex,
        explanation: `Taking ${small} away from ${big} leaves ${ans}.`,
      };
    }

    if (maxClass <= 6) {
      const mult = difficulty === 'easy' ? randInt(2, 9) : randInt(6, 15);
      const other = difficulty === 'easy' ? randInt(3, 12) : randInt(7, 19);
      if (difficulty === 'hard' && Math.random() > 0.45) {
        const divisor = randInt(4, 12);
        const quotient = randInt(6, 18);
        const dividend = divisor * quotient;
        const { options, correctIndex } = buildNumericOptions(quotient, [1, -1, 2, -2, 3]);
        return {
          id,
          subject: 'Mathematics',
          topic: 'Arithmetic',
          minClass,
          maxClass,
          difficulty,
          question: `Calculate ${dividend} ÷ ${divisor}.`,
          options,
          correctIndex,
          explanation: `Since ${divisor} × ${quotient} = ${dividend}, the quotient is ${quotient}.`,
        };
      }
      const ans = mult * other;
      const { options, correctIndex } = buildNumericOptions(ans, [mult, -mult, 2, -2, 10]);
      return {
        id,
        subject: 'Mathematics',
        topic: 'Arithmetic',
        minClass,
        maxClass,
        difficulty,
        question: `What is ${mult} × ${other}?`,
        options,
        correctIndex,
        explanation: `Multiplying ${mult} by ${other} equals ${ans}.`,
      };
    }

    // Classes 7–12 Arithmetic / Percentages / Powers
    const pctChoices = difficulty === 'easy' ? [10, 20, 25, 50] : [15, 20, 30, 35, 40, 75];
    const pct = pctChoices[randInt(0, pctChoices.length - 1)];
    const base = randInt(2, 12) * 20;
    const ans = (pct * base) / 100;
    const { options, correctIndex } = buildNumericOptions(ans, [5, -5, 10, -10, 2]);
    return {
      id,
      subject: 'Mathematics',
      topic: 'Arithmetic',
      minClass,
      maxClass,
      difficulty,
      question: `What is ${pct}% of ${base}?`,
      options,
      correctIndex,
      explanation: `${pct}% of ${base} = (${pct} / 100) × ${base} = ${ans}.`,
    };
  }

  if (topic === 'Fractions & Decimals') {
    const den = [4, 5, 6, 8, 10, 12][randInt(0, 5)];
    const n1 = randInt(1, den - 2);
    const n2 = randInt(1, den - n1);
    const sumNum = n1 + n2;
    const g = gcd(sumNum, den);
    const simpNum = sumNum / g;
    const simpDen = den / g;
    const correctStr = simpDen === 1 ? `${simpNum}` : `${simpNum}/${simpDen}`;
    const distractors = new Set<string>([correctStr]);
    const candidates = [
      `${n1 + n2}/${den * 2}`,
      `${Math.max(1, n1 + n2 - 1)}/${den}`,
      `${n1 + n2 + 1}/${den}`,
      `${simpNum}/${simpDen + 1}`,
      `${simpNum + 1}/${simpDen + 2}`,
    ];
    for (const c of candidates) {
      if (distractors.size < 4 && c !== correctStr) distractors.add(c);
    }
    const opts = Array.from(distractors).slice(0, 4);
    for (let i = opts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [opts[i], opts[j]] = [opts[j], opts[i]];
    }
    return {
      id,
      subject: 'Mathematics',
      topic: 'Fractions & Decimals',
      minClass,
      maxClass,
      difficulty,
      question: `What is ${n1}/${den} + ${n2}/${den} in simplest form?`,
      options: opts as [string, string, string, string],
      correctIndex: opts.indexOf(correctStr),
      explanation: `Add the numerators over the same denominator: (${n1} + ${n2})/${den} = ${sumNum}/${den}${
        g > 1 ? `, which simplifies to ${correctStr}` : ''
      }.`,
    };
  }

  if (topic === 'Geometry') {
    const w = difficulty === 'easy' ? randInt(3, 10) : randInt(6, 18);
    const h = difficulty === 'easy' ? randInt(2, 8) : randInt(4, 15);
    const askPerimeter = Math.random() > 0.5;
    if (askPerimeter) {
      const ans = 2 * (w + h);
      const { options, correctIndex } = buildNumericOptions(ans, [2, -2, w, w + h - ans], ' cm');
      return {
        id,
        subject: 'Mathematics',
        topic: 'Geometry',
        minClass,
        maxClass,
        difficulty,
        question: `What is the perimeter of a rectangle with length ${w} cm and width ${h} cm?`,
        options,
        correctIndex,
        explanation: `Perimeter = 2 × (length + width) = 2 × (${w} + ${h}) = ${ans} cm.`,
      };
    }
    const ans = w * h;
    const { options, correctIndex } = buildNumericOptions(ans, [w, -h, 4, -4], ' cm²');
    return {
      id,
      subject: 'Mathematics',
      topic: 'Geometry',
      minClass,
      maxClass,
      difficulty,
      question: `What is the area of a rectangle with length ${w} cm and width ${h} cm?`,
      options,
      correctIndex,
      explanation: `Area = length × width = ${w} × ${h} = ${ans} cm².`,
    };
  }

  if (topic === 'Algebra') {
    const x = difficulty === 'easy' ? randInt(2, 12) : randInt(3, 18);
    const a = difficulty === 'easy' ? randInt(2, 5) : randInt(3, 9);
    const b = randInt(2, 15);
    const rhs = a * x + b;
    const { options, correctIndex } = buildNumericOptions(x, [1, -1, 2, -2, 3]);
    return {
      id,
      subject: 'Mathematics',
      topic: 'Algebra',
      minClass,
      maxClass,
      difficulty,
      question: `Solve for x: ${a}x + ${b} = ${rhs}`,
      options,
      correctIndex,
      explanation: `Subtract ${b} from both sides to get ${a}x = ${rhs - b}, then divide by ${a} to find x = ${x}.`,
    };
  }

  // Fallback arithmetic
  const a = randInt(5, 25);
  const b = randInt(4, 18);
  const ans = a + b;
  const { options, correctIndex } = buildNumericOptions(ans, [1, -1, 2, -2]);
  return {
    id,
    subject: 'Mathematics',
    topic,
    minClass,
    maxClass,
    difficulty,
    question: `Compute ${a} + ${b}.`,
    options,
    correctIndex,
    explanation: `${a} + ${b} = ${ans}.`,
  };
}
