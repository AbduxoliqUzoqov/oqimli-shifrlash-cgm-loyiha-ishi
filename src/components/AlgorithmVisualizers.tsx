import {
  ArrowCounterClockwise,
  Broadcast,
  CaretLeft,
  CaretRight,
  GitBranch,
  GridFour,
  Key,
  Lightning,
  MathOperations,
  Pause,
  PauseCircle,
  Play,
  PlayCircle,
  ShieldCheck,
  Shuffle,
  Swap,
  Warning,
} from '@phosphor-icons/react';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { formatPrintableChar, textToBytes, toHexByte } from '../crypto/ciphers';
import type { CipherParams, CipherRunResult } from '../crypto/types';

// ============================================================================
// 1. UMUMIY IJRO BOSHQARUV PANELI (PLAYBACK BAR)
// ============================================================================

interface PlaybackBarProps {
  currentStep: number;
  totalSteps: number;
  isPlaying: boolean;
  speed: number;
  stepLabel: string;
  iterationInfo?: string;
  onTogglePlay: () => void;
  onStepPrev: () => void;
  onStepNext: () => void;
  onReset: () => void;
  onSeek: (step: number) => void;
  onSpeedChange: (speed: number) => void;
}

function PlaybackBar({
  currentStep,
  totalSteps,
  isPlaying,
  speed,
  stepLabel,
  iterationInfo,
  onTogglePlay,
  onStepPrev,
  onStepNext,
  onReset,
  onSeek,
  onSpeedChange,
}: PlaybackBarProps) {
  const maxIdx = Math.max(0, totalSteps - 1);

  return (
    <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:p-3.5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onReset}
          title="Boshiga qaytarish"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-100 active:scale-95"
        >
          <ArrowCounterClockwise size={18} weight="bold" />
        </button>
        <button
          type="button"
          onClick={onStepPrev}
          disabled={currentStep <= 0}
          title="Oldingi qadam"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-100 active:scale-95 disabled:opacity-40"
        >
          <CaretLeft size={18} weight="bold" />
        </button>
        <button
          type="button"
          onClick={onTogglePlay}
          disabled={totalSteps <= 1}
          className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 text-sm font-bold text-white shadow-xs transition hover:bg-sky-700 active:scale-95 disabled:opacity-40 sm:flex-none"
        >
          {isPlaying ? (
            <>
              <Pause size={17} weight="fill" />
              <span>To‘xtatish</span>
            </>
          ) : (
            <>
              <Play size={17} weight="fill" />
              <span>Ijro etish</span>
            </>
          )}
        </button>
        <button
          type="button"
          onClick={onStepNext}
          disabled={currentStep >= maxIdx}
          title="Keyingi qadam"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-100 active:scale-95 disabled:opacity-40"
        >
          <CaretRight size={18} weight="bold" />
        </button>
      </div>

      <div className="flex w-full flex-1 items-center gap-2.5 px-0.5 sm:gap-3 sm:px-4">
        <span className="whitespace-nowrap font-mono text-xs font-bold text-sky-700 sm:text-sm">
          {stepLabel}
        </span>
        <input
          aria-label="Qadam tanlash slayderi"
          type="range"
          min={0}
          max={maxIdx}
          value={Math.min(currentStep, maxIdx)}
          onChange={(e) => onSeek(Number(e.target.value))}
          disabled={totalSteps <= 1}
          className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-sky-600"
        />
        <span className="whitespace-nowrap font-mono text-xs font-medium text-slate-600 sm:text-sm">
          {totalSteps > 0 ? `${currentStep + 1}/${totalSteps}` : '0/0'}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-1.5 sm:justify-start">
        <span className="text-xs font-semibold text-slate-500">Tezlik:</span>
        <div className="flex items-center gap-1.5">
        {[0.5, 1, 2, 4].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onSpeedChange(s)}
            className={`rounded-lg px-2.5 py-1.5 font-mono text-xs font-bold transition ${
              speed === s
                ? 'bg-sky-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {s}x
          </button>
        ))}
        </div>
      </div>
      </div>

      {iterationInfo && (
        <div className="rounded-lg border border-sky-200 bg-sky-50/70 px-3 py-2 font-mono text-xs font-semibold text-sky-900">
          Iteratsiyalar soni hisobi: {iterationInfo}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 2. VERNAM (ONE-TIME PAD) VIZUALIZATORI
// ============================================================================

export function VernamVisualizer({
  result,
  params,
  selectedByteIndex,
  onSelectByte,
}: {
  result: CipherRunResult;
  params: CipherParams;
  selectedByteIndex: number;
  onSelectByte: (index: number) => void;
}) {
  const keyBytes = textToBytes(params.key);
  const effectiveKeyBytes = keyBytes.length > 0 ? keyBytes : [0x5a];
  const isTrueOtp =
    effectiveKeyBytes.length >= result.inputBytes.length && !params.vernamRepeatKey;
  const currentTrace = result.byteTraces[selectedByteIndex];

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600">
            <Key size={21} weight="duotone" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              2-qism: Vernam (One-Time Pad) — Kalit va Matn Moslashtirgich
            </h3>
            <p className="text-sm text-slate-600">
              Har bir kirish bayti kalitning mos indeksidagi bayt bilan bevosita XOR qilinadi
            </p>
          </div>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold ${
            isTrueOtp
              ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border border-amber-200 bg-amber-50 text-amber-800'
          }`}
        >
          {isTrueOtp ? (
            <>
              <ShieldCheck size={16} weight="fill" className="text-emerald-600" />
              <span>Haqiqiy OTP sharti bajarilgan (Kalit ≥ Matn)</span>
            </>
          ) : (
            <>
              <Warning size={16} weight="fill" className="text-amber-600" />
              <span>
                Kalit uzunligi ({effectiveKeyBytes.length} bayt) &lt; Matn ({result.inputBytes.length} bayt)
              </span>
            </>
          )}
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="flex min-w-max gap-2.5">
          {result.byteTraces.map((bt, idx) => {
            const keyIdx = params.vernamRepeatKey ? idx % effectiveKeyBytes.length : idx;
            const isRepeated = idx >= effectiveKeyBytes.length && params.vernamRepeatKey;
            const isMissing = idx >= effectiveKeyBytes.length && !params.vernamRepeatKey;
            const isActive = idx === selectedByteIndex;

            return (
              <motion.button
                key={idx}
                type="button"
                onClick={() => onSelectByte(idx)}
                whileHover={{ y: -2 }}
                className={`flex w-22 flex-col items-center rounded-xl border p-2.5 text-center transition ${
                  isActive
                    ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-500/25'
                    : 'border-slate-200 bg-slate-50 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <span className="font-mono text-xs text-slate-500">#{idx}</span>
                <span className="mt-1 rounded-md bg-emerald-100 px-2 py-0.5 font-mono text-sm font-bold text-emerald-800">
                  {bt.charDisplay}
                </span>
                <span className="my-1 font-mono text-xs text-slate-400">⊕</span>
                <span
                  className={`rounded-md px-2 py-0.5 font-mono text-xs font-bold ${
                    isMissing
                      ? 'bg-rose-100 text-rose-800'
                      : isRepeated
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-sky-100 text-sky-800'
                  }`}
                >
                  {isMissing ? '0x00' : `K[${keyIdx}]`}
                </span>
                <span className="mt-0.5 font-mono text-xs font-medium text-sky-700">
                  0x{bt.keyHex}
                </span>
                <span className="my-1 font-mono text-xs text-slate-400">=</span>
                <span className="rounded-md bg-amber-100 px-2 py-0.5 font-mono text-sm font-bold text-amber-900">
                  0x{bt.outputHex}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="rounded-lg border border-sky-200 bg-sky-50/70 px-3.5 py-2.5 font-mono text-xs font-semibold text-sky-900">
        Iteratsiyalar soni hisobi: {result.inputBytes.length} ta bayt × 1 ta XOR = Jami {result.inputBytes.length} ta qadam (har bir bayt to‘g‘ridan-to‘g‘ri kalit bayti bilan XOR qilinadi)
      </div>

      {currentTrace && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
          <span className="font-bold text-sky-800">Qadam izohi: </span>
          {currentTrace.index < effectiveKeyBytes.length ? (
            <span>
              Kalitning <span className="font-mono font-bold text-sky-800">{currentTrace.index}</span>-bayti (
              <span className="font-mono font-bold text-sky-800">0x{currentTrace.keyHex}</span>) ochiq matnning{' '}
              <span className="font-mono font-bold text-emerald-700">{currentTrace.charDisplay}</span> belgisi bilan juftlandi.
            </span>
          ) : params.vernamRepeatKey ? (
            <span className="text-amber-800">
              Kalit tugagani sababli <span className="font-mono font-bold">({currentTrace.index} mod {effectiveKeyBytes.length}) = {currentTrace.index % effectiveKeyBytes.length}</span>-bayt qayta ishlatildi.
            </span>
          ) : (
            <span className="text-rose-700">
              Kalit tugadi! Yetishmagan bayt o‘rniga <span className="font-mono font-bold">0x00</span> qo‘yildi.
            </span>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 3. LFSR VIZUALIZATORI
// ============================================================================

export function LfsrVisualizer({
  result,
  params,
  selectedByteIndex,
  onSelectByte,
}: {
  result: CipherRunResult;
  params: CipherParams;
  selectedByteIndex: number;
  onSelectByte: (index: number) => void;
}) {
  const steps = result.lfsrSteps ?? [];
  const [cycleIdx, setCycleIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const lastSelfByteRef = useRef(selectedByteIndex);
  const stepsRef = useRef(steps);
  stepsRef.current = steps;
  const cycleIdxRef = useRef(cycleIdx);
  cycleIdxRef.current = cycleIdx;

  // Reset when result changes
  useEffect(() => {
    setCycleIdx(0);
    setIsPlaying(false);
  }, [result]);

  // Sync only when user clicks a different byte in 1-qism
  useEffect(() => {
    if (lastSelfByteRef.current === selectedByteIndex) return;
    lastSelfByteRef.current = selectedByteIndex;
    const targetCycle = selectedByteIndex * 8;
    if (
      targetCycle < stepsRef.current.length &&
      Math.floor(cycleIdxRef.current / 8) !== selectedByteIndex
    ) {
      setCycleIdx(targetCycle);
    }
  }, [selectedByteIndex]);

  useEffect(() => {
    if (!isPlaying || steps.length <= 1) return;
    const interval = setInterval(() => {
      setCycleIdx((prev) => {
        if (prev >= stepsRef.current.length - 1) return prev;
        return prev + 1;
      });
    }, Math.max(180, 900 / speed));
    return () => clearInterval(interval);
  }, [isPlaying, speed, steps.length]);

  useEffect(() => {
    if (!isPlaying) return;
    if (cycleIdx >= stepsRef.current.length - 1) setIsPlaying(false);
    const nextByte = stepsRef.current[cycleIdx]?.byteIndex;
    if (nextByte !== undefined && nextByte !== lastSelfByteRef.current) {
      lastSelfByteRef.current = nextByte;
      onSelectByte(nextByte);
    }
  }, [cycleIdx, isPlaying, onSelectByte]);

  const step = steps[cycleIdx];
  if (!step) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
        LFSR taktlarini ko‘rish uchun matn kiriting.
      </div>
    );
  }

  const width = step.registerBefore.length;
  const byteStartCycle = step.byteIndex * 8;
  const assembledBits = steps.slice(byteStartCycle, byteStartCycle + 8).map((s, idx) => ({
    bit: s.outputBit,
    done: byteStartCycle + idx <= cycleIdx,
    active: byteStartCycle + idx === cycleIdx,
  }));

  const handleSeek = (next: number) => {
    setCycleIdx(next);
    const bIdx = steps[next]?.byteIndex;
    if (bIdx !== undefined && bIdx !== lastSelfByteRef.current) {
      lastSelfByteRef.current = bIdx;
      onSelectByte(bIdx);
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-sky-600">
            <GitBranch size={21} weight="duotone" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              2-qism: LFSR Apparat Siljitish Registri ({width}-bit)
            </h3>
            <p className="text-sm text-slate-600">
              Qaytarish nuqtalari (Taps): [{step.tapsUsed.join(', ')}] · Maksimal davr: {(2 ** params.lfsrWidth - 1).toLocaleString()} takt
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono text-xs font-bold text-slate-700 sm:text-sm">
          Takt #{step.cycle + 1} · Bayt #{step.byteIndex} ({step.bitIndexInByte + 1}/8 bit)
        </div>
      </div>

      <PlaybackBar
        currentStep={cycleIdx}
        totalSteps={steps.length}
        isPlaying={isPlaying}
        speed={speed}
        stepLabel={`Takt ${step.cycle + 1}`}
        iterationInfo={`${result.inputBytes.length} ta bayt × 8 bit = ${steps.length} ta takt (har bir bayt uchun 8 marta siljitiladi)`}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onStepPrev={() => handleSeek(Math.max(0, cycleIdx - 1))}
        onStepNext={() => handleSeek(Math.min(steps.length - 1, cycleIdx + 1))}
        onReset={() => {
          setIsPlaying(false);
          handleSeek(0);
        }}
        onSeek={handleSeek}
        onSpeedChange={setSpeed}
      />

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3">
          <div className="flex items-center gap-2 text-sm">
            <Lightning size={18} weight="fill" className="text-rose-600" />
            <span className="font-bold text-rose-900">Teskari aloqa (Feedback XOR):</span>
            <span className="font-mono font-semibold text-rose-800">
              {step.tapsUsed.map((t, i) => `b${t}(${step.tapValues[i]})`).join(' ⊕ ')} ={' '}
              <span className="rounded-md bg-rose-600 px-2 py-0.5 font-bold text-white">
                {step.feedbackBit}
              </span>
            </span>
          </div>
          <div className="font-mono text-sm font-semibold text-sky-900">
            Chiqish biti = eng o‘ng katak b{width} →{' '}
            <span className="rounded-md bg-sky-600 px-2 py-0.5 font-bold text-white">
              {step.outputBit}
            </span>
          </div>
        </div>

        <div className="space-y-4 overflow-x-auto pb-2">
          <div>
            <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>1. Siljishdan oldingi holat (Taps ajratib ko‘rsatilgan)</span>
              <span className="font-mono">Chapdan yangi bit kiradi ← O‘ngdan chiqadi →</span>
            </div>
            <div className="flex min-w-max items-center gap-1.5">
              <div className="mr-1 flex flex-col items-center rounded-xl border border-dashed border-rose-400 bg-rose-50 px-3 py-2">
                <span className="text-[11px] font-bold text-rose-700">Yangi</span>
                <span className="font-mono text-base font-bold text-rose-900">{step.feedbackBit}</span>
              </div>
              <span className="font-mono text-slate-400">→</span>

              {step.registerBefore.map((bit, idx) => {
                const pos = idx + 1;
                const isTap = step.tapsUsed.includes(pos);
                const isOut = idx === width - 1;
                return (
                  <div
                    key={idx}
                    className={`relative flex w-12 flex-col items-center rounded-xl border py-2.5 transition ${
                      isTap
                        ? 'border-rose-400 bg-rose-50'
                        : isOut
                          ? 'border-sky-400 bg-sky-50'
                          : 'border-slate-300 bg-white'
                    }`}
                  >
                    <span className="font-mono text-xs font-medium text-slate-500">b{pos}</span>
                    <span className="font-mono text-lg font-bold text-slate-900">{bit}</span>
                    {isTap && (
                      <span className="mt-0.5 rounded bg-rose-600 px-1.5 font-mono text-[10px] font-bold text-white">
                        TAP
                      </span>
                    )}
                    {isOut && !isTap && (
                      <span className="mt-0.5 rounded bg-sky-600 px-1.5 font-mono text-[10px] font-bold text-white">
                        OUT
                      </span>
                    )}
                  </div>
                );
              })}

              <span className="font-mono text-slate-400">→</span>
              <div className="ml-1 flex flex-col items-center rounded-xl border border-sky-400 bg-sky-50 px-3 py-2">
                <span className="text-[11px] font-bold text-sky-700">Chiqish</span>
                <span className="font-mono text-base font-bold text-sky-900">{step.outputBit}</span>
              </div>
            </div>
          </div>

          <div>
            <div className="mb-2 text-xs font-semibold text-slate-600">
              2. Siljishdan keyingi holat (Barcha bitlar 1 katak o‘ngga surildi)
            </div>
            <motion.div
              key={step.cycle}
              initial={{ x: -12, opacity: 0.6 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="flex min-w-max items-center gap-1.5"
            >
              <div className="mr-1 w-[64px]" />
              <span className="w-3" />
              {step.registerAfter.map((bit, idx) => (
                <div
                  key={idx}
                  className={`flex w-12 flex-col items-center rounded-xl border py-2.5 ${
                    idx === 0 ? 'border-rose-400 bg-rose-100/70' : 'border-slate-200 bg-white'
                  }`}
                >
                  <span className="font-mono text-xs text-slate-500">b{idx + 1}</span>
                  <span className="font-mono text-lg font-bold text-slate-900">{bit}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
          <div>
            <div className="text-sm font-bold text-slate-900">
              Bayt #{step.byteIndex} uchun kalit oqimini yig‘ish (8 takt = 1 bayt):
            </div>
            <div className="text-xs text-slate-600">
              {step.bitIndexInByte + 1}-bit qo‘shildi. To‘liq 8 bit yig‘ilgach XOR ga yuboriladi.
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {assembledBits.map((item, idx) => (
              <div
                key={idx}
                className={`flex h-10 w-9 items-center justify-center rounded-lg font-mono text-base font-bold transition ${
                  item.active
                    ? 'bg-sky-600 text-white ring-2 ring-sky-300'
                    : item.done
                      ? 'border border-sky-300 bg-sky-100 text-sky-900'
                      : 'border border-slate-200 bg-white text-slate-400'
                }`}
              >
                {item.done ? item.bit : '·'}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 4. RC4 VIZUALIZATORI
// ============================================================================

export function Rc4Visualizer({
  result,
  selectedByteIndex,
  onSelectByte,
}: {
  result: CipherRunResult;
  selectedByteIndex: number;
  onSelectByte: (index: number) => void;
}) {
  const steps = result.rc4Steps ?? [];
  const N = result.rc4SboxSize ?? 16;
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const lastSelfByteRef = useRef(selectedByteIndex);
  const stepsRef = useRef(steps);
  stepsRef.current = steps;
  const stepIdxRef = useRef(stepIdx);
  stepIdxRef.current = stepIdx;

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [result]);

  useEffect(() => {
    if (!isPlaying || steps.length <= 1) return;
    const timer = setInterval(() => {
      setStepIdx((prev) => (prev >= stepsRef.current.length - 1 ? prev : prev + 1));
    }, Math.max(200, 950 / speed));
    return () => clearInterval(timer);
  }, [isPlaying, speed, steps.length]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIdx >= stepsRef.current.length - 1) setIsPlaying(false);
    const bIdx = stepsRef.current[stepIdx]?.byteOutputIndex;
    if (bIdx !== undefined && bIdx !== lastSelfByteRef.current) {
      lastSelfByteRef.current = bIdx;
      onSelectByte(bIdx);
    }
  }, [stepIdx, isPlaying, onSelectByte]);

  // Sync PRGA view ONLY when user clicks a different byte in 1-qism while already in PRGA
  useEffect(() => {
    if (lastSelfByteRef.current === selectedByteIndex) return;
    lastSelfByteRef.current = selectedByteIndex;
    const curStep = stepsRef.current[stepIdxRef.current];
    if (curStep?.phase === 'PRGA' && curStep.byteOutputIndex !== selectedByteIndex) {
      const matchIdx = stepsRef.current.findIndex(
        (s) => s.phase === 'PRGA' && s.byteOutputIndex === selectedByteIndex
      );
      if (matchIdx >= 0) setStepIdx(matchIdx);
    }
  }, [selectedByteIndex]);

  const current = steps[stepIdx];
  if (!current) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
        RC4 S-blok qadamlarini ko‘rish uchun matn kiriting.
      </div>
    );
  }

  const sbox = current.sAfter.length > 0 ? current.sAfter : current.sBefore;
  const firstPrgaIdx = steps.findIndex((s) => s.phase === 'PRGA');
  const prgaPerByte = N === 256 ? 1 : N === 16 ? 2 : 3;
  const rc4IterInfo = `${N} (KSA: S[0..${N - 1}] aralashtirish) + (${result.inputBytes.length} bayt × ${prgaPerByte} ta PRGA qadam) = ${steps.length} ta iteratsiya`;

  const handleSeek = (next: number) => {
    setStepIdx(next);
    const bIdx = steps[next]?.byteOutputIndex;
    if (bIdx !== undefined && bIdx !== lastSelfByteRef.current) {
      lastSelfByteRef.current = bIdx;
      onSelectByte(bIdx);
    }
  };

  const currentBytePrgaSteps =
    current.phase === 'PRGA' && current.byteOutputIndex !== undefined
      ? steps.filter((s) => s.phase === 'PRGA' && s.byteOutputIndex === current.byteOutputIndex)
      : [];

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-sky-600">
            <Shuffle size={21} weight="duotone" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              2-qism: RC4 S-Blok Permutatsiya Vizualizatori (N = {N})
            </h3>
            <p className="text-sm text-slate-600">
              {current.phase === 'KSA'
                ? '1-bosqich: KSA (Kalit yordamida S-blokni aralashtirish)'
                : `2-bosqich: PRGA — Bayt #${current.byteOutputIndex} uchun kalit oqimini chiqarish`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleSeek(0)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
              current.phase === 'KSA'
                ? 'bg-emerald-600 text-white'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            KSA bosqichi
          </button>
          {firstPrgaIdx >= 0 && (
            <button
              type="button"
              onClick={() => {
                const target = steps.findIndex(
                  (s) => s.phase === 'PRGA' && s.byteOutputIndex === selectedByteIndex
                );
                handleSeek(target >= 0 ? target : firstPrgaIdx);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                current.phase === 'PRGA'
                  ? 'bg-sky-600 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              PRGA bosqichi
            </button>
          )}
        </div>
      </div>

      <PlaybackBar
        currentStep={stepIdx}
        totalSteps={steps.length}
        isPlaying={isPlaying}
        speed={speed}
        stepLabel={`${current.phase} #${stepIdx + 1}`}
        iterationInfo={rc4IterInfo}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onStepPrev={() => handleSeek(Math.max(0, stepIdx - 1))}
        onStepNext={() => handleSeek(Math.min(steps.length - 1, stepIdx + 1))}
        onReset={() => {
          setIsPlaying(false);
          handleSeek(0);
        }}
        onSeek={handleSeek}
        onSpeedChange={setSpeed}
      />

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="inline-flex items-center rounded-lg border border-emerald-200 bg-emerald-100 px-3 py-1 font-mono font-bold text-emerald-900">
            i = {current.i}
          </span>
          <span className="inline-flex items-center rounded-lg border border-rose-200 bg-rose-100 px-3 py-1 font-mono font-bold text-rose-900">
            j = {current.j}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1 font-mono font-semibold text-slate-800">
            <Swap size={16} className="text-amber-600" />
            S[{current.swapped[0]}] ↔ S[{current.swapped[1]}]
          </span>
          {current.tIndex !== undefined && (
            <span className="inline-flex items-center rounded-lg border border-amber-300 bg-amber-100 px-3 py-1 font-mono font-bold text-amber-900">
              t = {current.tIndex} → K = {current.generatedKeyByte}
            </span>
          )}
        </div>

        <div className="mb-4 space-y-3">
          {/* Key Bytes Lookup Strip so students see where K[i mod L] comes from */}
          {result.rc4KeyBytes && result.rc4KeyBytes.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="mb-2 text-xs font-bold text-slate-700">
                Kalitning ASCII (10-lik) jadvali (Uzunligi L = {result.rc4KeyBytes.length} bayt):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {result.rc4KeyBytes.map((kb, idx) => {
                  const isUsedNow = current.phase === 'KSA' && current.keyIndex === idx;
                  return (
                    <div
                      key={idx}
                      className={`rounded-lg border px-2 py-1 font-mono text-xs transition ${
                        isUsedNow
                          ? 'border-sky-500 bg-sky-600 font-bold text-white shadow-xs'
                          : 'border-slate-200 bg-slate-50 text-slate-700'
                      }`}
                    >
                      K[{idx}]='{formatPrintableChar(kb)}'({kb})
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Crystal-clear step-by-step Formula + Substitution + Modulo Remainder */}
          {current.phase === 'KSA' ? (
            <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-sky-200 bg-white p-4 text-sm sm:grid-cols-2">
              <div className="space-y-1.5 font-mono text-xs sm:text-sm">
                <div className="font-sans text-xs font-bold uppercase tracking-wide text-sky-700">
                  1. KSA Formulasi (j ni topish)
                </div>
                <div className="font-bold text-slate-900">
                  j = (j_oldingi + S[i] + K[i mod L]) mod {N}
                </div>
                <div className="text-slate-700">
                  j = (j={current.jBefore} + S[i={current.i}] + K[{current.keyIndex}]) mod {N}
                </div>
                <div className="text-slate-600">
                  S[i={current.i}] = <strong>{current.sIVal}</strong>, K[{current.keyIndex}] = '{current.keyChar}' ={' '}
                  <strong>{current.keyByteUsed}</strong>
                </div>
              </div>

              <div className="space-y-1.5 rounded-xl border border-rose-200 bg-rose-50/60 p-3 font-mono text-xs sm:text-sm">
                <div className="text-slate-800">
                  j = ({current.jBefore} + {current.sIVal} + {current.keyByteUsed}) mod {N} ={' '}
                  <strong className="text-slate-950">{current.sumBeforeMod}</strong> mod {N}
                </div>
                <div className="text-rose-800">
                  {current.sumBeforeMod} ÷ {N} = {current.modQuotient} (qoldiq <strong>{current.j}</strong>) →{' '}
                  <span className="rounded bg-rose-600 px-1.5 py-0.5 font-bold text-white">
                    j = {current.j}
                  </span>
                </div>
                <div className="text-slate-700">
                  Almashtirish: S[{current.i}]={current.sIVal} ↔ S[{current.j}]={current.sJVal}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-amber-200 bg-white p-4 text-sm sm:grid-cols-2">
                <div className="space-y-1.5 font-mono text-xs sm:text-sm">
                  <div className="font-sans text-xs font-bold uppercase tracking-wide text-amber-800">
                    1. i va j ko‘rsatkichlarini topish
                  </div>
                  <div className="text-slate-800">
                    i = (i={current.iBefore} + 1) mod {N} = <strong className="text-emerald-700">{current.i}</strong>
                  </div>
                  <div className="text-slate-800">
                    j = (j={current.jBefore} + S[i={current.i}]) mod {N} = ({current.jBefore} + {current.sIVal}) mod{' '}
                    {N} = {current.sumBeforeMod} mod {N} ={' '}
                    <strong className="text-rose-700">{current.j}</strong>
                  </div>
                  <div className="text-slate-600">
                    Swap: S[{current.i}] ({current.sIVal}) ↔ S[{current.j}] ({current.sJVal})
                  </div>
                </div>

                <div className="space-y-1.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3 font-mono text-xs sm:text-sm">
                  <div className="font-sans text-xs font-bold uppercase tracking-wide text-amber-900">
                    2. Kalit chiqishi (t indeksi)
                  </div>
                  <div className="text-slate-800">
                    t = (S[{current.i}] + S[{current.j}]) mod {N} = ({current.sJVal} + {current.sIVal}) mod {N} ={' '}
                    {current.sumT} mod {N} = <strong>{current.tIndex}</strong>
                  </div>
                  <div className="text-amber-950">
                    Qadam chiqishi: S[t={current.tIndex}] ={' '}
                    <span className="rounded bg-amber-500 px-2 py-0.5 font-bold text-white">
                      {current.generatedKeyByte}
                    </span>{' '}
                    ({current.generatedKeyByte?.toString(2).padStart(N === 16 ? 4 : N === 8 ? 3 : 8, '0')}₂)
                  </div>
                </div>
              </div>

              {currentBytePrgaSteps.length > 0 && current.assembledByteVal !== undefined && (
                <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3.5">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-sky-900">
                      Bayt #{current.byteOutputIndex} uchun yakuniy 8-bitli kalit bayti qanday yig‘ildi?
                      {N < 256 && ` (N=${N} da ${currentBytePrgaSteps.length} ta PRGA qadam = 1 bayt)`}
                    </span>
                    <span className="rounded-md bg-sky-600 px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                      K[{current.byteOutputIndex}] = 0x{toHexByte(current.assembledByteVal)} ({current.assembledByteVal})
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                    {currentBytePrgaSteps.map((ps, pIdx) => {
                      const isThisStep = ps.stepIndex === current.stepIndex;
                      return (
                        <button
                          key={ps.stepIndex}
                          type="button"
                          onClick={() => handleSeek(ps.stepIndex)}
                          className={`rounded-lg border px-2.5 py-1.5 transition ${
                            isThisStep
                              ? 'border-sky-500 bg-white font-bold text-sky-900 ring-2 ring-sky-400/40'
                              : 'border-slate-200 bg-white/70 text-slate-700 hover:bg-white'
                          }`}
                        >
                          {pIdx + 1}-qadam: S[{ps.tIndex}]={ps.generatedKeyByte} →{' '}
                          <strong className="text-sky-700">{ps.bitsContributed}₂</strong>
                        </button>
                      );
                    })}
                    <span className="font-bold text-slate-700">
                      = {currentBytePrgaSteps.map((ps) => ps.bitsContributed).join('')}₂ ={' '}
                      <strong className="text-sky-900">0x{toHexByte(current.assembledByteVal)}</strong>
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {N <= 16 ? (
          <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-8">
            {sbox.map((val, idx) => {
              const isI = idx === current.i;
              const isJ = idx === current.j;
              const isT = idx === current.tIndex;
              return (
                <motion.div
                  key={idx}
                  layout
                  className={`relative flex flex-col items-center rounded-xl border p-3 transition ${
                    isT
                      ? 'border-amber-400 bg-amber-50 ring-2 ring-amber-400/50'
                      : isI && isJ
                        ? 'border-purple-400 bg-purple-50'
                        : isI
                          ? 'border-emerald-400 bg-emerald-50'
                          : isJ
                            ? 'border-rose-400 bg-rose-50'
                            : 'border-slate-200 bg-white'
                  }`}
                >
                  <span className="font-mono text-xs text-slate-500">S[{idx}]</span>
                  <span className="mt-0.5 font-mono text-xl font-bold text-slate-900">{val}</span>
                  <div className="mt-1.5 flex gap-1">
                    {isI && (
                      <span className="rounded bg-emerald-600 px-1.5 font-mono text-[10px] font-bold text-white">
                        i
                      </span>
                    )}
                    {isJ && (
                      <span className="rounded bg-rose-600 px-1.5 font-mono text-[10px] font-bold text-white">
                        j
                      </span>
                    )}
                    {isT && (
                      <span className="rounded bg-amber-500 px-1.5 font-mono text-[10px] font-bold text-white">
                        t→K
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-600">
              256-baytli S-blok xaritasi (16×16 matritsa):
            </div>
            <div className="grid grid-cols-8 gap-1 overflow-x-auto sm:grid-cols-16">
              {sbox.map((val, idx) => {
                const isI = idx === current.i;
                const isJ = idx === current.j;
                const isT = idx === current.tIndex;
                return (
                  <div
                    key={idx}
                    title={`S[${idx}] = ${val} (0x${val.toString(16).padStart(2, '0').toUpperCase()})`}
                    className={`flex h-8 items-center justify-center rounded font-mono text-xs font-bold transition ${
                      isT
                        ? 'bg-amber-500 text-white ring-2 ring-amber-300'
                        : isI
                          ? 'bg-emerald-600 text-white'
                          : isJ
                            ? 'bg-rose-600 text-white'
                            : 'border border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {val.toString(16).padStart(2, '0').toUpperCase()}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-5 text-xs font-semibold text-slate-600">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-emerald-600" /> i ko‘rsatkichi
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-rose-600" /> j ko‘rsatkichi
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-amber-500" /> t = (S[i]+S[j]) mod {N} natija katagi
          </span>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 5. A5/1 GSM VIZUALIZATORI
// ============================================================================

export function A51Visualizer({
  result,
  params,
  selectedByteIndex,
  onSelectByte,
}: {
  result: CipherRunResult;
  params: CipherParams;
  selectedByteIndex: number;
  onSelectByte: (index: number) => void;
}) {
  const steps = result.a51Steps ?? [];
  const [cycleIdx, setCycleIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const lastSelfByteRef = useRef(selectedByteIndex);
  const stepsRef = useRef(steps);
  stepsRef.current = steps;
  const cycleIdxRef = useRef(cycleIdx);
  cycleIdxRef.current = cycleIdx;

  useEffect(() => {
    setCycleIdx(0);
    setIsPlaying(false);
  }, [result]);

  useEffect(() => {
    if (lastSelfByteRef.current === selectedByteIndex) return;
    lastSelfByteRef.current = selectedByteIndex;
    const target = selectedByteIndex * 8;
    if (target < stepsRef.current.length && Math.floor(cycleIdxRef.current / 8) !== selectedByteIndex) {
      setCycleIdx(target);
    }
  }, [selectedByteIndex]);

  useEffect(() => {
    if (!isPlaying || steps.length <= 1) return;
    const timer = setInterval(() => {
      setCycleIdx((prev) => (prev >= stepsRef.current.length - 1 ? prev : prev + 1));
    }, Math.max(200, 950 / speed));
    return () => clearInterval(timer);
  }, [isPlaying, speed, steps.length]);

  useEffect(() => {
    if (!isPlaying) return;
    if (cycleIdx >= stepsRef.current.length - 1) setIsPlaying(false);
    const bIdx = stepsRef.current[cycleIdx]?.byteIndex;
    if (bIdx !== undefined && bIdx !== lastSelfByteRef.current) {
      lastSelfByteRef.current = bIdx;
      onSelectByte(bIdx);
    }
  }, [cycleIdx, isPlaying, onSelectByte]);

  const step = steps[cycleIdx];
  if (!step) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
        A5/1 registrlarini ko‘rish uchun matn kiriting.
      </div>
    );
  }

  const handleSeek = (next: number) => {
    setCycleIdx(next);
    const bIdx = steps[next]?.byteIndex;
    if (bIdx !== undefined && bIdx !== lastSelfByteRef.current) {
      lastSelfByteRef.current = bIdx;
      onSelectByte(bIdx);
    }
  };

  const registers = [
    {
      name: 'R1 (19-bit)',
      bits: step.r1After,
      clkIdx: 8,
      clkVal: step.c1,
      stepped: step.r1Stepped,
      outBit: step.r1Out,
      taps: [13, 16, 17, 18],
    },
    {
      name: 'R2 (22-bit)',
      bits: step.r2After,
      clkIdx: 10,
      clkVal: step.c2,
      stepped: step.r2Stepped,
      outBit: step.r2Out,
      taps: [20, 21],
    },
    {
      name: 'R3 (23-bit)',
      bits: step.r3After,
      clkIdx: 10,
      clkVal: step.c3,
      stepped: step.r3Stepped,
      outBit: step.r3Out,
      taps: [7, 20, 21, 22],
    },
  ];

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-sky-600">
            <Broadcast size={21} weight="duotone" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              2-qism: A5/1 GSM — Uchta LFSR va Ko‘pchilik (Majority) Takt Boshqaruvi
            </h3>
            <p className="text-sm text-slate-600">
              Kadr #{params.a51Frame} · Takt #{step.cycle + 1} (Bayt #{step.byteIndex}, Bit {step.bitIndexInByte + 1}/8)
            </p>
          </div>
        </div>
      </div>

      <PlaybackBar
        currentStep={cycleIdx}
        totalSteps={steps.length}
        isPlaying={isPlaying}
        speed={speed}
        stepLabel={`Takt ${step.cycle + 1}`}
        iterationInfo={`${result.inputBytes.length} ta bayt × 8 bit = ${steps.length} ta ishchi takt (+ 186 ta tayyorgarlik sikli: 64 kalit + 22 kadr + 100 qizdirish)`}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onStepPrev={() => handleSeek(Math.max(0, cycleIdx - 1))}
        onStepNext={() => handleSeek(Math.min(steps.length - 1, cycleIdx + 1))}
        onReset={() => {
          setIsPlaying(false);
          handleSeek(0);
        }}
        onSeek={handleSeek}
        onSpeedChange={setSpeed}
      />

      <div className="grid grid-cols-1 gap-3.5 rounded-xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <div className="text-sm font-bold text-sky-800">1. Ko‘pchilik qoidasi (Majority Clocking)</div>
          <div className="font-mono text-sm text-slate-700">
            Sinxron bitlar: C₁(R1[8])=<strong className="text-slate-950">{step.c1}</strong>,{' '}
            C₂(R2[10])=<strong className="text-slate-950">{step.c2}</strong>,{' '}
            C₃(R3[10])=<strong className="text-slate-950">{step.c3}</strong>
          </div>
          <div className="text-sm text-slate-600">
            Ko‘pchilik qiymat:{' '}
            <span className="rounded-md bg-sky-600 px-2.5 py-0.5 font-mono font-bold text-white">
              Maj({step.c1}, {step.c2}, {step.c3}) = {step.majority}
            </span>{' '}
            → Cᵢ = {step.majority} bo‘lgan registrlargina siljiydi!
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <div>
            <div className="text-sm font-bold text-amber-900">2. Chiqish XOR birlashtiruvchi</div>
            <div className="font-mono text-sm font-semibold text-slate-700">
              {step.r1Out} (R1) ⊕ {step.r2Out} (R2) ⊕ {step.r3Out} (R3)
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs font-semibold text-amber-800">Kalit biti</div>
            <div className="font-mono text-2xl font-bold text-amber-700">{step.keystreamBit}</div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {registers.map((reg) => (
          <div
            key={reg.name}
            className={`rounded-xl border p-4 transition ${
              reg.stepped ? 'border-emerald-300 bg-emerald-50/50' : 'border-slate-200 bg-slate-50/70'
            }`}
          >
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-slate-900">{reg.name}</span>
                <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                  Sinxron bit [{reg.clkIdx}] = {reg.clkVal}
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                {reg.stepped ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-0.5 text-xs font-bold text-white">
                    <PlayCircle size={15} weight="fill" />
                    Siljidi (C = Maj = {step.majority})
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-3 py-0.5 text-xs font-semibold text-slate-600">
                    <PauseCircle size={15} weight="fill" />
                    Kutdi (C ≠ Maj)
                  </span>
                )}
                <span className="font-mono text-sm font-bold text-sky-700">Chiqish: {reg.outBit}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              {reg.bits.map((b, idx) => {
                const isClk = idx === reg.clkIdx;
                const isTap = reg.taps.includes(idx);
                const isOut = idx === reg.bits.length - 1;
                return (
                  <div
                    key={idx}
                    title={`Indeks ${idx}${isClk ? ' (Sinxron bit)' : ''}${isTap ? ' (Tap)' : ''}`}
                    className={`flex h-8 w-7 items-center justify-center rounded-md font-mono text-sm font-bold ${
                      isClk
                        ? 'bg-sky-600 text-white ring-2 ring-sky-300'
                        : isOut
                          ? 'border border-amber-400 bg-amber-100 text-amber-900'
                          : isTap
                            ? 'border border-rose-300 bg-rose-100 text-rose-900'
                            : 'border border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {b}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 6. CHACHA20 (4×4 MATRITSA + ARX) VIZUALIZATORI
// ============================================================================

function hex32(n: number): string {
  return (n >>> 0).toString(16).padStart(8, '0').toUpperCase();
}

function getCellRole(idx: number): { label: string; colorClass: string } {
  if (idx < 4) return { label: `Const[${idx}]`, colorClass: 'border-slate-200 bg-white text-slate-700' };
  if (idx < 12) return { label: `Key[${idx - 4}]`, colorClass: 'border-emerald-200 bg-emerald-50/70 text-emerald-900' };
  if (idx === 12) return { label: 'Counter', colorClass: 'border-amber-200 bg-amber-50/70 text-amber-900' };
  return { label: `Nonce[${idx - 13}]`, colorClass: 'border-sky-200 bg-sky-50/70 text-sky-900' };
}

export function ChaCha20Visualizer({
  result,
  selectedByteIndex,
}: {
  result: CipherRunResult;
  selectedByteIndex: number;
}) {
  const block0 = result.chachaBlocks?.[0];
  const qrs = block0?.quarterRounds ?? [];
  const totalSteps = qrs.length + 2;
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(2);

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [result]);

  useEffect(() => {
    if (!isPlaying || totalSteps <= 1) return;
    const timer = setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= totalSteps - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, Math.max(150, 800 / speed));
    return () => clearInterval(timer);
  }, [isPlaying, speed, totalSteps]);

  if (!block0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
        ChaCha20 matritsasini ko‘rish uchun matn kiriting.
      </div>
    );
  }

  const isInitial = stepIdx === 0;
  const isFinal = stepIdx === totalSteps - 1;
  const activeQr = !isInitial && !isFinal ? qrs[stepIdx - 1] : undefined;

  const matrix = isInitial
    ? block0.initialMatrix
    : isFinal
      ? block0.finalAddedMatrix
      : (activeQr?.stateAfter ?? block0.initialMatrix);

  const stepLabel = isInitial
    ? 'Boshlang‘ich holat (0)'
    : isFinal
      ? 'Yakuniy qo‘shish (Z)'
      : `Raund ${activeQr!.roundIndex}/20 · QR ${activeQr!.qrIndex + 1}/4`;

  const activeIndices: number[] = activeQr ? activeQr.indices : [];

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-sky-600">
            <GridFour size={21} weight="duotone" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              2-qism: ChaCha20 — 4×4 Holat Matritsasi va Quarter-Round (ARX)
            </h3>
            <p className="text-sm text-slate-600">
              Blok #0 (Counter = {block0.counter}) · 20 raund (80 ta Quarter-Round) → 64 bayt kalit oqimi
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx(0);
            }}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
              isInitial
                ? 'bg-emerald-600 text-white'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            Boshlang‘ich (0)
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx(totalSteps - 1);
            }}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
              isFinal
                ? 'bg-amber-500 text-white'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            Yakuniy blok (Z)
          </button>
        </div>
      </div>

      <PlaybackBar
        currentStep={stepIdx}
        totalSteps={totalSteps}
        isPlaying={isPlaying}
        speed={speed}
        stepLabel={stepLabel}
        iterationInfo={`1 (Boshlang‘ich holat) + 80 (20 raund × 4 Quarter-Round) + 1 (Yakuniy qo‘shish) = ${totalSteps} ta qadam`}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onStepPrev={() => setStepIdx((s) => Math.max(0, s - 1))}
        onStepNext={() => setStepIdx((s) => Math.min(totalSteps - 1, s + 1))}
        onReset={() => {
          setIsPlaying(false);
          setStepIdx(0);
        }}
        onSeek={(s) => setStepIdx(s)}
        onSpeedChange={setSpeed}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="font-bold text-slate-900">4×4 32-bitli So‘zlar Matritsasi (64 bayt)</span>
            <span className="font-mono text-xs font-medium text-slate-500">
              {isInitial
                ? '1-qator: Konstanta, 2-3: Kalit, 4: Counter+Nonce'
                : isFinal
                  ? 'Z = State₀ + State₂₀ (mod 2³²)'
                  : activeQr!.roundIndex % 2 === 1
                    ? 'Toq raund: Ustun (Column) QR'
                    : 'Juft raund: Diagonal QR'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {matrix.map((word, idx) => {
              const role = getCellRole(idx);
              const qrPos = activeIndices.indexOf(idx);
              const qrLetter = qrPos >= 0 ? ['a', 'b', 'c', 'd'][qrPos] : null;
              const isSelectedByteWord =
                isFinal && Math.floor((selectedByteIndex % 64) / 4) === idx;

              return (
                <motion.div
                  key={idx}
                  animate={{ scale: qrLetter ? 1.02 : 1 }}
                  className={`relative rounded-xl border p-3 shadow-2xs transition ${
                    qrLetter
                      ? 'border-sky-500 bg-sky-100 ring-2 ring-sky-400/50'
                      : isSelectedByteWord
                        ? 'border-amber-500 bg-amber-100 ring-2 ring-amber-400/50'
                        : role.colorClass
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold opacity-80">
                      [{idx}] {role.label}
                    </span>
                    {qrLetter && (
                      <span className="rounded bg-sky-600 px-1.5 py-0.5 font-mono text-xs font-bold text-white">
                        {qrLetter}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 font-mono text-sm font-bold tracking-wider text-slate-900 sm:text-base">
                    {hex32(word)}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 lg:col-span-5">
          {activeQr ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <MathOperations size={20} className="text-sky-600" />
                <h4 className="text-sm font-bold text-slate-900">
                  QuarterRound({activeQr.indices.join(', ')}) — ARX Qadamlari
                </h4>
              </div>
              <p className="text-xs text-slate-600">
                ARX = Add (32-bit qo‘shish) + Rotate (chapga siklik siljitish) + XOR:
              </p>
              <div className="space-y-2.5">
                {activeQr.arxSteps.map((arx, i) => (
                  <div key={i} className="rounded-xl border border-slate-200 bg-white p-3">
                    <div className="font-mono text-xs font-bold text-sky-800">{arx.label}</div>
                    <div className="mt-0.5 font-mono text-xs font-medium text-slate-700">{arx.op}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : isInitial ? (
            <div className="space-y-3 text-sm leading-relaxed text-slate-700">
              <div className="font-bold text-emerald-800">0-qadam: Matritsa tarkibi (512 bit)</div>
              <p>ChaCha20 har bir 64-baytli blok uchun 16 ta 32-bitli so‘zdan iborat 4×4 matritsa tuzadi:</p>
              <ul className="space-y-1.5 text-xs text-slate-600 sm:text-sm">
                <li>• <strong className="text-slate-900">[0..3] Konstanta:</strong> <code className="font-semibold text-sky-700">"expand 32-byte k"</code></li>
                <li>• <strong className="text-emerald-700">[4..11] Kalit:</strong> 256-bit maxfiy kalit</li>
                <li>• <strong className="text-amber-700">[12] Counter:</strong> 32-bit blok hisoblagichi</li>
                <li>• <strong className="text-sky-700">[13..15] Nonce:</strong> 96-bit noyob vektor</li>
              </ul>
            </div>
          ) : (
            <div className="space-y-3 text-sm leading-relaxed text-slate-700">
              <div className="font-bold text-amber-800">Yakuniy qadam: State₀ + State₂₀ (mod 2³²)</div>
              <p>
                20 ta raunddan so‘ng natija matritsasi boshlang‘ich matritsa bilan qo‘shiladi. Bu esa hujumchining raundlarni teskari aylantirishiga yo‘l qo‘ymaydi!
              </p>
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 font-mono text-xs font-semibold text-amber-900 sm:text-sm">
                Tanlangan bayt (#{selectedByteIndex}) Blok #{Math.floor(selectedByteIndex / 64)} ning{' '}
                {selectedByteIndex % 64}-bayti (So‘z [{Math.floor((selectedByteIndex % 64) / 4)}]) dan olindi.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
