import { ArrowLeft, Calculator, Eye, Info } from '@phosphor-icons/react';
import { useState } from 'react';
import { AlgorithmCalculations } from '../components/AlgorithmCalculations';
import {
  A51Visualizer,
  ChaCha20Visualizer,
  LfsrVisualizer,
  Rc4Visualizer,
  VernamVisualizer,
} from '../components/AlgorithmVisualizers';
import { XorMicroscope } from '../components/XorMicroscope';
import { ALGORITHMS, ALGORITHM_ORDER } from '../crypto/theory';
import type { AlgorithmId, CipherMode, CipherParams, CipherRunResult } from '../crypto/types';

interface VisualizerPageProps {
  result: CipherRunResult;
  params: CipherParams;
  mode: CipherMode;
  onSelectAlgorithm: (id: AlgorithmId) => void;
  onBackToDashboard: () => void;
}

function formatHexDigitExplain(bits4: string): string {
  const val = parseInt(bits4, 2);
  const weights = [8, 4, 2, 1];
  const terms = bits4
    .split('')
    .map((b, idx) => (b === '1' ? String(weights[idx]) : '0'))
    .join('+');
  const hexChar = val.toString(16).toUpperCase();
  return `${bits4}₂ = (${terms}) = ${val}${val >= 10 ? ` → ${hexChar}` : ''}`;
}

function formatPowerOfTwo(byte: number): string {
  const parts: string[] = [];
  for (let bit = 7; bit >= 0; bit--) {
    if ((byte >> bit) & 1) parts.push(String(2 ** bit));
  }
  return parts.length > 0 ? parts.join(' + ') : '0';
}

export function VisualizerPage({
  result,
  params,
  mode,
  onSelectAlgorithm,
  onBackToDashboard,
}: VisualizerPageProps) {
  const [selectedByteIndex, setSelectedByteIndex] = useState(0);
  const [showMathDetails, setShowMathDetails] = useState(false);
  const meta = ALGORITHMS[result.algorithm];

  const safeIndex = Math.min(
    selectedByteIndex,
    Math.max(0, result.byteTraces.length - 1)
  );
  const activeTrace = result.byteTraces[safeIndex];

  return (
    <div className="space-y-6">
      {/* Header & Quick Algorithm Switcher */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3.5">
            <button
              type="button"
              onClick={onBackToDashboard}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 sm:w-auto"
            >
              <ArrowLeft size={16} />
              <span>Shifrlash sahifasiga</span>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <Eye size={20} className="shrink-0 text-sky-600" />
                <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
                  {meta.name} — Qadamma-qadam Vizual Tahlil
                </h1>
              </div>
              <p className="text-sm text-slate-600">
                Rejim:{' '}
                <strong className={mode === 'encrypt' ? 'text-emerald-700' : 'text-amber-700'}>
                  {mode === 'encrypt' ? 'Shifrlash (Matn ⊕ Kalit)' : 'Deshifrlash (Shifrmatn ⊕ Kalit)'}
                </strong>{' '}
                · Jami {result.inputBytes.length} ta belgi/bayt ({result.inputBytes.length * 8} ta bit)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowMathDetails((v) => !v)}
            className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold transition sm:w-auto ${
              showMathDetails
                ? 'bg-sky-600 text-white'
                : 'border border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100'
            }`}
          >
            <Calculator size={17} weight="bold" />
            <span>{showMathDetails ? 'Hisob-kitobni yopish' : 'To‘liq matematik hisob-kitob'}</span>
          </button>
        </div>

        {/* Switch algorithm right here */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-4">
          <span className="text-sm font-semibold text-slate-600">Algoritmni almashtirish:</span>
          {ALGORITHM_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => onSelectAlgorithm(id)}
              className={`rounded-xl px-3.5 py-2 text-sm font-bold transition ${
                result.algorithm === id
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white'
              }`}
            >
              {ALGORITHMS[id].shortName}
            </button>
          ))}
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50/70 p-4 text-sm leading-relaxed text-slate-700">
          <Info size={19} className="mt-0.5 shrink-0 text-sky-600" />
          <div>
            <strong className="text-slate-900">Bu sahifada nima ko‘rasiz?</strong>{' '}
            Avval <strong>1-qism</strong>dan matningizdagi istalgan harfni tanlang. So‘ngra <strong>2-qism</strong>da {meta.shortName} algoritmi kalit oqimini qanday yasashini qadam-baqadam kuzating. Pastdagi <strong>3-qism (XOR Mikroskopi)</strong> esa 8 ta bit qanday shifrlanishini ko‘rsatadi.
          </div>
        </div>
      </div>

      {/* Step 1: Character / Byte Selector Ribbon */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-base font-bold text-slate-900">
            1-qism: Matningizdagi harf yoki baytni tanlang
          </span>
          <span className="font-mono text-sm font-semibold text-sky-700">
            Tanlangan: #{safeIndex} ({activeTrace?.charDisplay ?? '-'})
          </span>
        </div>

        {result.byteTraces.length === 0 ? (
          <div className="py-4 text-center text-sm text-slate-500">
            Hozircha matn bo‘sh. Shifrlash sahifasiga o‘tib matn kiriting.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex gap-2.5 overflow-x-auto pb-2">
              {result.byteTraces.map((bt) => {
                const active = bt.index === safeIndex;
                return (
                  <button
                    key={bt.index}
                    type="button"
                    onClick={() => setSelectedByteIndex(bt.index)}
                    className={`flex min-w-[102px] shrink-0 flex-col items-center rounded-xl border px-3 py-2.5 transition ${
                      active
                        ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-500/25'
                        : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    <span className="font-mono text-xs text-slate-500">#{bt.index}</span>
                    <span className="mt-0.5 font-mono text-lg font-bold text-emerald-700">
                      {bt.charDisplay}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-emerald-700/90">
                      {bt.inputByte} · 0x{bt.inputHex}
                    </span>
                    <span className="mt-1 font-mono text-xs font-semibold text-sky-700">
                      K:{bt.keyHex} ({bt.keyByte})
                    </span>
                    <span className="mt-0.5 font-mono text-xs font-bold text-amber-700">
                      →{bt.outputHex} ({bt.outputByte})
                    </span>
                  </button>
                );
              })}
            </div>

            {activeTrace && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                    Tanlangan belgi ({activeTrace.charDisplay}) qanday qilib 10-lik, 2-lik va 16-likka o‘tdi va{' '}
                    <span className="text-amber-700">0x{activeTrace.outputHex}</span> chiqdi?
                  </h2>
                  <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-slate-600">
                    16-lik harflar: 10=A, 11=B, 12=C, 13=D, 14=E, 15=F
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
                  {/* 1. Plaintext / Input breakdown */}
                  <div className="rounded-xl border border-emerald-200 bg-white p-4">
                    <div className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                      1. {mode === 'encrypt' ? 'Ochiq matn belgisi' : 'Kirish bayti'}: '{activeTrace.charDisplay}'
                    </div>
                    <div className="mt-2 space-y-1.5 font-mono text-xs text-slate-700 sm:text-sm">
                      <div>
                        • ASCII (10-lik): <strong className="text-emerald-800">{activeTrace.inputByte}</strong>
                      </div>
                      <div>
                        • 2-likga: {activeTrace.inputByte} = {formatPowerOfTwo(activeTrace.inputByte)} ={' '}
                        <strong className="text-slate-900">
                          {activeTrace.inputBits.slice(0, 4)} {activeTrace.inputBits.slice(4)}₂
                        </strong>
                      </div>
                      <div>
                        • 16-likga (÷16): {activeTrace.inputByte} ÷ 16 = {Math.floor(activeTrace.inputByte / 16)} (qoldiq{' '}
                        {activeTrace.inputByte % 16}) →{' '}
                        <strong className="text-emerald-800">0x{activeTrace.inputHex}</strong>
                      </div>
                      <div className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs text-emerald-900">
                        4-bit bo‘lish: {formatHexDigitExplain(activeTrace.inputBits.slice(0, 4))} |{' '}
                        {formatHexDigitExplain(activeTrace.inputBits.slice(4))}
                      </div>
                    </div>
                  </div>

                  {/* 2. Keystream breakdown */}
                  <div className="rounded-xl border border-sky-200 bg-white p-4">
                    <div className="text-xs font-bold uppercase tracking-wide text-sky-800">
                      2. Kalit oqimi bayti: K[{activeTrace.index}]
                    </div>
                    <div className="mt-2 space-y-1.5 font-mono text-xs text-slate-700 sm:text-sm">
                      <div>
                        • 10-lik qiymati: <strong className="text-sky-800">{activeTrace.keyByte}</strong>
                      </div>
                      <div>
                        • 2-lik kodi:{' '}
                        <strong className="text-slate-900">
                          {activeTrace.keyBits.slice(0, 4)} {activeTrace.keyBits.slice(4)}₂
                        </strong>
                      </div>
                      <div>
                        • 16-lik kodi: {activeTrace.keyByte} ÷ 16 = {Math.floor(activeTrace.keyByte / 16)} (qoldiq{' '}
                        {activeTrace.keyByte % 16}) →{' '}
                        <strong className="text-sky-800">0x{activeTrace.keyHex}</strong>
                      </div>
                      <div className="rounded-lg bg-sky-50 px-2.5 py-1.5 text-xs text-sky-900">
                        4-bit bo‘lish: {formatHexDigitExplain(activeTrace.keyBits.slice(0, 4))} |{' '}
                        {formatHexDigitExplain(activeTrace.keyBits.slice(4))}
                      </div>
                    </div>
                  </div>

                  {/* 3. Output XOR -> Binary -> Hex breakdown */}
                  <div className="rounded-xl border border-amber-300 bg-white p-4">
                    <div className="text-xs font-bold uppercase tracking-wide text-amber-800">
                      3. Natija (XOR): Qanday 0x{activeTrace.outputHex} chiqdi?
                    </div>
                    <div className="mt-2 space-y-1.5 font-mono text-xs text-slate-700 sm:text-sm">
                      <div>
                        • 2-lik XOR: {activeTrace.inputBits} ⊕ {activeTrace.keyBits}
                      </div>
                      <div>
                        • Chiqqan 2-lik:{' '}
                        <strong className="text-slate-900">
                          {activeTrace.outputBits.slice(0, 4)} {activeTrace.outputBits.slice(4)}₂
                        </strong>
                      </div>
                      <div className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs text-amber-950">
                        Chap 4 bit: {formatHexDigitExplain(activeTrace.outputBits.slice(0, 4))}
                        <br />
                        O‘ng 4 bit: {formatHexDigitExplain(activeTrace.outputBits.slice(4))}
                      </div>
                      <div>
                        • 16-lik: <strong className="text-amber-800">0x{activeTrace.outputHex}</strong> · 10-lik:{' '}
                        <strong className="text-amber-800">{activeTrace.outputByte}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Step 2: Algorithm Internal Visualizer */}
      <div>
        {result.algorithm === 'vernam' && (
          <VernamVisualizer
            result={result}
            params={params}
            selectedByteIndex={safeIndex}
            onSelectByte={setSelectedByteIndex}
          />
        )}
        {result.algorithm === 'lfsr' && (
          <LfsrVisualizer
            result={result}
            params={params}
            selectedByteIndex={safeIndex}
            onSelectByte={setSelectedByteIndex}
          />
        )}
        {result.algorithm === 'rc4' && (
          <Rc4Visualizer
            result={result}
            selectedByteIndex={safeIndex}
            onSelectByte={setSelectedByteIndex}
          />
        )}
        {result.algorithm === 'a51' && (
          <A51Visualizer
            result={result}
            params={params}
            selectedByteIndex={safeIndex}
            onSelectByte={setSelectedByteIndex}
          />
        )}
        {result.algorithm === 'chacha20' && (
          <ChaCha20Visualizer result={result} selectedByteIndex={safeIndex} />
        )}
      </div>

      {/* Step 3: XOR Microscope */}
      <XorMicroscope trace={activeTrace} mode={mode} />

      {showMathDetails && (
        <AlgorithmCalculations algorithm={result.algorithm} params={params} />
      )}
    </div>
  );
}
