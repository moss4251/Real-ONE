// Vehicle Speed Tiers (每连续对6个就变化，对应速度 1, 4, 9, 16, 25, 45 米/秒)
export const VEHICLE_TIERS = [
  { minStreak: 0, maxStreak: 5, name: '跑步', speed: 1, type: 'run' },
  { minStreak: 6, maxStreak: 11, name: '自行车', speed: 4, type: 'bike' },
  { minStreak: 12, maxStreak: 17, name: '电驴', speed: 9, type: 'scooter' },
  { minStreak: 18, maxStreak: 23, name: '汽车', speed: 16, type: 'car' },
  { minStreak: 24, maxStreak: 29, name: '飞机', speed: 25, type: 'plane' },
  { minStreak: 30, maxStreak: Infinity, name: '超人', speed: 45, type: 'superman' },
];

export function getVehicleTier(streak = 0) {
  if (streak >= 30) return VEHICLE_TIERS[5];
  if (streak >= 24) return VEHICLE_TIERS[4];
  if (streak >= 18) return VEHICLE_TIERS[3];
  if (streak >= 12) return VEHICLE_TIERS[2];
  if (streak >= 6) return VEHICLE_TIERS[1];
  return VEHICLE_TIERS[0];
}

export const MULTIPLICATION_FORMULAS = {
  "1x1": "一一得一",
  "1x2": "一二得二", "2x1": "一二得二",
  "1x3": "一三得三", "3x1": "一三得三",
  "1x4": "一四得四", "4x1": "一四得四",
  "1x5": "一五得五", "5x1": "一五得五",
  "1x6": "一六得六", "6x1": "一六得六",
  "1x7": "一七得七", "7x1": "一七得七",
  "1x8": "一八得八", "8x1": "一八得八",
  "1x9": "一九得九", "9x1": "一九得九",
  "2x2": "二二得四",
  "2x3": "二三得六", "3x2": "二三得六",
  "2x4": "二四得八", "4x2": "二四得八",
  "2x5": "二五一十", "5x2": "二五一十",
  "2x6": "二六十二", "6x2": "二六十二",
  "2x7": "二七十四", "7x2": "二七十四",
  "2x8": "二八十六", "8x2": "二八十六",
  "2x9": "二九十八", "9x2": "二九十八",
  "3x3": "三三得九",
  "3x4": "三四十二", "4x3": "三四十二",
  "3x5": "三五十五", "5x3": "三五十五",
  "3x6": "三六十八", "6x3": "三六十八",
  "3x7": "三七二十一", "7x3": "三七二十一",
  "3x8": "三八二十四", "8x3": "三八二十四",
  "3x9": "三九二十七", "9x3": "三九二十七",
  "4x4": "四四十六",
  "4x5": "四五二十", "5x4": "四五二十",
  "4x6": "四六二十四", "6x4": "四六二十四",
  "4x7": "四七二十八", "7x4": "四七二十八",
  "4x8": "四八三十二", "8x4": "四八三十二",
  "4x9": "四九三十六", "9x4": "四九三十六",
  "5x5": "五五二十五",
  "5x6": "五六三十", "6x5": "五六三十",
  "5x7": "五七三十五", "7x5": "五七三十五",
  "5x8": "五八四十", "8x5": "五八四十",
  "5x9": "五九四十五", "9x5": "五九四十五",
  "6x6": "六六三十六",
  "6x7": "六七四十二", "7x6": "六七四十二",
  "6x8": "六八四十八", "8x6": "六八四十八",
  "6x9": "六九五十四", "9x6": "六九五十四",
  "7x7": "七七四十九",
  "7x8": "七八五十六", "8x7": "七八五十六",
  "7x9": "七九六十三", "9x7": "七九六十三",
  "8x8": "八八六十四",
  "8x9": "八九七十二", "9x8": "八九七十二",
  "9x9": "九九八十一",
};

function generateDistractors(correctAnswer, factorA, factorB, op) {
  const distractors = new Set();
  if (op === '×') {
    distractors.add(factorA * Math.max(1, factorB - 1));
    distractors.add(factorA * Math.min(9, factorB + 1));
    distractors.add(Math.max(1, factorA - 1) * factorB);
    distractors.add(Math.min(9, factorA + 1) * factorB);
  } else {
    distractors.add(Math.max(1, correctAnswer - 1));
    distractors.add(Math.min(9, correctAnswer + 1));
    distractors.add(Math.max(1, correctAnswer - 2));
    distractors.add(Math.min(9, correctAnswer + 2));
  }

  if (correctAnswer > 10) {
    const tens = Math.floor(correctAnswer / 10);
    const ones = correctAnswer % 10;
    const transposed = ones * 10 + tens;
    if (transposed <= 81 && transposed !== correctAnswer) {
      distractors.add(transposed);
    }
    distractors.add(correctAnswer + 10);
    distractors.add(Math.max(1, correctAnswer - 10));
  }

  const candidateList = Array.from(distractors).filter(
    (n) => n > 0 && n <= 81 && n !== correctAnswer
  );

  for (let i = candidateList.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidateList[i], candidateList[j]] = [candidateList[j], candidateList[i]];
  }

  const result = candidateList.slice(0, 3);
  let offset = 1;
  while (result.length < 3) {
    const fallbackVal = correctAnswer + offset;
    if (fallbackVal > 0 && fallbackVal <= 81 && fallbackVal !== correctAnswer && !result.includes(fallbackVal)) {
      result.push(fallbackVal);
    }
    offset = offset > 0 ? -offset : -offset + 1;
  }

  return result;
}

export function generateQuestion(mode = 'test1') {
  const isDivision = mode === 'test2' ? Math.random() < 0.5 : false;

  if (isDivision) {
    const factorA = Math.floor(Math.random() * 9) + 1;
    const factorB = Math.floor(Math.random() * 9) + 1;
    const dividend = factorA * factorB;
    const divisor = Math.random() < 0.5 ? factorA : factorB;
    const quotient = dividend / divisor;
    
    const formulaKey = `${factorA}x${factorB}`;
    const formula = MULTIPLICATION_FORMULAS[formulaKey] || MULTIPLICATION_FORMULAS[`${factorB}x${factorA}`];

    const distractors = generateDistractors(quotient, divisor, quotient, '÷');
    const options = [quotient, ...distractors];
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }

    return {
      id: `${Date.now()}-${Math.random()}`,
      op: '÷',
      num1: dividend,
      num2: divisor,
      answer: quotient,
      formulaKey,
      formula: formula || `${factorA} × ${factorB} = ${dividend}`,
      options,
      displayQuestion: `${dividend} ÷ ${divisor} = ?`,
    };
  } else {
    const factorA = Math.floor(Math.random() * 9) + 1;
    const factorB = Math.floor(Math.random() * 9) + 1;
    const product = factorA * factorB;
    const formulaKey = `${factorA}x${factorB}`;
    const formula = MULTIPLICATION_FORMULAS[formulaKey] || MULTIPLICATION_FORMULAS[`${factorB}x${factorA}`];

    const distractors = generateDistractors(product, factorA, factorB, '×');
    const options = [product, ...distractors];
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }

    return {
      id: `${Date.now()}-${Math.random()}`,
      op: '×',
      num1: factorA,
      num2: factorB,
      answer: product,
      formulaKey,
      formula: formula || `${factorA} × ${factorB} = ${product}`,
      options,
      displayQuestion: `${factorA} × ${factorB} = ?`,
    };
  }
}
