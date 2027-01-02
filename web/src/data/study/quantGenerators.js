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

  let step = 1;
  while (distractors.length < 3) {
    const label = formatter(correct + step * 5);
    if (!seen.has(label)) {
      seen.add(label);
      distractors.push(label);
    }
    step += 1;
  }

  return shuffle([formatter(correct), ...distractors]);
}

/* ---------- PERCENTAGES ---------- */

function genPctSuccessive() {
  const x = pick([10, 15, 20, 25, 30, 40]);
  const y = pick([-10, -15, -20, -25, -30, 10, 20]);
  const net = Math.round((x + y + (x * y) / 100) * 100) / 100;
  const item = pick(["a commodity", "a mutual fund NAV", "a gadget", "a retail stock"]);
  const fmt = (v) => (v === 0 ? "No change" : `${Math.abs(v)}% ${v > 0 ? "increase" : "decrease"}`);
  const answer = fmt(net);

  const seen = new Set([answer]);
  const distractors = [];
  for (const val of shuffle([-net, x + y, net + 2, net - 2, net + 4, net - 4])) {
    const label = fmt(Math.round(val * 100) / 100);
    if (!seen.has(label)) {
      seen.add(label);
      distractors.push(label);
    }
    if (distractors.length === 3) break;
  }

  return {
    pattern: "Two % Changes in a Row",
    difficulty: "Easy",
    question: `The price of ${item} is first increased by ${x}% and ${
      y > 0 ? `further increased by ${y}%` : `then decreased by ${Math.abs(y)}%`
    }. What is the net percentage change?`,
    options: shuffle([answer, ...distractors]),
    answer,
    explanation: `Using x + y + (xy)/100: ${x} + (${y}) + (${x} × ${y})/100 = ${net}% (${answer}).`,
  };
}

function genPctConsumption() {
  const cases = [
    { dir: "increases", opp: "reduced", p: 25, ans: "20%", alt: ["25%", "16.67%", "15%"] },
    { dir: "increases", opp: "reduced", p: 20, ans: "16.67%", alt: ["20%", "15%", "25%"] },
    { dir: "increases", opp: "reduced", p: 50, ans: "33.33%", alt: ["50%", "25%", "40%"] },
    { dir: "increases", opp: "reduced", p: 60, ans: "37.5%", alt: ["40%", "35%", "60%"] },
    { dir: "decreases", opp: "increased", p: 20, ans: "25%", alt: ["20%", "16.67%", "30%"] },
    { dir: "decreases", opp: "increased", p: 25, ans: "33.33%", alt: ["25%", "20%", "30%"] },
  ];
  const c = pick(cases);
  const commodity = pick(["sugar", "petrol", "cooking oil", "wheat"]);
  const denom = c.dir === "increases" ? 100 + c.p : 100 - c.p;

  return {
    pattern: "Price vs Usage Balance",
    difficulty: "Moderate",
    question: `If the price of ${commodity} ${c.dir} by ${c.p}%, by what percentage should usage be ${c.opp} so total spending stays unchanged?`,
    options: shuffle([c.ans, ...c.alt]),
    answer: c.ans,
    explanation: `Use (${c.p} / ${denom}) × 100 = ${c.ans}.`,
  };
}

function genPctExamMarks() {
  const maxMarks = pick([200, 300, 400, 500, 600, 800]);
  const [a, b, passPct] = pick([
    [25, 40, 30],
    [30, 45, 35],
    [30, 50, 40],
    [35, 50, 40],
  ]);
  const failBy = (maxMarks * (passPct - a)) / 100;
  const extra = (maxMarks * (b - passPct)) / 100;
  const passMarks = (maxMarks * passPct) / 100;
  const askPassing = Math.random() < 0.5;
  const correct = askPassing ? passMarks : maxMarks;

  return {
    pattern: "Exam Pass/Fail Marks",
    difficulty: "Exam Level",
    question: `Student A gets ${a}% and fails by ${failBy} marks. Student B gets ${b}% and scores ${extra} marks above the pass mark. Find the ${
      askPassing ? "minimum passing marks" : "total marks of the exam"
    }.`,
    options: buildNumericOptions(
      correct,
      askPassing ? [-40, -20, -10, 10, 20, 40] : [-100, -50, 50, 100, 150]
    ),
    answer: String(correct),
    explanation: `${b}% − ${a}% = ${b - a}% equals ${failBy} + ${extra} = ${
      failBy + extra
    } marks. So 100% = ${maxMarks}${askPassing ? `, and pass marks = ${passMarks}` : ""}.`,
  };
}

function genPctSalaryRemainder() {
  const total = pick([20000, 30000, 40000, 50000, 60000, 80000]);
  const a = pick([20, 25, 30, 40]);
  const b = pick([20, 25, 40, 50]);
  const saved = ((total * (100 - a)) / 100) * ((100 - b) / 100);

  return {
    pattern: "Remaining Salary Chain",
    difficulty: "Moderate",
    question: `A person spends ${a}% of their salary on rent and ${b}% of the remaining on groceries. If they save ${formatRupees(
      saved
    )}, what is their monthly salary?`,
    options: buildNumericOptions(total, [-10000, -5000, 5000, 10000, 12000], formatRupees),
    answer: formatRupees(total),
    explanation: `Leftover = ${100 - a}% × ${100 - b}% = ${
      ((100 - a) * (100 - b)) / 100
    }%. Salary = ${formatRupees(saved)} × (100/${100 - a}) × (100/${100 - b}) = ${formatRupees(total)}.`,
  };
}

/* ---------- RATIOS ---------- */

function genRatioCombineShare() {
  const { a1, b1, b2, c2 } = pick([
    { a1: 2, b1: 3, b2: 4, c2: 5 },
    { a1: 3, b1: 4, b2: 6, c2: 5 },
    { a1: 2, b1: 5, b2: 3, c2: 4 },
    { a1: 3, b1: 2, b2: 5, c2: 4 },
  ]);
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
    pattern: "Combined Ratios & Shares",
    difficulty: "Moderate",
    question: `${formatRupees(total)} is divided among A, B, and C so that A : B = ${a1} : ${b1} and B : C = ${b2} : ${c2}. Find ${target.name}'s share.`,
    options: buildNumericOptions(target.share, [-400, -200, -100, 100, 200, 400], formatRupees),
    answer: formatRupees(target.share),
    explanation: `A : B : C = ${A} : ${B} : ${C} (total ${A + B + C} parts). 1 part = ${formatRupees(
      mult
    )}, so ${target.name} gets ${formatRupees(target.share)}.`,
  };
}

function genRatioMixture() {
  const [a, b, c, d] = pick([
    [3, 1, 3, 2],
    [4, 1, 2, 1],
    [5, 2, 5, 4],
    [3, 2, 1, 1],
    [5, 1, 5, 3],
  ]);
  const m = pick([5, 6, 8, 10, 12, 15]);
  const totalVol = m * (a + b);
  const milk = a * m;
  const water = b * m;
  const newWater = (milk * d) / c;
  const added = newWater - water;

  return {
    pattern: "Milk & Water Mixture",
    difficulty: "Moderate",
    question: `A container has ${totalVol} L of milk and water in the ratio ${a} : ${b}. How many litres of water should be added to make the ratio ${c} : ${d}?`,
    options: buildNumericOptions(added, [-10, -5, -4, 4, 5, 10], (v) => `${v} L`),
    answer: `${added} L`,
    explanation: `Milk = ${milk} L, Water = ${water} L. Milk stays unchanged, so required water = (${milk} × ${d}) ÷ ${c} = ${newWater} L. Add ${newWater} − ${water} = ${added} L.`,
  };
}

function genRatioCoins() {
  const [a, b, c] = pick([
    [2, 3, 4],
    [3, 4, 5],
    [5, 3, 2],
    [4, 5, 2],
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
    question: `A bag has ₹1, ₹2, and ₹5 coins in the ratio ${a} : ${b} : ${c}. If the total value is ${formatRupees(
      totalValue
    )}, how many ${denom} coins are there?`,
    options: buildNumericOptions(count, [-15, -10, -5, 5, 10, 15]),
    answer: String(count),
    explanation: `1 set = ₹${unitValue}. Sets = ${totalValue} ÷ ${unitValue} = ${m}. So ${denom} coins = ${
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
    [3, 5],
  ]);
  const m = pick([4, 5, 6, 8]);
  const step = pick([1, 2]);
  const t = m * step;
  const g = gcd(a + step, b + step);
  const c = (a + step) / g;
  const d = (b + step) / g;
  const ageA = a * m;

  return {
    pattern: "Ages Ratio Shift",
    difficulty: "Moderate",
    question: `Present ages of Rohan and Meera are in the ratio ${a} : ${b}. After ${t} years, the ratio becomes ${c} : ${d}. Find Rohan's present age.`,
    options: buildNumericOptions(ageA, [-8, -6, -4, 4, 6, 8], (v) => `${v} years`),
    answer: `${ageA} years`,
    explanation: `Age gap stays constant (${b - a}). Scaling ${c}:${d} to ${a + step}:${
      b + step
    } shows +${step} part = ${t} years → 1 part = ${m} years. Rohan = ${ageA} years.`,
  };
}

export const QUANT_GENERATORS = {
  percentages: () =>
    pick([
      genPctSuccessive,
      genPctConsumption,
      genPctExamMarks,
      genPctSalaryRemainder,
    ])(),
  ratios: () =>
    pick([
      genRatioCombineShare,
      genRatioMixture,
      genRatioCoins,
      genRatioAges,
    ])(),
};
