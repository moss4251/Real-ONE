import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, RotateCcw, X, Trash2 } from 'lucide-react';
import ProductIcon from './ProductIcon';
import {
  CASHIER_IMG,
  DENOM_MAP,
  REGISTER_DRAWER_ROWS,
  formatPrice,
  generateShelfItems,
  generateWalletForPrice,
  pickCustomerQueue,
} from '../data/shopData';
import {
  playCashDrawerSound,
  playCorrectSound,
  playFanfare,
  playTapSound,
  playWrongSound,
} from '../utils/audio';

const EASE_CAM = [0.42, 0, 0.16, 1];
const EASE_SOFT = [0.22, 1, 0.36, 1];
const SPRING_SOFT = { type: 'spring', stiffness: 280, damping: 26, mass: 0.9 };
const SPRING_SNAP = { type: 'spring', stiffness: 360, damping: 26 };

/**
 * Page 3 (原第5页): Mobile-Landscape-Tuned Supermarket Checkout Simulation
 * Fits 100% cleanly inside 667x375 - 932x430 phone landscape AND desktop viewports
 * while preserving the smooth fixed-transformOrigin dolly camera & AnimatePresence overlays.
 */
export default function Page5ShopSim({ onPrevPage, soundEnabled = true }) {
  const [stage, setStage] = useState('idle');
  const [shelfItems, setShelfItems] = useState(() => generateShelfItems());
  const [{ active: customer, queue }, setCustomerData] = useState(() => pickCustomerQueue());
  const [roundNum, setRoundNum] = useState(1);

  const [selectedProductId, setSelectedProductId] = useState(null);
  const [confirmedProduct, setConfirmedProduct] = useState(null);

  const [walletItems, setWalletItems] = useState([]);
  const [selectedWalletUids, setSelectedWalletUids] = useState([]);
  const [paidItems, setPaidItems] = useState([]);

  const [changeItems, setChangeItems] = useState([]);
  const [shakeResult, setShakeResult] = useState(false);

  const timersRef = useRef([]);
  const schedule = (fn, ms) => {
    const id = setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
  };
  const clearTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };
  useEffect(() => () => clearTimers(), []);

  const selectedWalletItems = walletItems.filter((w) => selectedWalletUids.includes(w.uid));
  const selectedPayTotalJiao = selectedWalletItems.reduce((s, w) => s + w.valueJiao, 0);
  const paidTotalJiao = paidItems.reduce((s, w) => s + w.valueJiao, 0);
  const changeTotalJiao = changeItems.reduce((s, c) => s + DENOM_MAP[c.denomKey].valueJiao, 0);
  const priceJiao = confirmedProduct ? confirmedProduct.priceJiao : 0;
  const expectedChangeJiao = Math.max(0, paidTotalJiao - priceJiao);

  const isUnderpaid = confirmedProduct && paidTotalJiao < priceJiao;
  const isChangeExact = !isUnderpaid && changeTotalJiao === expectedChangeJiao;
  const isSuccess = Boolean(confirmedProduct && !isUnderpaid && isChangeExact);

  const getCameraTarget = () => {
    switch (stage) {
      case 'zoom_shelf':
        return { x: '0%', y: '4%', scale: 1.38 };
      case 'zoom_customer':
        return { x: '-26%', y: '3%', scale: 1.38 };
      case 'zoom_cashier':
        return { x: '26%', y: '3%', scale: 1.38 };
      default:
        return { x: '0%', y: '0%', scale: 1 };
    }
  };

  const handleStart = () => {
    if (stage !== 'idle') return;
    clearTimers();
    if (soundEnabled) playTapSound(520);
    setStage('step_forward');
    schedule(() => {
      setStage('zoom_shelf');
      if (soundEnabled) playTapSound(740);
    }, 950);
  };

  const handlePickProduct = (item) => {
    if (stage !== 'zoom_shelf') return;
    if (soundEnabled) playTapSound(selectedProductId === item.id ? 460 : 640);
    setSelectedProductId((prev) => (prev === item.id ? null : item.id));
  };

  const handleConfirmProduct = () => {
    const product = shelfItems.find((p) => p.id === selectedProductId);
    if (!product || stage !== 'zoom_shelf') return;
    clearTimers();
    if (soundEnabled) playTapSound(820);
    setConfirmedProduct(product);
    setWalletItems(generateWalletForPrice(product.priceJiao));
    setSelectedWalletUids([]);
    setPaidItems([]);
    setChangeItems([]);
    setStage('reset_after_shelf');

    schedule(() => {
      setStage('zoom_customer');
    }, 1050);
  };

  const handleToggleWalletItem = (uid) => {
    if (stage !== 'zoom_customer') return;
    const isSelected = selectedWalletUids.includes(uid);
    if (soundEnabled) playTapSound(isSelected ? 420 : 720);
    setSelectedWalletUids((prev) =>
      isSelected ? prev.filter((id) => id !== uid) : [...prev, uid]
    );
  };

  const handleConfirmPayment = () => {
    if (selectedWalletUids.length === 0 || stage !== 'zoom_customer') return;
    clearTimers();
    if (soundEnabled) playTapSound(840);
    const chosen = walletItems.filter((w) => selectedWalletUids.includes(w.uid));
    setPaidItems(chosen);
    setChangeItems([]);
    setStage('reset_after_pay');

    schedule(() => {
      setStage('zoom_cashier');
      if (soundEnabled) playCashDrawerSound();
    }, 1450);
  };

  const handleAddChange = (denomKey) => {
    if (stage !== 'zoom_cashier') return;
    if (soundEnabled) playTapSound(DENOM_MAP[denomKey].isCoin ? 920 : 660);
    setChangeItems((prev) => [
      ...prev,
      { uid: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, denomKey },
    ]);
  };

  const handleRemoveChange = (uid) => {
    if (stage !== 'zoom_cashier') return;
    if (soundEnabled) playTapSound(420);
    setChangeItems((prev) => prev.filter((c) => c.uid !== uid));
  };

  const handleConfirmChange = () => {
    if (stage !== 'zoom_cashier') return;
    clearTimers();
    setStage('reset_before_result');

    const paid = paidItems.reduce((s, w) => s + w.valueJiao, 0);
    const under = paid < priceJiao;
    const expected = Math.max(0, paid - priceJiao);
    const given = changeItems.reduce((s, c) => s + DENOM_MAP[c.denomKey].valueJiao, 0);
    const ok = !under && given === expected;

    schedule(() => {
      setStage('result');
      if (ok) {
        if (soundEnabled) {
          if (expected === 0) playFanfare();
          else playCorrectSound();
        }
        setShakeResult(false);
      } else {
        if (soundEnabled) playWrongSound();
        setShakeResult(true);
        schedule(() => setShakeResult(false), 500);
      }
    }, 550);
  };

  const handleRetryRound = () => {
    clearTimers();
    if (soundEnabled) playTapSound(540);
    setSelectedWalletUids([]);
    setPaidItems([]);
    setChangeItems([]);
    setShakeResult(false);
    setStage('reset_after_shelf');
    schedule(() => setStage('zoom_customer'), 450);
  };

  const handleNextCustomer = () => {
    clearTimers();
    if (soundEnabled) playTapSound(560);
    setStage('transitioning');
    setShakeResult(false);

    schedule(() => {
      setShelfItems(generateShelfItems());
      setCustomerData((prev) => pickCustomerQueue(prev.active.id));
      setSelectedProductId(null);
      setConfirmedProduct(null);
      setWalletItems([]);
      setSelectedWalletUids([]);
      setPaidItems([]);
      setChangeItems([]);
      setRoundNum((n) => n + 1);
      setStage('idle');
    }, 420);
  };

  const steppedForward = stage !== 'idle' && stage !== 'transitioning';
  const countInChange = (denomKey) => changeItems.filter((c) => c.denomKey === denomKey).length;
  const selectedProductObj = shelfItems.find((p) => p.id === selectedProductId) || null;
  const hasPaidOnCounter =
    stage === 'reset_after_pay' ||
    stage === 'zoom_cashier' ||
    stage === 'reset_before_result' ||
    stage === 'result';

  return (
    <div className="relative w-full h-full bg-white text-slate-900 overflow-hidden select-none flex flex-col">
      {/* Subtle floor horizon line */}
      <div className="absolute inset-x-0 bottom-[14%] h-px bg-slate-200 pointer-events-none" />

      {/* Minimal top bar */}
      <div className="relative z-30 flex items-center justify-between safe-px pt-2 pointer-events-none shrink-0">
        <button
          onClick={onPrevPage}
          className="pointer-events-auto px-3 py-1 lg:px-3.5 lg:py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs lg:text-sm font-bold border border-slate-200 flex items-center space-x-1 transition-colors active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
          <span>上一页</span>
        </button>

        <motion.div
          key={roundNum}
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={SPRING_SNAP}
          className="px-2.5 py-0.5 lg:px-3.5 lg:py-1 rounded-xl bg-slate-100 border border-slate-200 font-mono text-xs lg:text-sm font-black text-slate-700"
        >
          #{roundNum}
        </motion.div>
      </div>

      {/* ================= UNIFIED CINEMATIC DOLLY CAMERA STAGE ================= */}
      <motion.div
        animate={getCameraTarget()}
        transition={{ duration: 1.1, ease: EASE_CAM }}
        style={{ transformOrigin: '50% 54%', willChange: 'transform' }}
        className="absolute inset-0 flex items-end justify-between px-4 sm:px-8 lg:px-16 pb-[14%]"
      >
        {/* ---------- LEFT: SHOUYIN + CHECKOUT COUNTER ---------- */}
        <div className="relative w-[26%] max-w-[280px] flex flex-col items-center shrink-0">
          <div className="relative flex flex-col items-center -mb-[42px] lg:-mb-[72px] z-10">
            <motion.img
              src={CASHIER_IMG}
              alt="收银员"
              animate={stage === 'zoom_cashier' ? { y: [0, -4, 0], scale: 1.03 } : { y: 0, scale: 1 }}
              transition={{ duration: 0.8, ease: EASE_SOFT }}
              className="h-[38dvh] max-h-[250px] min-h-[120px] w-auto object-contain drop-shadow-xl pointer-events-none"
              draggable={false}
            />
          </div>

          <div className="relative z-20 w-full">
            <AnimatePresence>
              {hasPaidOnCounter && confirmedProduct && (
                <motion.div
                  initial={{ opacity: 0, x: 160, y: -14, scale: 0.8 }}
                  animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.85 }}
                  transition={{ duration: 0.85, ease: EASE_SOFT }}
                  className="absolute -top-9 left-1 right-1 flex items-end justify-between pointer-events-none z-30"
                >
                  <div className="flex items-center space-x-1 bg-white/95 border border-slate-200 rounded-lg px-1.5 py-0.5 shadow-md">
                    <ProductIcon id={confirmedProduct.id} className="w-5 h-5 lg:w-7 lg:h-7" />
                    <span className="text-[9px] lg:text-[10px] font-black text-rose-600 font-mono">
                      {formatPrice(confirmedProduct.priceJiao)}
                    </span>
                  </div>
                  {paidItems.length > 0 && (
                    <div className="flex -space-x-3 items-center">
                      {paidItems.slice(0, 4).map((b, i) => (
                        <img
                          key={b.uid}
                          src={b.img}
                          alt={b.label}
                          className={`${b.isCoin ? 'w-5 h-5 object-contain' : 'w-8 h-4 object-fill rounded-[2px]'} shadow border border-white/80`}
                          style={{ transform: `rotate(${(i - 1.5) * 7}deg)` }}
                          draggable={false}
                        />
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Register unit */}
            <div className="absolute -top-6 lg:-top-8 right-2 w-11 lg:w-16 h-6 lg:h-9 bg-slate-700 rounded-t-md lg:rounded-t-lg border-2 border-slate-800 shadow-md flex flex-col items-center justify-center">
              <div className="w-8 lg:w-10 h-2.5 lg:h-3 bg-emerald-950 rounded-[2px] border border-slate-600 flex items-center justify-end px-0.5">
                <span className="text-[6px] lg:text-[7px] font-mono text-emerald-400 font-bold truncate">
                  {confirmedProduct ? formatPrice(confirmedProduct.priceJiao) : '0'}
                </span>
              </div>
              <div className="hidden lg:grid grid-cols-3 gap-0.5 mt-1">
                {[0, 1, 2, 3, 4, 5].map((d) => (
                  <div key={d} className="w-2 h-1 bg-slate-400 rounded-[1px]" />
                ))}
              </div>
            </div>

            <div className="w-full h-2.5 lg:h-3.5 bg-amber-300 border-2 border-amber-500 rounded-t-lg shadow-sm" />
            <div className="w-full h-12 lg:h-24 bg-[#f3e5d0] border-x-2 border-b-2 border-amber-400/80 rounded-b-xl shadow-lg flex items-center justify-center">
              <div className="w-4/5 h-6 lg:h-10 rounded-lg border-2 border-amber-300/70 bg-[#faf2e6]" />
            </div>
            <div className="mx-auto w-[92%] h-2.5 rounded-full bg-slate-900/10 blur-[2px] mt-0.5" />
          </div>
        </div>

        {/* ---------- CENTER: RANDOMIZED PRODUCT SHELF ---------- */}
        <div className="relative w-[40%] max-w-[440px] mx-2 lg:mx-4 flex flex-col items-center shrink-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={`shelf-${roundNum}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.45, ease: EASE_SOFT }}
              className="w-full bg-[#faf6f0] border-[3px] border-amber-700/60 rounded-2xl shadow-xl p-1.5 sm:p-2 lg:p-3.5 relative"
            >
              <div className="absolute -top-2 lg:-top-3 inset-x-4 h-2 lg:h-3 bg-amber-600/80 rounded-t-lg border-t border-amber-500" />

              {[0, 1].map((rowIdx) => (
                <div key={rowIdx} className={rowIdx === 0 ? 'mb-1.5 lg:mb-3' : ''}>
                  <div className="grid grid-cols-3 gap-1 sm:gap-1.5 lg:gap-2.5 px-0.5">
                    {shelfItems.slice(rowIdx * 3, rowIdx * 3 + 3).map((item) => {
                      const isPicked = confirmedProduct?.id === item.id;
                      return (
                        <div
                          key={item.id}
                          className={`flex flex-col items-center justify-between p-1 lg:p-2 rounded-lg lg:rounded-xl border transition-all duration-500 ${
                            isPicked
                              ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-300 scale-105 opacity-100'
                              : confirmedProduct
                              ? 'bg-white/70 border-slate-200 opacity-50'
                              : 'bg-white border-slate-200/80 shadow-sm'
                          }`}
                        >
                          <div
                            className="w-7 h-7 sm:w-9 sm:h-9 lg:w-12 lg:h-12 rounded-lg lg:rounded-xl flex items-center justify-center mb-0.5"
                            style={{ backgroundColor: item.bg }}
                          >
                            <ProductIcon id={item.id} className="w-6 h-6 sm:w-7 sm:h-7 lg:w-10 lg:h-10" />
                          </div>
                          <div className="text-[9px] lg:text-xs font-bold text-slate-800 truncate max-w-full leading-tight">
                            {item.name}
                          </div>
                          <div className="mt-0.5 px-1 py-0 rounded bg-rose-50 border border-rose-200 text-[8px] lg:text-[10px] font-black font-mono text-rose-600 whitespace-nowrap">
                            {formatPrice(item.priceJiao)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-0.5 lg:mt-1 h-1.5 lg:h-2 bg-amber-600/75 rounded-full shadow-inner" />
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
          <div className="mx-auto w-[92%] h-2.5 rounded-full bg-slate-900/10 blur-[2px] mt-0.5" />
        </div>

        {/* ---------- RIGHT: ACTIVE CUSTOMER + QUEUE BEHIND ---------- */}
        <div className="relative w-[29%] max-w-[330px] h-[44dvh] max-h-[280px] min-h-[140px] flex items-end justify-start shrink-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={`queue-group-${roundNum}`}
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.5, ease: EASE_SOFT }}
              className="absolute inset-0 flex items-end justify-start"
            >
              {queue.map((qChar, idx) => {
                const baseOffset = (idx + 1) * 34 + 26;
                const shiftOffset = steppedForward ? -14 : 0;
                const scale = Math.max(0.68, 0.86 - idx * 0.08);
                const opacity = Math.max(0.42, 0.78 - idx * 0.16);
                return (
                  <motion.div
                    key={qChar.id}
                    initial={{ x: baseOffset }}
                    animate={{
                      x: baseOffset + shiftOffset,
                      y: steppedForward ? [0, -4, 0] : 0,
                    }}
                    transition={{
                      x: { duration: 0.85, delay: 0.08 * (idx + 1), ease: EASE_SOFT },
                      y: { duration: 0.55, delay: 0.08 * (idx + 1), ease: 'easeInOut' },
                    }}
                    className="absolute bottom-0 left-0 flex flex-col items-center pointer-events-none"
                    style={{
                      scale,
                      transformOrigin: 'bottom center',
                      opacity,
                      zIndex: 10 - idx,
                    }}
                  >
                    <img
                      src={qChar.img}
                      alt={qChar.label}
                      className="h-[36dvh] max-h-[230px] min-h-[112px] w-auto object-contain drop-shadow-md"
                      draggable={false}
                    />
                  </motion.div>
                );
              })}

              <motion.div
                initial={{ x: 16 }}
                animate={{
                  x: steppedForward ? -26 : 14,
                  y: stage === 'step_forward' ? [0, -8, 0, -5, 0] : 0,
                }}
                transition={{
                  x: { duration: 0.9, ease: EASE_SOFT },
                  y: { duration: 0.8, ease: 'easeInOut' },
                }}
                className="absolute bottom-0 left-0 flex flex-col items-center z-20"
              >
                <AnimatePresence>
                  {confirmedProduct && (stage === 'reset_after_shelf' || stage === 'zoom_customer') && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.6, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.7, y: -6 }}
                      transition={SPRING_SOFT}
                      className="mb-1 flex items-center space-x-1 px-2 py-0.5 rounded-lg bg-white border-2 border-emerald-400 shadow-lg"
                    >
                      <ProductIcon id={confirmedProduct.id} className="w-5 h-5" />
                      <span className="text-[10px] lg:text-xs font-black font-mono text-rose-600">
                        {formatPrice(confirmedProduct.priceJiao)}
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>
                <img
                  src={customer.img}
                  alt={customer.label}
                  className="h-[40dvh] max-h-[255px] min-h-[124px] w-auto object-contain drop-shadow-2xl pointer-events-none"
                  draggable={false}
                />
                <div className="w-16 h-2 rounded-full bg-slate-900/12 blur-[2px] -mt-1" />
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      {/* ================= STAGE: IDLE START BUTTON ================= */}
      <AnimatePresence>
        {stage === 'idle' && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.92 }}
            transition={{ duration: 0.35, ease: EASE_SOFT }}
            className="relative z-30 mt-auto safe-pb flex justify-center"
          >
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleStart}
              className="px-8 py-2 lg:px-10 lg:py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black text-base lg:text-xl shadow-xl border-2 border-amber-200 cursor-pointer flex items-center space-x-2"
            >
              <span>开始</span>
              <ArrowRight className="w-4 h-4 lg:w-5 lg:h-5" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= ABSOLUTE OVERLAYS (keep top nav accessible) ================= */}
      <AnimatePresence mode="wait">
        {/* ---------- STEP 1: ENLARGED SHELF PICKER (3x2 landscape tight) ---------- */}
        {stage === 'zoom_shelf' && (
          <motion.div
            key="overlay-shelf"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE_SOFT }}
            className="absolute inset-0 z-40 bg-white/75 backdrop-blur-[6px] flex items-center justify-center safe-px py-2"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.88, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 12 }}
              transition={{ duration: 0.5, delay: 0.1, ease: EASE_SOFT }}
              className="w-full max-w-3xl max-h-full flex flex-col justify-between bg-[#faf6f0] border-[3px] lg:border-4 border-amber-600/75 rounded-2xl lg:rounded-3xl shadow-2xl p-2.5 sm:p-3.5 lg:p-6"
            >
              <div className="grid grid-cols-3 gap-2 sm:gap-2.5 lg:gap-4">
                {shelfItems.map((item, idx) => {
                  const isSelected = selectedProductId === item.id;
                  return (
                    <motion.button
                      key={item.id}
                      initial={{ opacity: 0, y: 10, scale: 0.92 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.32, delay: 0.12 + idx * 0.04, ease: EASE_SOFT }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => handlePickProduct(item)}
                      className={`relative flex flex-row lg:flex-col items-center justify-start lg:justify-center gap-2 lg:gap-0 p-2 lg:p-4 rounded-xl lg:rounded-2xl border-2 lg:border-3 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-50 border-emerald-500 shadow-lg ring-2 lg:ring-4 ring-emerald-200'
                          : 'bg-white border-slate-200 hover:border-amber-400'
                      }`}
                    >
                      <AnimatePresence>
                        {isSelected && (
                          <motion.div
                            initial={{ scale: 0, rotate: -30 }}
                            animate={{ scale: 1, rotate: 0 }}
                            exit={{ scale: 0 }}
                            transition={SPRING_SNAP}
                            className="absolute top-1.5 right-1.5 w-5 h-5 lg:w-6 lg:h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow"
                          >
                            <Check className="w-3 h-3 lg:w-4 lg:h-4 stroke-[3]" />
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <span className="hidden lg:inline self-start text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                        {item.category}
                      </span>

                      <div
                        className="w-11 h-11 sm:w-12 sm:h-12 lg:w-20 lg:h-20 rounded-xl flex items-center justify-center lg:my-1.5 shrink-0 shadow-inner"
                        style={{ backgroundColor: item.bg }}
                      >
                        <ProductIcon id={item.id} className="w-9 h-9 sm:w-10 sm:h-10 lg:w-16 lg:h-16" />
                      </div>

                      <div className="flex flex-col items-start lg:items-center min-w-0">
                        <span className="lg:hidden text-[9px] font-bold text-slate-400 leading-none mb-0.5">
                          {item.category}
                        </span>
                        <div className="text-xs sm:text-sm lg:text-base font-black text-slate-800 truncate">
                          {item.name}
                        </div>
                        <div className="mt-0.5 px-1.5 py-0.5 rounded bg-rose-50 border border-rose-200 text-[11px] sm:text-xs lg:text-base font-black font-mono text-rose-600 whitespace-nowrap">
                          {formatPrice(item.priceJiao)}
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              <div className="mt-2.5 pt-2 lg:mt-4 lg:pt-3 border-t-2 border-amber-600/25 flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center space-x-2 min-h-8">
                  <AnimatePresence mode="wait">
                    {selectedProductObj && (
                      <motion.div
                        key={selectedProductObj.id}
                        initial={{ opacity: 0, x: -8, scale: 0.92 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 8, scale: 0.92 }}
                        transition={{ duration: 0.22 }}
                        className="flex items-center space-x-1.5"
                      >
                        <ProductIcon id={selectedProductObj.id} className="w-7 h-7 lg:w-9 lg:h-9" />
                        <span className="font-black text-xs sm:text-sm lg:text-base text-slate-800">
                          {selectedProductObj.name}
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-rose-100 text-rose-700 font-mono font-black text-xs lg:text-sm">
                          {formatPrice(selectedProductObj.priceJiao)}
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <motion.button
                  whileTap={selectedProductId ? { scale: 0.95 } : undefined}
                  onClick={handleConfirmProduct}
                  disabled={!selectedProductId}
                  className={`px-5 py-1.5 lg:px-7 lg:py-2.5 rounded-xl lg:rounded-2xl font-black text-sm lg:text-base shadow-lg flex items-center space-x-1 transition-colors cursor-pointer ${
                    selectedProductId
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-white'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Check className="w-4 h-4 lg:w-5 lg:h-5" />
                  <span>确定</span>
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* ---------- STEP 2: OPEN WALLET POUCH (CUSTOMER PAYS) ---------- */}
        {stage === 'zoom_customer' && confirmedProduct && (
          <motion.div
            key="overlay-wallet"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: EASE_SOFT }}
            className="absolute inset-0 z-40 bg-white/75 backdrop-blur-[6px] flex flex-row items-center justify-center gap-3 lg:gap-8 safe-px py-2"
          >
            <motion.div
              initial={{ opacity: 0, x: 48, y: 18, scale: 0.88 }}
              animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: -40, y: 10, scale: 0.88 }}
              transition={{ duration: 0.55, delay: 0.12, ease: EASE_SOFT }}
              className="flex-1 max-w-2xl h-full flex flex-col justify-between min-h-0"
            >
              {/* Slim top bar: item price + selected total + confirm */}
              <div className="flex items-center justify-between gap-2 bg-white border-2 border-slate-200 rounded-xl lg:rounded-2xl px-2.5 py-1 lg:px-4 lg:py-2 shadow-sm shrink-0">
                <div className="flex items-center space-x-1.5">
                  <ProductIcon id={confirmedProduct.id} className="w-6 h-6 lg:w-8 lg:h-8" />
                  <span className="font-black text-xs lg:text-sm text-slate-800">
                    {confirmedProduct.name}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-600 font-mono font-black text-xs lg:text-base">
                    {formatPrice(confirmedProduct.priceJiao)}
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="text-[10px] lg:text-xs font-bold text-slate-500">已选</span>
                  <span className="font-mono font-black text-sm lg:text-lg text-emerald-600">
                    {formatPrice(selectedPayTotalJiao)}
                  </span>
                  <motion.button
                    whileTap={selectedWalletUids.length > 0 ? { scale: 0.95 } : undefined}
                    onClick={handleConfirmPayment}
                    disabled={selectedWalletUids.length === 0}
                    className={`px-4 py-1 lg:px-6 lg:py-1.5 rounded-xl font-black text-xs lg:text-base shadow flex items-center space-x-1 transition-colors cursor-pointer ${
                      selectedWalletUids.length > 0
                        ? 'bg-emerald-500 hover:bg-emerald-400 text-white'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                    <span>确定</span>
                  </motion.button>
                </div>
              </div>

              {/* Open flat-lay wallet pouch fills remaining height cleanly */}
              <div className="relative flex-1 min-h-0 mt-3 mb-0.5 rounded-[1.8rem] lg:rounded-[2.2rem] bg-gradient-to-br from-[#8b5a2b] via-[#754820] to-[#5c3615] p-2 lg:p-3.5 shadow-2xl border-[3px] lg:border-4 border-[#a46e3b]">
                {/* Leather flap clasp */}
                <div className="absolute -top-3 lg:-top-4 left-1/2 -translate-x-1/2 w-24 lg:w-32 h-5 lg:h-7 rounded-t-2xl bg-[#8b5a2b] border-t-[3px] border-x-[3px] border-[#a46e3b] flex items-center justify-center shadow">
                  <div className="w-3.5 h-3.5 lg:w-5 lg:h-5 rounded-full bg-gradient-to-b from-amber-200 to-amber-500 border-2 border-amber-700" />
                </div>

                <div className="relative w-full h-full rounded-[1.3rem] lg:rounded-[1.6rem] bg-gradient-to-br from-[#f5ecd9] via-[#efe1c6] to-[#e4cfa9] border-2 border-dashed border-[#a67c52]/75 shadow-inner overflow-hidden">
                  <div className="absolute inset-y-3 left-1/2 w-px bg-[#b89166]/35 pointer-events-none" />

                  {walletItems.map((item, idx) => {
                    const isSelected = selectedWalletUids.includes(item.uid);
                    return (
                      <motion.button
                        key={item.uid}
                        onClick={() => handleToggleWalletItem(item.uid)}
                        initial={{ opacity: 0, scale: 0.55, x: '-50%', y: '-50%', rotate: item.rot * 1.4 }}
                        animate={{
                          opacity: 1,
                          scale: isSelected ? 1.12 : 1,
                          x: '-50%',
                          y: isSelected ? '-56%' : '-50%',
                          rotate: isSelected ? 0 : item.rot,
                        }}
                        whileTap={{ scale: 0.95 }}
                        transition={{
                          opacity: { duration: 0.3, delay: 0.14 + idx * 0.035 },
                          scale: SPRING_SNAP,
                          y: SPRING_SNAP,
                          rotate: SPRING_SOFT,
                        }}
                        className={`absolute cursor-pointer focus:outline-none ${
                          isSelected
                            ? 'drop-shadow-[0_10px_14px_rgba(16,185,129,0.52)]'
                            : 'hover:z-30 drop-shadow-md'
                        }`}
                        style={{
                          left: `${item.x}%`,
                          top: `${item.y}%`,
                          zIndex: isSelected ? 40 : item.z,
                        }}
                      >
                        <div
                          className={`relative p-0.5 lg:p-1 rounded-lg lg:rounded-xl transition-all duration-200 ${
                            isSelected ? 'ring-[3px] lg:ring-4 ring-emerald-500 bg-emerald-50/90' : ''
                          }`}
                        >
                          <img
                            src={item.img}
                            alt={item.label}
                            className={`${
                              item.isCoin
                                ? 'w-10 h-10 sm:w-12 sm:h-12 lg:w-16 lg:h-16 object-contain rounded-full'
                                : 'w-20 h-10 sm:w-24 sm:h-12 lg:w-36 lg:h-[72px] object-fill rounded-[4px] lg:rounded-md'
                            } pointer-events-none`}
                            draggable={false}
                          />
                          <AnimatePresence>
                            {isSelected && (
                              <motion.div
                                initial={{ scale: 0, rotate: -40 }}
                                animate={{ scale: 1, rotate: 0 }}
                                exit={{ scale: 0 }}
                                transition={SPRING_SNAP}
                                className="absolute -top-1.5 -right-1.5 w-4 h-4 lg:w-6 lg:h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow border border-white"
                              >
                                <Check className="w-2.5 h-2.5 lg:w-3.5 lg:h-3.5 stroke-[3]" />
                              </motion.div>
                            )}
                          </AnimatePresence>
                          <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-1 rounded bg-slate-900/85 text-white text-[8px] lg:text-[10px] font-mono font-bold whitespace-nowrap">
                            {item.label}
                          </span>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </motion.div>

            {/* Right customer portrait visible on landscape */}
            <motion.div
              initial={{ opacity: 0, x: 30, scale: 0.92 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.94 }}
              transition={{ duration: 0.5, delay: 0.14, ease: EASE_SOFT }}
              className="hidden sm:flex flex-col items-center shrink-0"
            >
              <img
                src={customer.img}
                alt={customer.label}
                className="h-[58dvh] max-h-[280px] w-auto object-contain drop-shadow-2xl pointer-events-none"
                draggable={false}
              />
            </motion.div>
          </motion.div>
        )}

        {/* ---------- STEP 3: OPEN CASH REGISTER DRAWER (CASHIER CHANGE) ---------- */}
        {stage === 'zoom_cashier' && confirmedProduct && (
          <motion.div
            key="overlay-cashier"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: EASE_SOFT }}
            className="absolute inset-0 z-40 bg-white/75 backdrop-blur-[6px] flex flex-row items-center justify-center gap-3 lg:gap-8 safe-px py-2"
          >
            {/* Left Cashier portrait */}
            <motion.div
              initial={{ opacity: 0, x: -30, scale: 0.92 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -24, scale: 0.94 }}
              transition={{ duration: 0.5, delay: 0.14, ease: EASE_SOFT }}
              className="hidden sm:flex flex-col items-center shrink-0"
            >
              <img
                src={CASHIER_IMG}
                alt="收银员"
                className="h-[58dvh] max-h-[280px] w-auto object-contain drop-shadow-2xl pointer-events-none"
                draggable={false}
              />
            </motion.div>

            {/* Open Register Interface */}
            <motion.div
              initial={{ opacity: 0, x: -40, y: 14, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.9 }}
              transition={{ duration: 0.52, delay: 0.12, ease: EASE_SOFT }}
              className="flex-1 max-w-3xl h-full flex flex-col justify-between min-h-0"
            >
              {/* Top facts strip (no change answer spoiler!) */}
              <div className="flex items-center justify-between gap-2 px-2.5 py-1 lg:px-4 lg:py-2 rounded-xl lg:rounded-2xl bg-white border-2 border-slate-200 shadow-sm shrink-0">
                <div className="flex items-center space-x-1.5">
                  <ProductIcon id={confirmedProduct.id} className="w-6 h-6 lg:w-8 lg:h-8" />
                  <span className="font-black text-xs lg:text-sm text-slate-800">
                    {confirmedProduct.name}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-600 font-mono font-black text-xs lg:text-base">
                    {formatPrice(confirmedProduct.priceJiao)}
                  </span>
                </div>

                <div className="flex items-center space-x-1.5">
                  <span className="text-[10px] lg:text-xs font-bold text-slate-500">实付</span>
                  <span className="px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-700 font-mono font-black text-xs lg:text-base">
                    {formatPrice(paidTotalJiao)}
                  </span>
                  <div className="hidden sm:flex -space-x-2">
                    {paidItems.slice(0, 4).map((p) => (
                      <img
                        key={p.uid}
                        src={p.img}
                        alt={p.label}
                        className={`${p.isCoin ? 'w-5 h-5 object-contain rounded-full' : 'w-8 h-4 object-fill rounded-[2px]'} border border-white shadow`}
                        draggable={false}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Sliding Metallic Cash Drawer */}
              <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -14, opacity: 0 }}
                transition={{ duration: 0.48, delay: 0.2, ease: EASE_SOFT }}
                className="flex-1 min-h-0 my-1.5 lg:my-3 rounded-2xl lg:rounded-3xl bg-slate-800 border-[3px] lg:border-4 border-slate-900 p-2 lg:p-4 shadow-2xl flex flex-col justify-center"
              >
                <div className="mx-auto w-16 lg:w-24 h-1.5 rounded-full bg-slate-600 mb-1.5 lg:mb-3 shrink-0" />

                <div className="space-y-1.5 lg:space-y-2.5">
                  {REGISTER_DRAWER_ROWS.map((rowKeys, rIdx) => (
                    <div key={rIdx} className="grid grid-cols-5 gap-1.5 lg:gap-2.5">
                      {rowKeys.map((denomKey) => {
                        const denom = DENOM_MAP[denomKey];
                        const usedCount = countInChange(denomKey);
                        return (
                          <motion.button
                            key={denomKey}
                            whileTap={{ scale: 0.93 }}
                            onClick={() => handleAddChange(denomKey)}
                            className={`relative flex flex-col items-center justify-center p-1 lg:p-2 rounded-lg lg:rounded-xl border-2 transition-colors cursor-pointer ${
                              usedCount > 0
                                ? 'bg-slate-700 border-amber-400 shadow-lg'
                                : 'bg-slate-900/90 border-slate-700 hover:border-amber-300'
                            }`}
                          >
                            <AnimatePresence>
                              {usedCount > 0 && (
                                <motion.span
                                  key={usedCount}
                                  initial={{ scale: 0.5 }}
                                  animate={{ scale: 1 }}
                                  exit={{ scale: 0 }}
                                  transition={SPRING_SNAP}
                                  className="absolute -top-1.5 -right-1.5 w-4 h-4 lg:w-5 lg:h-5 rounded-full bg-amber-400 text-slate-950 font-mono font-black text-[9px] lg:text-xs flex items-center justify-center shadow border border-white"
                                >
                                  {usedCount}
                                </motion.span>
                              )}
                            </AnimatePresence>
                            <img
                              src={denom.img}
                              alt={denom.label}
                              className={`${
                                denom.isCoin
                                  ? 'w-7 h-7 sm:w-8 sm:h-8 lg:w-12 lg:h-12 object-contain rounded-full'
                                  : 'w-full h-7 sm:h-8 lg:h-12 object-fill rounded-[3px]'
                              } drop-shadow pointer-events-none`}
                              draggable={false}
                            />
                            <span className="mt-0.5 text-[9px] lg:text-[11px] font-mono font-black text-slate-200 leading-none">
                              {denom.label}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Compact Bottom Change Tray & Confirm */}
              <div className="bg-white border-2 border-slate-200 rounded-xl lg:rounded-2xl px-2.5 py-1 lg:px-4 lg:py-2 shadow-lg flex items-center justify-between gap-2 shrink-0">
                <div className="flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto">
                  <span className="text-[10px] lg:text-xs font-bold text-slate-500 shrink-0">找零</span>
                  <span className="font-mono font-black text-sm lg:text-lg text-sky-600 shrink-0">
                    {formatPrice(changeTotalJiao)}
                  </span>
                  <div className="flex items-center gap-1 pl-1">
                    <AnimatePresence>
                      {changeItems.map((c) => {
                        const denom = DENOM_MAP[c.denomKey];
                        return (
                          <motion.button
                            layout
                            key={c.uid}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            transition={SPRING_SNAP}
                            onClick={() => handleRemoveChange(c.uid)}
                            className="relative shrink-0 cursor-pointer active:scale-90"
                            title={denom.label}
                          >
                            <img
                              src={denom.img}
                              alt={denom.label}
                              className={`${denom.isCoin ? 'w-6 h-6 lg:w-8 lg:h-8 object-contain rounded-full' : 'w-9 h-5 lg:w-12 lg:h-7 object-fill rounded-[2px]'} border border-slate-300 shadow-sm`}
                              draggable={false}
                            />
                          </motion.button>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                </div>

                <div className="flex items-center space-x-1.5 shrink-0">
                  {changeItems.length > 0 && (
                    <button
                      onClick={() => setChangeItems([])}
                      className="p-1.5 lg:p-2 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-500 border border-slate-200 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                    </button>
                  )}

                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={handleConfirmChange}
                    className="px-4 py-1.5 lg:px-7 lg:py-2 rounded-xl lg:rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-black text-xs lg:text-base shadow flex items-center space-x-1 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5 lg:w-5 lg:h-5" />
                    <span>确定</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* ---------- FINAL TRANSACTION VERDICT (landscape compact 4-col grid) ---------- */}
        {stage === 'result' && confirmedProduct && (
          <motion.div
            key="overlay-result"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE_SOFT }}
            className="absolute inset-0 z-40 bg-white/60 backdrop-blur-[3px] flex items-center justify-center safe-px py-3"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.84, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 12 }}
              transition={SPRING_SOFT}
              className={`w-full max-w-xl rounded-2xl lg:rounded-3xl border-[3px] lg:border-4 p-4 lg:p-6 shadow-2xl bg-white text-center ${
                isSuccess ? 'border-emerald-400' : 'border-rose-400'
              } ${shakeResult ? 'animate-shake' : ''}`}
            >
              <div className="flex items-center justify-center gap-3 mb-3 lg:mb-4">
                <motion.div
                  initial={{ scale: 0, rotate: -25 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.1, ...SPRING_SNAP }}
                  className={`w-10 h-10 lg:w-14 lg:h-14 rounded-full flex items-center justify-center shadow-md shrink-0 ${
                    isSuccess ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                  }`}
                >
                  {isSuccess ? (
                    <Check className="w-6 h-6 lg:w-8 lg:h-8 stroke-[3]" />
                  ) : (
                    <X className="w-6 h-6 lg:w-8 lg:h-8 stroke-[3]" />
                  )}
                </motion.div>

                <div
                  className={`text-xl lg:text-3xl font-black ${
                    isSuccess ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {isSuccess ? '交易正确' : isUnderpaid ? '付钱不足' : '找零有误'}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center mb-4">
                <div className="p-2 lg:p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] lg:text-xs font-bold text-slate-400">应付</div>
                  <div className="font-mono font-black text-xs sm:text-sm lg:text-base text-slate-800 whitespace-nowrap">
                    {formatPrice(priceJiao)}
                  </div>
                </div>

                <div className="p-2 lg:p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] lg:text-xs font-bold text-slate-400">实付</div>
                  <div
                    className={`font-mono font-black text-xs sm:text-sm lg:text-base whitespace-nowrap ${
                      isUnderpaid ? 'text-rose-600' : 'text-emerald-600'
                    }`}
                  >
                    {formatPrice(paidTotalJiao)}
                  </div>
                </div>

                <div className="p-2 lg:p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] lg:text-xs font-bold text-slate-400">应找</div>
                  <div className="font-mono font-black text-xs sm:text-sm lg:text-base text-slate-800 whitespace-nowrap">
                    {formatPrice(expectedChangeJiao)}
                  </div>
                </div>

                <div className="p-2 lg:p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] lg:text-xs font-bold text-slate-400">实找</div>
                  <div
                    className={`font-mono font-black text-xs sm:text-sm lg:text-base whitespace-nowrap ${
                      !isUnderpaid && isChangeExact ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {formatPrice(changeTotalJiao)}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center gap-3">
                {!isSuccess && (
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={handleRetryRound}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-sm lg:text-base border border-slate-300 flex items-center space-x-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>重试</span>
                  </motion.button>
                )}

                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={handleNextCustomer}
                  className="px-6 py-2 rounded-xl lg:rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black text-sm lg:text-base shadow-lg flex items-center space-x-1.5 cursor-pointer"
                >
                  <span>下一位</span>
                  <ArrowRight className="w-4 h-4 lg:w-5 lg:h-5" />
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
