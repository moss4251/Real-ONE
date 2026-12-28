// Data & helpers for Page 5: Supermarket Checkout Roleplay Simulation

export const CASHIER_IMG = './assets/shouyin.54.41.png';

// All 6 pasted customer character assets (encoded safely for spaces & CJK)
export const CUSTOMER_CHARACTERS = [
  { id: 'boy', label: '小朋友', img: encodeURI('./assets/已粘贴 2026-12-28 下午3.54.58.png') },
  { id: 'farmer', label: '叔叔', img: encodeURI('./assets/已粘贴 2026-12-28 下午3.55.08.png') },
  { id: 'grandma', label: '奶奶', img: encodeURI('./assets/已粘贴 2026-12-28 下午3.55.17.png') },
  { id: 'grandpa', label: '爷爷', img: encodeURI('./assets/已粘贴 2026-12-28 下午3.55.25.png') },
  { id: 'girl', label: '小女孩', img: encodeURI('./assets/已粘贴 2026-12-28 下午3.55.35.png') },
  { id: 'office', label: '先生', img: encodeURI('./assets/已粘贴 2026-12-28 下午3.55.57.png') },
];

// Realistic product catalog grouped into 5 categories.
// Prices are stored strictly in integer jiao (1元 = 10角) to avoid float errors.
export const PRODUCT_CATALOG = [
  // 玩具 (Toys)
  { id: 'toy-car', name: '小汽车', category: '玩具', priceJiao: 185, bg: '#fee2e2' },
  { id: 'toy-bear', name: '布偶熊', category: '玩具', priceJiao: 248, bg: '#fef3c7' },
  { id: 'toy-blocks', name: '积木盒', category: '玩具', priceJiao: 325, bg: '#dbeafe' },
  { id: 'toy-cube', name: '魔方', category: '玩具', priceJiao: 96, bg: '#e0e7ff' },

  // 蔬菜 (Vegetables)
  { id: 'veg-cabbage', name: '白菜', category: '蔬菜', priceJiao: 35, bg: '#dcfce7' },
  { id: 'veg-tomato', name: '西红柿', category: '蔬菜', priceJiao: 48, bg: '#ffe4e6' },
  { id: 'veg-carrot', name: '胡萝卜', category: '蔬菜', priceJiao: 26, bg: '#ffedd5' },
  { id: 'veg-broccoli', name: '西兰花', category: '蔬菜', priceJiao: 52, bg: '#d1fae5' },

  // 水果 (Fruits)
  { id: 'fruit-apple', name: '苹果', category: '水果', priceJiao: 65, bg: '#fee2e2' },
  { id: 'fruit-banana', name: '香蕉', category: '水果', priceJiao: 42, bg: '#fef9c3' },
  { id: 'fruit-strawberry', name: '草莓', category: '水果', priceJiao: 158, bg: '#fce7f3' },
  { id: 'fruit-watermelon', name: '西瓜', category: '水果', priceJiao: 126, bg: '#dcfce7' },

  // 文具 (Stationery)
  { id: 'stat-pencil', name: '铅笔', category: '文具', priceJiao: 15, bg: '#fef9c3' },
  { id: 'stat-eraser', name: '橡皮', category: '文具', priceJiao: 22, bg: '#e0f2fe' },
  { id: 'stat-notebook', name: '笔记本', category: '文具', priceJiao: 78, bg: '#dbeafe' },
  { id: 'stat-crayons', name: '彩笔盒', category: '文具', priceJiao: 145, bg: '#fef3c7' },

  // 工具 (Tools)
  { id: 'tool-scissors', name: '剪刀', category: '工具', priceJiao: 85, bg: '#f1f5f9' },
  { id: 'tool-tape-measure', name: '卷尺', category: '工具', priceJiao: 114, bg: '#ffedd5' },
  { id: 'tool-screwdriver', name: '螺丝刀', category: '工具', priceJiao: 136, bg: '#fee2e2' },
  { id: 'tool-tape', name: '胶带', category: '工具', priceJiao: 38, bg: '#fef9c3' },
];

// Currency denominations used in Page 5 (integer jiao values)
export const SHOP_DENOMS = [
  { key: 'n100', valueJiao: 1000, label: '100元', img: './assets/100正.png', isCoin: false },
  { key: 'n50', valueJiao: 500, label: '50元', img: './assets/50正.png', isCoin: false },
  { key: 'n20', valueJiao: 200, label: '20元', img: './assets/20正.png', isCoin: false },
  { key: 'n10', valueJiao: 100, label: '10元', img: './assets/10正.png', isCoin: false },
  { key: 'n5', valueJiao: 50, label: '5元', img: './assets/5正.png', isCoin: false },
  { key: 'n1', valueJiao: 10, label: '1元', img: './assets/1正.png', isCoin: false },
  { key: 'c1', valueJiao: 10, label: '1元', img: './assets/1硬正.png', isCoin: true },
  { key: 'n05', valueJiao: 5, label: '5角', img: './assets/5毛正.png', isCoin: false },
  { key: 'c05', valueJiao: 5, label: '5角', img: './assets/5毛硬.png', isCoin: true },
  { key: 'n01', valueJiao: 1, label: '1角', img: './assets/1毛正.png', isCoin: false },
  { key: 'c01', valueJiao: 1, label: '1角', img: encodeURI('./assets/一毛硬正.png'), isCoin: true },
];

// Denominations displayed inside the open cash register drawer (2 clean rows)
export const REGISTER_DRAWER_ROWS = [
  // Top row: banknotes
  ['n50', 'n20', 'n10', 'n5', 'n1'],
  // Bottom row: small notes & coins
  ['c1', 'n05', 'c05', 'n01', 'c01'],
];

export const DENOM_MAP = Object.fromEntries(SHOP_DENOMS.map((d) => [d.key, d]));

export function formatPrice(jiao) {
  const safe = Math.max(0, Math.round(Math.abs(jiao)));
  const yuan = Math.floor(safe / 10);
  const rem = safe % 10;
  return `${yuan}元${rem}角`;
}

// Shuffle helper
function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Generate 6 shelf products guaranteeing all 5 categories appear + 1 extra random item
export function generateShelfItems() {
  const categories = ['玩具', '蔬菜', '水果', '文具', '工具'];
  const picked = [];
  const usedIds = new Set();

  for (const cat of categories) {
    const pool = PRODUCT_CATALOG.filter((p) => p.category === cat);
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    picked.push(chosen);
    usedIds.add(chosen.id);
  }

  const remaining = PRODUCT_CATALOG.filter((p) => !usedIds.has(p.id));
  picked.push(remaining[Math.floor(Math.random() * remaining.length)]);

  return shuffle(picked);
}

// Pick active customer + 2 distinct queue customers behind them
export function pickCustomerQueue(prevActiveId = null) {
  const candidates = prevActiveId
    ? CUSTOMER_CHARACTERS.filter((c) => c.id !== prevActiveId)
    : CUSTOMER_CHARACTERS;
  const active = candidates[Math.floor(Math.random() * candidates.length)];
  const queue = shuffle(CUSTOMER_CHARACTERS.filter((c) => c.id !== active.id)).slice(0, 3);
  return { active, queue };
}

// Pre-computed relaxed scatter positions inside the open flat-lay wallet pouch
const WALLET_SLOTS = [
  { x: 18, y: 24, rot: -11 },
  { x: 52, y: 20, rot: 7 },
  { x: 81, y: 27, rot: -6 },
  { x: 24, y: 52, rot: 9 },
  { x: 54, y: 50, rot: -8 },
  { x: 82, y: 56, rot: 12 },
  { x: 19, y: 79, rot: 6 },
  { x: 48, y: 78, rot: -10 },
  { x: 75, y: 80, rot: 8 },
];

// Generate customer's wallet containing scattered bills/coins strictly > priceJiao
export function generateWalletForPrice(priceJiao) {
  const chosenKeys = [];

  // 1. Always guarantee at least one covering banknote so simple overpayment works
  if (priceJiao <= 45) {
    chosenKeys.push(Math.random() < 0.55 ? 'n10' : 'n5');
  } else if (priceJiao <= 95) {
    chosenKeys.push(Math.random() < 0.65 ? 'n20' : 'n10');
  } else if (priceJiao <= 190) {
    chosenKeys.push(Math.random() < 0.65 ? 'n20' : 'n50');
  } else {
    chosenKeys.push(Math.random() < 0.75 ? 'n50' : 'n100');
  }

  // 2. Add a realistic mix of smaller notes and coins for flexible choices
  const extrasPool = ['n10', 'n5', 'n5', 'n1', 'n1', 'c1', 'n05', 'c05', 'n01', 'c01'];
  // Ensure at least one jiao piece and one small yuan piece
  chosenKeys.push(Math.random() < 0.5 ? 'n05' : 'c05');
  chosenKeys.push(Math.random() < 0.5 ? 'n01' : 'c01');
  chosenKeys.push(Math.random() < 0.5 ? 'n1' : 'c1');

  // Fill up to 8 or 9 scattered pieces
  const targetCount = 8 + Math.floor(Math.random() * 2); // 8 or 9 items
  const shuffledExtras = shuffle(extrasPool);
  for (const k of shuffledExtras) {
    if (chosenKeys.length >= targetCount) break;
    // Avoid giving two huge 100s unnecessarily
    chosenKeys.push(k);
  }

  // Guarantee total strictly exceeds priceJiao (safety check)
  let total = chosenKeys.reduce((sum, k) => sum + DENOM_MAP[k].valueJiao, 0);
  while (total <= priceJiao) {
    chosenKeys.push('n10');
    total += 100;
  }

  const slots = shuffle(WALLET_SLOTS);
  return shuffle(chosenKeys).map((denomKey, idx) => {
    const slot = slots[idx % slots.length];
    const jitterX = (Math.random() - 0.5) * 3.5;
    const jitterY = (Math.random() - 0.5) * 3.5;
    const jitterRot = (Math.random() - 0.5) * 6;
    return {
      uid: `w-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      denomKey,
      ...DENOM_MAP[denomKey],
      x: slot.x + jitterX,
      y: slot.y + jitterY,
      rot: slot.rot + jitterRot,
      z: idx + 1,
    };
  });
}
