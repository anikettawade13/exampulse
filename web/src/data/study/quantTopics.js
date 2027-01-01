function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    [x, y] = [y, x % y];
  }
  return x || 1;
}

function lcm(a, b) {
  return Math.abs(a * b) / gcd(a, b);
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatRupees(n) {
  return `₹${n.toLocaleString("en-IN")}`;
}

function buildNumericOptions(
  correct,
  offsets,
  formatter = (v) => String(v),
  allowNegative = false
) {
  const seen = new Set([formatter(correct)]);
  const distractors = [];

  for (const off of shuffle(offsets)) {
    const candidate = Math.round((correct + off) * 100) / 100;
    if (!allowNegative && candidate <= 0) continue;
    const label = formatter(candidate);
    if (!seen.has(label)) {
      seen.add(label);
      distractors.push(label);
    }
    if (distractors.length === 3) break;
  }

  let fallbackStep = 1;
  while (distractors.length < 3) {
    const label = formatter(correct + fallbackStep * 5);
    if (!seen.has(label)) {
      seen.add(label);
      distractors.push(label);
    }
    fallbackStep += 1;
  }

  return shuffle([formatter(correct), ...distractors]);
}

/* ---------------- PERCENTAGES GENERATORS ---------------- */

function genPctSuccessive() {
  const x = pick([10, 15, 20, 25, 30, 40]);
  const y = pick([-10, -15, -20, -25, -30, 10, 20]);
  const net = Math.round((x + y + (x * y) / 100) * 100) / 100;
  const item = pick([
    "a commodity",
    "a mutual fund NAV",
    "an electronics gadget",
    "a retail stock",
  ]);

  const fmt = (val) => {
    if (val === 0) return "No change";
    return `${Math.abs(val)}% ${val > 0 ? "increase" : "decrease"}`;
  };

  const answer = fmt(net);
  const rawCandidates = [
    -net,
    x + y,
    Math.round((net + 2) * 100) / 100,
    Math.round((net - 2) * 100) / 100,
    Math.round((net + 4) * 100) / 100,
    Math.round((net - 4) * 100) / 100,
  ];
  const seen = new Set([answer]);
  const distractors = [];
  for (const val of shuffle(rawCandidates)) {
    const label = fmt(val);
    if (!seen.has(label)) {
      seen.add(label);
      distractors.push(label);
    }
    if (distractors.length === 3) break;
  }

  const secondVerb =
    y > 0 ? `further increased by ${y}%` : `then decreased by ${Math.abs(y)}%`;
  const signY = y > 0 ? `+${y}` : `${y}`;

  return {
    pattern: "Two % Changes in a Row",
    difficulty: "Easy",
    question: `The price of ${item} is first increased by ${x}% and ${secondVerb}. What is the net percentage change in its price?`,
    options: shuffle([answer, ...distractors]),
    answer,
    explanation: `Formula: x + y + (x × y) / 100. Put x = +${x} and y = ${signY} → ${x} + (${signY}) + (${x} × ${y}) / 100 = ${
      x + y
    } + ${(x * y) / 100} = ${net}% (${answer}).`,
  };
}

function genPctConsumption() {
  const cases = [
    { dir: "increases", opp: "reduced", p: 25, ans: "20%", frac: "1/4 → 1/5", alt: ["25%", "16.67%", "15%"] },
    { dir: "increases", opp: "reduced", p: 20, ans: "16.67%", frac: "1/5 → 1/6", alt: ["20%", "15%", "25%"] },
    { dir: "increases", opp: "reduced", p: 50, ans: "33.33%", frac: "1/2 → 1/3", alt: ["50%", "25%", "40%"] },
    { dir: "increases", opp: "reduced", p: 60, ans: "37.5%", frac: "3/5 → 3/8", alt: ["40%", "35%", "60%"] },
    { dir: "increases", opp: "reduced", p: 10, ans: "9.09%", frac: "1/10 → 1/11", alt: ["10%", "11.11%", "8.33%"] },
    { dir: "decreases", opp: "increased", p: 20, ans: "25%", frac: "1/5 → 1/4", alt: ["20%", "16.67%", "30%"] },
    { dir: "decreases", opp: "increased", p: 25, ans: "33.33%", frac: "1/4 → 1/3", alt: ["25%", "20%", "30%"] },
    { dir: "decreases", opp: "increased", p: 10, ans: "11.11%", frac: "1/10 → 1/9", alt: ["10%", "9.09%", "12.5%"] },
    { dir: "decreases", opp: "increased", p: 37.5, ans: "60%", frac: "3/8 → 3/5", alt: ["37.5%", "50%", "40%"] },
  ];
  const chosen = pick(cases);
  const commodity = pick(["sugar", "petrol", "cooking oil", "wheat", "coffee"]);
  const denom = chosen.dir === "increases" ? 100 + chosen.p : 100 - chosen.p;

  return {
    pattern: "Price vs Usage Balance",
    difficulty: "Moderate",
    question: `If the price of ${commodity} ${chosen.dir} by ${chosen.p}%, by what percentage should a family's usage be ${chosen.opp} so that total monthly spending stays the same?`,
    options: shuffle([chosen.ans, ...chosen.alt]),
    answer: chosen.ans,
    explanation: `Use (${chosen.p} / ${denom}) × 100 = ${chosen.ans}. Fraction shortcut: ${chosen.frac}.`,
  };
}

function genPctExamMarks() {
  const maxMarks = pick([200, 300, 400, 500, 600, 800]);
  const [a, b, passPct] = pick([
    [25, 40, 30],
    [30, 45, 35],
    [30, 50, 40],
    [35, 50, 40],
    [28, 43, 33],
  ]);
  const failBy = (maxMarks * (passPct - a)) / 100;
  const extra = (maxMarks * (b - passPct)) / 100;
  const passMarks = (maxMarks * passPct) / 100;
  const askPassing = Math.random() < 0.5;

  const correct = askPassing ? passMarks : maxMarks;
  const offsets = askPassing
    ? [-40, -20, -10, 10, 20, 40]
    : [-100, -50, 50, 100, 150];

  return {
    pattern: "Exam Pass/Fail Marks",
    difficulty: "Exam Level",
    question: `In an exam, Student A gets ${a}% and fails by ${failBy} marks. Student B gets ${b}% and scores ${extra} marks above the pass mark. Find the ${
      askPassing ? "minimum passing marks" : "total (maximum) marks of the exam"
    }.`,
    options: buildNumericOptions(correct, offsets),
    answer: String(correct),
    explanation: `Gap between their percentages = ${b}% − ${a}% = ${b - a}%. Gap between their marks = ${failBy} + ${extra} = ${
      failBy + extra
    }. So 100% (Total Marks) = (${failBy + extra} / ${b - a}) × 100 = ${maxMarks}.${
      askPassing
        ? ` Pass marks = ${a}% of ${maxMarks} + ${failBy} = ${passMarks}.`
        : ""
    }`,
  };
}

function genPctSalaryRemainder() {
  const total = pick([20000, 24000, 30000, 40000, 50000, 60000, 80000]);
  const a = pick([20, 25, 30, 40]);
  const b = pick([20, 25, 40, 50]);
  const saved = ((total * (100 - a)) / 100) * ((100 - b) / 100);

  return {
    pattern: "Remaining Salary Chain",
    difficulty: "Moderate",
    question: `A person spends ${a}% of their monthly salary on rent and ${b}% of the remaining amount on groceries. If they save ${formatRupees(
      saved
    )} per month, what is their monthly salary?`,
    options: buildNumericOptions(
      total,
      [-10000, -5000, -4000, 5000, 10000, 12000],
      formatRupees
    ),
    answer: formatRupees(total),
    explanation: `After ${a}% rent, ${100 - a}% is left. After ${b}% of that, ${
      100 - b
    }% of ${100 - a}% = ${((100 - a) * (100 - b)) / 100}% is saved. So Salary = ${formatRupees(
      saved
    )} × (100 / ${100 - a}) × (100 / ${100 - b}) = ${formatRupees(total)}.`,
  };
}

function genPctCompoundGrowth() {
  const base = pick([10000, 20000, 40000, 50000, 60000, 80000]);
  const r = pick([5, 10, 20]);
  const isGrowth = Math.random() < 0.6;
  const factor = isGrowth ? 100 + r : 100 - r;
  const finalVal = (base / 10000) * factor * factor;
  const subject = isGrowth
    ? "the population of a town"
    : "the value of a machine";
  const formatter = isGrowth ? (v) => v.toLocaleString("en-IN") : formatRupees;

  return {
    pattern: "2-Year Growth / Drop",
    difficulty: "Easy",
    question: `If ${subject} is currently ${formatter(base)} and ${
      isGrowth ? "increases" : "decreases"
    } by ${r}% every year, what will it be after 2 years?`,
    options: buildNumericOptions(
      finalVal,
      [
        -2000,
        -1000,
        -500,
        500,
        1000,
        2000,
        (base * r * 2) / 100 - (finalVal - base),
      ],
      formatter
    ),
    answer: formatter(finalVal),
    explanation: `Apply the ${r}% change twice: ${formatter(
      base
    )} × (${factor}/100) × (${factor}/100) = ${formatter(finalVal)}.`,
  };
}

/* ---------------- RATIO & PROPORTION GENERATORS ---------------- */

function genRatioCombineShare() {
  const pairs = [
    { a1: 2, b1: 3, b2: 4, c2: 5 },
    { a1: 3, b1: 4, b2: 6, c2: 5 },
    { a1: 2, b1: 5, b2: 3, c2: 4 },
    { a1: 3, b1: 2, b2: 5, c2: 4 },
    { a1: 4, b1: 3, b2: 2, c2: 5 },
  ];
  const { a1, b1, b2, c2 } = pick(pairs);
  const L = lcm(b1, b2);
  let A = a1 * (L / b1);
  let B = L;
  let C = c2 * (L / b2);
  const g = gcd(gcd(A, B), C);
  A /= g;
  B /= g;
  C /= g;

  const mult = pick([100, 150, 200, 250, 300]);
  const total = mult * (A + B + C);
  const target = pick([
    { name: "A", share: A * mult },
    { name: "B", share: B * mult },
    { name: "C", share: C * mult },
  ]);

  return {
    pattern: "Combining Ratios & Shares",
    difficulty: "Moderate",
    question: `${formatRupees(
      total
    )} is divided among A, B, and C so that A : B = ${a1} : ${b1} and B : C = ${b2} : ${c2}. How much does ${
      target.name
    } get?`,
    options: buildNumericOptions(
      target.share,
      [-400, -200, -100, 100, 200, 400],
      formatRupees
    ),
    answer: formatRupees(target.share),
    explanation: `Make B equal in both ratios (LCM of ${b1} and ${b2} = ${L}) → A : B : C = ${A} : ${B} : ${C}. Total parts = ${
      A + B + C
    }. Value of 1 part = ${formatRupees(total)} ÷ ${A + B + C} = ${formatRupees(
      mult
    )}. So ${target.name}'s share = ${formatRupees(target.share)}.`,
  };
}

function genRatioAddConstant() {
  const [a, b] = pick([
    [2, 3],
    [3, 4],
    [3, 5],
    [4, 5],
    [5, 7],
    [2, 5],
  ]);
  const m = pick([4, 5, 6, 8, 9, 10]);
  const step = pick([1, 2]);
  const k = m * step;
  const x = a * m;
  const y = b * m;
  const g = gcd(a + step, b + step);
  const c = (a + step) / g;
  const d = (b + step) / g;
  const askSum = Math.random() < 0.45;
  const correct = askSum ? x + y : x;

  return {
    pattern: "Same Number Added to Both",
    difficulty: "Exam Level",
    question: `Two numbers are in the ratio ${a} : ${b}. When ${k} is added to both numbers, the new ratio becomes ${c} : ${d}. Find ${
      askSum
        ? "the sum of the two original numbers"
        : "the smaller original number"
    }.`,
    options: buildNumericOptions(correct, [-12, -8, -4, 4, 8, 12]),
    answer: String(correct),
    explanation: `Because the same number (${k}) is added to both, the gap between them doesn't change. Writing ${c}:${d} as ${
      a + step
    }:${b + step} shows each side grew by ${step} part = ${k} → 1 part = ${m}. Original numbers = ${x} and ${y}${
      askSum ? ` (sum = ${x + y})` : ""
    }.`,
  };
}

function genRatioMixture() {
  const setups = [
    [3, 1, 3, 2],
    [4, 1, 2, 1],
    [5, 2, 5, 4],
    [3, 2, 1, 1],
    [5, 1, 5, 3],
    [7, 2, 7, 5],
    [4, 3, 2, 3],
  ];
  const [a, b, c, d] = pick(setups);
  const m = pick([5, 6, 8, 10, 12, 15]);
  const totalVol = m * (a + b);
  const milk = a * m;
  const water = b * m;
  const newWater = (milk * d) / c;
  const added = newWater - water;

  return {
    pattern: "Milk & Water Mixture",
    difficulty: "Moderate",
    question: `A container has ${totalVol} litres of milk and water in the ratio ${a} : ${b}. How many litres of water should be added to make the ratio ${c} : ${d}?`,
    options: buildNumericOptions(
      added,
      [-10, -5, -4, 4, 5, 10],
      (v) => `${v} L`
    ),
    answer: `${added} L`,
    explanation: `Start with Milk = ${milk} L and Water = ${water} L. We only add water, so Milk stays ${milk} L. For ratio ${c}:${d}, new water must be (${milk} × ${d}) ÷ ${c} = ${newWater} L. Water to add = ${newWater} − ${water} = ${added} L.`,
  };
}

function genRatioCoins() {
  const [a, b, c] = pick([
    [2, 3, 4],
    [3, 4, 5],
    [5, 3, 2],
    [4, 5, 2],
    [3, 2, 4],
    [1, 2, 3],
  ]);
  const m = pick([5, 8, 10, 12, 15, 20]);
  const unitValue = a * 1 + b * 2 + c * 5;
  const totalValue = m * unitValue;
  const askFive = Math.random() < 0.5;
  const denom = askFive ? "₹5" : "₹2";
  const count = askFive ? c * m : b * m;

  return {
    pattern: "Coins in a Bag",
    difficulty: "Easy",
    question: `A bag has ₹1, ₹2, and ₹5 coins in the ratio ${a} : ${b} : ${c}. If the total money in the bag is ${formatRupees(
      totalValue
    )}, how many ${denom} coins are there?`,
    options: buildNumericOptions(count, [-15, -10, -5, 5, 10, 15]),
    answer: String(count),
    explanation: `Value of 1 set of coins = (${a} × ₹1) + (${b} × ₹2) + (${c} × ₹5) = ₹${unitValue}. Number of sets = ${totalValue} ÷ ${unitValue} = ${m}. So ${denom} coins = ${
      askFive ? c : b
    } × ${m} = ${count}.`,
  };
}

function genRatioAges() {
  const [a, b] = pick([
    [3, 4],
    [4, 5],
    [5, 7],
    [2, 3],
    [5, 6],
    [3, 5],
  ]);
  const m = pick([4, 5, 6, 8]);
  const step = pick([1, 2]);
  const t = m * step;
  const g = gcd(a + step, b + step);
  const c = (a + step) / g;
  const d = (b + step) / g;
  const ageA = a * m;
  const ageB = b * m;

  return {
    pattern: "Ages Problem",
    difficulty: "Moderate",
    question: `The present ages of Rohan and Meera are in the ratio ${a} : ${b}. After ${t} years, their ages will be in the ratio ${c} : ${d}. What is Rohan's present age?`,
    options: buildNumericOptions(
      ageA,
      [-8, -6, -4, 4, 6, 8],
      (v) => `${v} years`
    ),
    answer: `${ageA} years`,
    explanation: `The age gap between two people never changes. Scaling ${c}:${d} to ${
      a + step
    }:${b + step} keeps the same gap (${b - a}). Both move up by ${step} part in ${t} years → 1 part = ${m} years. Rohan = ${a} × ${m} = ${ageA} years (Meera = ${ageB} years).`,
  };
}

/* ---------------- EXPORTED MODULE DEFINITIONS ---------------- */

export const QUANT_TOPICS = {
  percentages: {
    id: "percentages",
    trackId: "quant",
    trackLabel: "Quantitative Aptitude & DI",
    title: "Percentages",
    examWeight: "2–4 direct questions + used in Data Interpretation & Profit/Loss",
    summary:
      "Percent simply means 'out of 100'. For example, 25% means 25 out of 100 (or 1/4). Once you know the 4 core formulas below and common fraction shortcuts, you can solve most percentage problems mentally in 20–30 seconds.",
    formulas: [
      {
        label: "Percentage Increase or Decrease",
        lines: [
          [
            "Change % = ",
            { num: "New Value − Old Value", den: "Old Value" },
            " × 100",
          ],
        ],
        note: "Always divide by the OLD (starting) value. If the answer is positive, it is an increase; if negative, it is a decrease.",
        quickExample:
          "Price goes from ₹100 to ₹120 → ((120 − 100) ÷ 100) × 100 = 20% increase.",
      },
      {
        label: "Two Percentage Changes in a Row (Successive Change)",
        lines: [
          [
            "Total Change % = x + y + ",
            { num: "x × y", den: "100" },
          ],
        ],
        note: "Put a plus (+) sign when a value increases and a minus (−) sign when it decreases.",
        quickExample:
          "Price rises by 20% (+20) then drops by 10% (−10) → 20 − 10 + (20 × −10)/100 = 10 − 2 = +8% net rise.",
      },
      {
        label: "Keep Monthly Budget Same When Price Changes",
        lines: [
          [
            "If price goes UP by P%, cut usage by = ",
            { num: "P", den: "100 + P" },
            " × 100",
          ],
          [
            "If price goes DOWN by P%, raise usage by = ",
            { num: "P", den: "100 − P" },
            " × 100",
          ],
        ],
        note: "Use this whenever a question says 'total expenditure / spending remains unchanged'.",
        quickExample:
          "Sugar price rises by 25% → Cut usage by (25 ÷ 125) × 100 = 20%.",
      },
      {
        label: "Comparing Two Numbers ('A is how much % more/less than B?')",
        lines: [
          [
            "% Difference = ",
            { num: "Difference between A and B", den: "B" },
            " × 100",
          ],
        ],
        note: "Simple rule: Whatever number comes right after the word 'than' always goes at the bottom.",
        quickExample:
          "60 is how much % more than 50? '50' is after 'than' → (10 ÷ 50) × 100 = 20% more.",
      },
    ],
    cheatTable: {
      title: "Must-Know Fraction to Percentage Table",
      headers: ["Fraction", "Percent", "Fraction", "Percent"],
      rows: [
        ["1/2", "50%", "1/8", "12.5%"],
        ["1/3", "33.33%", "1/9", "11.11%"],
        ["1/4", "25%", "1/11", "9.09%"],
        ["1/5", "20%", "1/12", "8.33%"],
        ["1/6", "16.67%", "3/8", "37.5%"],
        ["1/7", "14.28%", "5/8", "62.5%"],
      ],
    },
    shortcuts: [
      "Flip trick: x% of y is the exact same as y% of x. Instead of finding 16% of 25, find 25% of 16 (= 4).",
      "Same % up then same % down ALWAYS gives a loss of (x² ÷ 100)%. Example: +20% then −20% = 4% loss (never 0%).",
      "Fast budget rule: If price rises by 1/4 (+25%), just add 1 to the bottom → cut usage by 1/5 (20%).",
      "For 'spends 20% on rent, then 30% of the remaining...', don't calculate each expense. Multiply what is LEFT: 80% × 70% = 56% saved.",
    ],
    examples: [
      {
        problem:
          "A book's price goes up by 25% and then drops by 20% during a sale. What is the overall percentage change?",
        steps: [
          "Write down both changes with signs: x = +25 and y = −20.",
          "Plug into the Successive Change formula: 25 + (−20) + (25 × −20) / 100.",
          "Simplify: 5 + (−500 / 100) = 5 − 5 = 0%.",
          "Answer: No change in price.",
        ],
      },
      {
        problem:
          "In an exam, Ravi scores 30% and fails by 25 marks. Priya scores 45% and gets 20 marks more than the pass mark. Find the total marks of the exam.",
        steps: [
          "Find the gap in their percentages: 45% − 30% = 15%.",
          "Find the gap in their marks: 25 marks below pass + 20 marks above pass = 45 marks.",
          "That means 15% = 45 marks → divide by 15 → 1% = 3 marks.",
          "Total marks (100%) = 3 × 100 = 300 marks.",
        ],
      },
    ],
    generateQuestion() {
      const fn = pick([
        genPctSuccessive,
        genPctConsumption,
        genPctExamMarks,
        genPctSalaryRemainder,
        genPctCompoundGrowth,
      ]);
      return fn();
    },
  },

  ratios: {
    id: "ratios",
    trackId: "quant",
    trackLabel: "Quantitative Aptitude & DI",
    title: "Ratio & Proportion",
    examWeight: "2–3 direct questions + base for Mixtures, Ages & Partnerships",
    summary:
      "A ratio simply compares two values in their simplest form. If a class has 20 boys and 30 girls, the ratio is 2 : 3. Treat ratio numbers as 'parts' or 'units'—finding the value of 1 part solves almost every question cleanly.",
    formulas: [
      {
        label: "Dividing a Total Amount into Parts (Unit Method)",
        lines: [
          [
            "Value of 1 Part = ",
            { num: "Total Amount", den: "Sum of All Ratio Parts" },
          ],
          ["Person's Share = Person's Ratio × Value of 1 Part"],
        ],
        note: "You don't need algebra (x) here—just find what 1 part equals and multiply.",
        quickExample:
          "Split ₹500 in ratio 2 : 3 → Total parts = 2 + 3 = 5 → 1 part = ₹100 → Shares are ₹200 and ₹300.",
      },
      {
        label: "Combining Two Ratios (Given A : B and B : C)",
        lines: [
          ["Make the common letter (B) equal in both ratios by multiplying."],
        ],
        note: "Multiply the first ratio by the second B, and the second ratio by the first B (or use their LCM).",
        quickExample:
          "A:B = 2:3 and B:C = 4:5 → Multiply first by 4 (8:12) and second by 3 (12:15) → A : B : C = 8 : 12 : 15.",
      },
      {
        label: "Mean Proportional (Middle Number)",
        lines: [
          ["Mean Proportional between a and c = ", { sqrt: "a × c" }],
        ],
        note: "Used when three numbers are in continuous proportion (a : b = b : c).",
        quickExample:
          "Mean proportional of 4 and 9 = √(4 × 9) = √36 = 6.",
      },
      {
        label: "Third & Fourth Proportional",
        lines: [
          ["Third Proportional (of a, b) = ", { num: [{ base: "b", sup: "2" }], den: "a" }],
          ["Fourth Proportional (of a, b, c) = ", { num: "b × c", den: "a" }],
        ],
        note: "Direct 15-second questions that show up frequently in Banking and SSC prelims.",
        quickExample:
          "Fourth proportional of 2, 3, and 6 = (3 × 6) ÷ 2 = 9.",
      },
    ],
    cheatTable: {
      title: "Quick Pattern Guide: What Stays the Same?",
      headers: ["Question Type", "What Never Changes", "Fastest First Step"],
      rows: [
        ["Ages after T years", "Age gap between them", "Make the ratio gap equal in both ratios"],
        ["Water added to milk", "Amount of milk", "Make the milk part equal in both ratios"],
        ["Bag of ₹1, ₹2, ₹5 coins", "Rupee value of 1 set", "Divide total ₹ by the value of 1 set"],
        ["Same number added to both", "Difference between numbers", "Match the gap, then see how many parts shifted"],
      ],
    },
    shortcuts: [
      "Think in 'parts', not 'x'. If A : B = 3 : 5 and total is ₹800, 8 parts = ₹800 → 1 part = ₹100 → A = ₹300.",
      "In milk-and-water problems where only water is added, milk does NOT change. Make the milk number match in both ratios—the jump in water tells you how much was added.",
      "In age problems, the age difference between two people stays fixed forever. Match that gap first, and the answer pops out in seconds.",
    ],
    examples: [
      {
        problem:
          "If A : B = 2 : 3 and B : C = 4 : 5, divide ₹7,000 among A, B, and C. How much does B get?",
        steps: [
          "Make B equal in both ratios: multiply (2 : 3) by 4 → 8 : 12, and multiply (4 : 5) by 3 → 12 : 15.",
          "Combine them: A : B : C = 8 : 12 : 15.",
          "Add all parts: 8 + 12 + 15 = 35 parts = ₹7,000 → 1 part = 7,000 ÷ 35 = ₹200.",
          "B's share = 12 parts × ₹200 = ₹2,400.",
        ],
      },
      {
        problem:
          "A 50 L mixture has milk and water in the ratio 4 : 1. How much water must be added to make the ratio 2 : 1?",
        steps: [
          "Split 50 L into 4 + 1 = 5 parts → 1 part = 10 L. So Milk = 40 L and Water = 10 L.",
          "Only water is added, so Milk stays 40 L. Make the milk part equal 4 in the new ratio: 2 : 1 becomes 4 : 2.",
          "Water goes from 1 part (10 L) to 2 parts (20 L).",
          "Water added = 20 L − 10 L = 10 L.",
        ],
      },
    ],
    generateQuestion() {
      const fn = pick([
        genRatioCombineShare,
        genRatioAddConstant,
        genRatioMixture,
        genRatioCoins,
        genRatioAges,
      ]);
      return fn();
    },
  },
};
