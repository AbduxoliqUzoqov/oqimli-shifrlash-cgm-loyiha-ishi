import { ArrowsLeftRight, CheckCircle, Cpu, Info } from '@phosphor-icons/react';
import { motion } from 'motion/react';
import { useState } from 'react';
import type { ByteTrace, CipherMode } from '../crypto/types';

interface XorMicroscopeProps {
  trace: ByteTrace | undefined;
  mode: CipherMode;
}

export function XorMicroscope({ trace, mode }: XorMicroscopeProps) {
  const [hoveredBit, setHoveredBit] = useState<number | null>(null);
  const [showDecryptProof, setShowDecryptProof] = useState(false);

  if (!trace) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
        Bitma-bit XOR tahlili uchun matn kiriting.
      </div>
    );
  }

  const isEncrypt = mode === 'encrypt';
  const inputLabel = isEncrypt ? 'Ochiq matn (P)' : 'Shifrmatn (C)';
  const outputLabel = isEncrypt ? 'Shifrmatn (C)' : 'Tiklangan matn (P)';

  const inBits = trace.inputBits.split('');
  const keyBits = trace.keyBits.split('');
  const outBits = trace.outputBits.split('');

  const activeBit = hoveredBit !== null ? hoveredBit : 0;
  const activeA = inBits[activeBit];
  const activeB = keyBits[activeBit];
  const activeOut = outBits[activeBit];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-sky-600">
            <Cpu size={21} weight="duotone" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              3-qism: Bitma-bit XOR Mikroskopi — Bayt #{trace.index}
            </h3>
            <p className="text-sm text-slate-600">{trace.note}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowDecryptProof((v) => !v)}
          className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:w-auto sm:text-sm ${
            showDecryptProof
              ? 'bg-emerald-600 text-white'
              : 'border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
          }`}
        >
          <ArrowsLeftRight size={16} />
          <span>{showDecryptProof ? 'Isbotni yopish' : 'Deshifrlash isboti: (P⊕K)⊕K = P'}</span>
        </button>
      </div>

      <div className="mb-1.5 text-xs font-medium text-slate-500 sm:hidden">
        ← Jadvalni chapga/o‘ngga surib ko‘ring →
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="min-w-[640px] space-y-3">
          <div className="grid grid-cols-[190px_repeat(8,minmax(0,1fr))_145px] items-center gap-2 text-center">
            <div className="text-left text-xs font-semibold text-slate-500">Kanal / O‘lcham</div>
            {[7, 6, 5, 4, 3, 2, 1, 0].map((bitPos, idx) => (
              <div
                key={bitPos}
                className={`font-mono text-xs ${
                  hoveredBit === idx ? 'font-bold text-sky-700' : 'text-slate-500'
                }`}
              >
                2^{bitPos}
              </div>
            ))}
            <div className="text-right text-xs font-semibold text-slate-500">Bayt qiymati</div>
          </div>

          <div className="grid grid-cols-[190px_repeat(8,minmax(0,1fr))_145px] items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <span className="h-3 w-3 rounded-full bg-emerald-500" />
              <div>
                <div className="text-sm font-bold text-emerald-900">{inputLabel}</div>
                <div className="font-mono text-xs text-emerald-700">Belgi: {trace.charDisplay}</div>
              </div>
            </div>
            {inBits.map((bit, idx) => (
              <button
                key={idx}
                type="button"
                onMouseEnter={() => setHoveredBit(idx)}
                onClick={() => setHoveredBit(idx)}
                className={`flex h-10 items-center justify-center rounded-lg font-mono text-base font-bold transition ${
                  hoveredBit === idx
                    ? 'scale-105 bg-emerald-600 text-white ring-2 ring-emerald-300'
                    : bit === '1'
                      ? 'bg-emerald-200/80 text-emerald-900'
                      : 'border border-emerald-200 bg-white text-slate-500'
                }`}
              >
                {bit}
              </button>
            ))}
            <div className="text-right font-mono text-sm font-bold text-emerald-900">
              <div>0x{trace.inputHex}</div>
              <div className="text-xs font-medium text-emerald-700">Kod: {trace.inputByte}</div>
            </div>
          </div>

          <div className="grid grid-cols-[190px_repeat(8,minmax(0,1fr))_145px] items-center gap-2 rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <span className="h-3 w-3 rounded-full bg-sky-500" />
              <div>
                <div className="text-sm font-bold text-sky-900">Kalit oqimi (K)</div>
                <div className="font-mono text-xs text-sky-700">Algoritm chiqishi</div>
              </div>
            </div>
            {keyBits.map((bit, idx) => (
              <button
                key={idx}
                type="button"
                onMouseEnter={() => setHoveredBit(idx)}
                onClick={() => setHoveredBit(idx)}
                className={`flex h-10 items-center justify-center rounded-lg font-mono text-base font-bold transition ${
                  hoveredBit === idx
                    ? 'scale-105 bg-sky-600 text-white ring-2 ring-sky-300'
                    : bit === '1'
                      ? 'bg-sky-200/80 text-sky-900'
                      : 'border border-sky-200 bg-white text-slate-500'
                }`}
              >
                {bit}
              </button>
            ))}
            <div className="text-right font-mono text-sm font-bold text-sky-900">
              <div>0x{trace.keyHex}</div>
              <div className="text-xs font-medium text-sky-700">Kod: {trace.keyByte}</div>
            </div>
          </div>

          <div className="grid grid-cols-[190px_repeat(8,minmax(0,1fr))_145px] items-center gap-2 px-3.5 py-0.5">
            <div className="text-xs font-bold text-slate-600">XOR Mantiqiy Eshik (⊕)</div>
            {outBits.map((_, idx) => (
              <div key={idx} className="flex justify-center">
                <span
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-full font-mono text-sm font-bold transition ${
                    hoveredBit === idx ? 'bg-amber-500 text-white shadow-sm' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  ⊕
                </span>
              </div>
            ))}
            <div className="whitespace-nowrap text-right font-mono text-xs font-medium text-slate-500">
              Teng → 0 · Farqli → 1
            </div>
          </div>

          <motion.div
            key={`${trace.index}-${trace.outputHex}`}
            initial={{ opacity: 0.7, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-[190px_repeat(8,minmax(0,1fr))_145px] items-center gap-2 rounded-xl border border-amber-300 bg-amber-50/80 px-3.5 py-2.5"
          >
            <div className="flex items-center gap-2.5">
              <span className="h-3 w-3 rounded-full bg-amber-500" />
              <div>
                <div className="text-sm font-bold text-amber-900">{outputLabel}</div>
                <div className="font-mono text-xs text-amber-700">Natija: {trace.outputCharDisplay}</div>
              </div>
            </div>
            {outBits.map((bit, idx) => (
              <button
                key={idx}
                type="button"
                onMouseEnter={() => setHoveredBit(idx)}
                onClick={() => setHoveredBit(idx)}
                className={`flex h-10 items-center justify-center rounded-lg font-mono text-base font-bold transition ${
                  hoveredBit === idx
                    ? 'scale-105 bg-amber-500 text-white ring-2 ring-amber-300'
                    : bit === '1'
                      ? 'bg-amber-200/80 text-amber-950'
                      : 'border border-amber-200 bg-white text-slate-500'
                }`}
              >
                {bit}
              </button>
            ))}
            <div className="text-right font-mono text-sm font-bold text-amber-900">
              <div>0x{trace.outputHex}</div>
              <div className="text-xs font-medium text-amber-700">Kod: {trace.outputByte}</div>
            </div>
          </motion.div>

          {/* 4-bit Nibble -> Hex Grouping Visual Row */}
          <div className="grid grid-cols-[190px_repeat(2,minmax(0,4fr))_145px] items-center gap-2 pt-1">
            <div className="text-xs font-bold text-slate-600">
              2-lik → 16-lik (4-bit guruh):
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/50 px-3 py-2 text-center font-mono text-xs font-semibold text-amber-900">
              Chap 4 bit: <strong>{trace.outputBits.slice(0, 4)}₂</strong> ={' '}
              {parseInt(trace.outputBits.slice(0, 4), 2)} →{' '}
              <span className="rounded bg-amber-500 px-1.5 py-0.5 font-bold text-white">
                {trace.outputHex[0]}
              </span>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/50 px-3 py-2 text-center font-mono text-xs font-semibold text-amber-900">
              O‘ng 4 bit: <strong>{trace.outputBits.slice(4)}₂</strong> ={' '}
              {parseInt(trace.outputBits.slice(4), 2)} →{' '}
              <span className="rounded bg-amber-500 px-1.5 py-0.5 font-bold text-white">
                {trace.outputHex[1]}
              </span>
            </div>
            <div className="text-right font-mono text-xs font-bold text-amber-800">
              Jami: 0x{trace.outputHex}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-200 pt-4 md:grid-cols-2">
        <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <Info size={20} className="mt-0.5 shrink-0 text-sky-600" />
          <div className="text-sm leading-relaxed text-slate-700">
            <span className="font-bold text-slate-900">Tanlangan bit ({7 - activeBit}-daraja):</span>{' '}
            <span className="font-mono font-bold text-emerald-700">{activeA}</span> ⊕{' '}
            <span className="font-mono font-bold text-sky-700">{activeB}</span> ={' '}
            <span className="font-mono font-bold text-amber-700">{activeOut}</span>.{' '}
            {activeA === activeB
              ? "Ikkala bit bir xil bo'lgani uchun XOR natijasi 0 ga teng."
              : "Bitlar har xil bo'lgani uchun XOR natijasi 1 ga teng."}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2 text-center font-mono text-sm">
          {[
            ['0', '0', '0'],
            ['0', '1', '1'],
            ['1', '0', '1'],
            ['1', '1', '0'],
          ].map(([a, b, r]) => {
            const match = a === activeA && b === activeB;
            return (
              <div
                key={`${a}${b}`}
                className={`flex flex-col items-center justify-center rounded-lg py-1.5 transition ${
                  match
                    ? 'bg-sky-600 font-bold text-white shadow-xs'
                    : 'border border-slate-200 bg-white text-slate-600'
                }`}
              >
                <span className={`text-[10px] ${match ? 'text-sky-100' : 'text-slate-400'}`}>
                  Jadval
                </span>
                <span>
                  {a}⊕{b}={r}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {showDecryptProof && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4"
        >
          <div className="flex items-start gap-3">
            <CheckCircle size={22} weight="fill" className="mt-0.5 shrink-0 text-emerald-600" />
            <div className="space-y-2 text-sm text-slate-700">
              <div className="font-bold text-emerald-900">
                Nima uchun bir xil XOR amali ham shifrlaydi, ham deshifrlaydi?
              </div>
              <p>
                XOR amalida har qanday bit o‘zi bilan XOR qilinsa 0 bo‘ladi (K ⊕ K = 0) va 0 bilan XOR qilinsa o‘zgarishsiz qoladi (P ⊕ 0 = P):
              </p>
              <div className="rounded-xl border border-emerald-200 bg-white px-4 py-3 font-mono text-sm text-slate-800">
                <span className="font-bold text-emerald-700">{trace.inputBits}</span> (Kirish) ⊕{' '}
                <span className="font-bold text-sky-700">{trace.keyBits}</span> (Kalit) ={' '}
                <span className="font-bold text-amber-700">{trace.outputBits}</span> (Chiqish)
                <br />
                <span className="font-bold text-amber-700">{trace.outputBits}</span> (Chiqish) ⊕{' '}
                <span className="font-bold text-sky-700">{trace.keyBits}</span> (Ayni Kalit) ={' '}
                <span className="font-bold text-emerald-700">{trace.inputBits}</span> (Asl bayt tiklandi!)
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
