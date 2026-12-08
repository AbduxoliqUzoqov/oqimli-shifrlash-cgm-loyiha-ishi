import { Calculator, CheckCircle, Function as FunctionIcon } from '@phosphor-icons/react';
import { useMemo, useState } from 'react';
import {
  bytesToHex,
  bytesToText,
  executeStreamCipher,
  formatPrintableChar,
  LFSR_PRESETS,
  textToBytes,
} from '../crypto/ciphers';
import { ALGORITHMS } from '../crypto/theory';
import type { AlgorithmId, CipherParams } from '../crypto/types';

interface AlgorithmCalculationsProps {
  algorithm: AlgorithmId;
  params: CipherParams;
}

function hex32(n: number): string {
  return (n >>> 0).toString(16).padStart(8, '0').toUpperCase();
}

function rotl32(v: number, c: number): number {
  return ((v << c) | (v >>> (32 - c))) >>> 0;
}

function explainPowerOfTwo(byte: number): string {
  const parts: string[] = [];
  for (let bit = 7; bit >= 0; bit--) {
    if ((byte >> bit) & 1) {
      parts.push(`${2 ** bit}`);
    }
  }
  return parts.length > 0 ? parts.join(' + ') : '0';
}

export function AlgorithmCalculations({
  algorithm,
  params,
}: AlgorithmCalculationsProps) {
  const [sampleText, setSampleText] = useState('Abduxoliq');
  const [rc4CalcSize, setRc4CalcSize] = useState<8 | 16>(8);

  const cleanSample = sampleText || 'A';
  const sampleBytes = useMemo(() => textToBytes(cleanSample), [cleanSample]);

  const effectiveParams: CipherParams = useMemo(() => {
    if (algorithm === 'rc4') {
      return { ...params, rc4SboxSize: rc4CalcSize };
    }
    return params;
  }, [algorithm, params, rc4CalcSize]);

  const encResult = useMemo(
    () => executeStreamCipher(algorithm, sampleBytes, 'encrypt', effectiveParams),
    [algorithm, sampleBytes, effectiveParams]
  );

  const decResult = useMemo(
    () => executeStreamCipher(algorithm, encResult.outputBytes, 'decrypt', effectiveParams),
    [algorithm, encResult.outputBytes, effectiveParams]
  );

  const meta = ALGORITHMS[algorithm];
  const b0 = encResult.byteTraces[0];

  const chachaQrDetail = useMemo(() => {
    if (algorithm !== 'chacha20' || !encResult.chachaBlocks?.[0]) return null;
    const blk = encResult.chachaBlocks[0];
    const qr = blk.quarterRounds[0];
    if (!qr) return null;

    const [ia, ib, ic, id] = qr.indices;
    const a = qr.stateBefore[ia] >>> 0;
    const b = qr.stateBefore[ib] >>> 0;
    const c = qr.stateBefore[ic] >>> 0;
    const d = qr.stateBefore[id] >>> 0;

    const init = { a, b, c, d };

    const a1 = (a + b) >>> 0;
    const d1xor = (d ^ a1) >>> 0;
    const d1rot = rotl32(d1xor, 16);

    const c2 = (c + d1rot) >>> 0;
    const b2xor = (b ^ c2) >>> 0;
    const b2rot = rotl32(b2xor, 12);

    const a3 = (a1 + b2rot) >>> 0;
    const d3xor = (d1rot ^ a3) >>> 0;
    const d3rot = rotl32(d3xor, 8);

    const c4 = (c2 + d3rot) >>> 0;
    const b4xor = (b2rot ^ c4) >>> 0;
    const b4rot = rotl32(b4xor, 7);

    const s0 = blk.initialMatrix[0] >>> 0;
    const s20 = blk.roundSnapshots[20]?.[0] ?? 0;
    const z0 = blk.finalAddedMatrix[0] >>> 0;

    return {
      blk,
      indices: [ia, ib, ic, id],
      init,
      steps: [
        {
          title: '1-ARX bosqichi (a, b, d; aylantirish = 16 bit)',
          addLine: `a = (${hex32(init.a)} + ${hex32(init.b)}) mod 2³² = ${hex32(a1)}`,
          xorLine: `d = ${hex32(init.d)} ⊕ ${hex32(a1)} = ${hex32(d1xor)}`,
          rotLine: `d = ${hex32(d1xor)} <<< 16 = ${hex32(d1rot)}`,
        },
        {
          title: '2-ARX bosqichi (c, d, b; aylantirish = 12 bit)',
          addLine: `c = (${hex32(init.c)} + ${hex32(d1rot)}) mod 2³² = ${hex32(c2)}`,
          xorLine: `b = ${hex32(init.b)} ⊕ ${hex32(c2)} = ${hex32(b2xor)}`,
          rotLine: `b = ${hex32(b2xor)} <<< 12 = ${hex32(b2rot)}`,
        },
        {
          title: '3-ARX bosqichi (a, b, d; aylantirish = 8 bit)',
          addLine: `a = (${hex32(a1)} + ${hex32(b2rot)}) mod 2³² = ${hex32(a3)}`,
          xorLine: `d = ${hex32(d1rot)} ⊕ ${hex32(a3)} = ${hex32(d3xor)}`,
          rotLine: `d = ${hex32(d3xor)} <<< 8 = ${hex32(d3rot)}`,
        },
        {
          title: '4-ARX bosqichi (c, d, b; aylantirish = 7 bit)',
          addLine: `c = (${hex32(c2)} + ${hex32(d3rot)}) mod 2³² = ${hex32(c4)}`,
          xorLine: `b = ${hex32(b2rot)} ⊕ ${hex32(c4)} = ${hex32(b4xor)}`,
          rotLine: `b = ${hex32(b4xor)} <<< 7 = ${hex32(b4rot)}`,
        },
      ],
      finalWord0: { s0, s20, z0 },
    };
  }, [algorithm, encResult]);

  return (
    <section className="space-y-6 rounded-2xl border border-sky-200 bg-white p-4 shadow-sm sm:p-6">
      {/* Header + Interactive Input */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-sky-600">
            <Calculator size={24} weight="duotone" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
              {meta.shortName} — Mayda Detallargacha To‘liq Hisoblanishlar
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600 sm:text-base">
              Quyida har bir raqam, bit, indeks va formula hech bir qadam tashlab ketilmasdan to‘liq yechib ko‘rsatilgan. Istagan so‘zingizni yozib hisob-kitobni jonli kuzating:
            </p>
          </div>
        </div>

        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <div className="w-full sm:w-auto">
            <label htmlFor="calc-sample-text" className="mb-1 block text-xs font-bold text-slate-700">
              Hisoblash uchun namuna matn:
            </label>
            <input
              id="calc-sample-text"
              name="calc-sample-text"
              type="text"
              value={sampleText}
              onChange={(e) => setSampleText(e.target.value.slice(0, 14))}
              placeholder="Masalan: Abduxoliq"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 font-mono text-sm font-semibold text-slate-900 outline-none focus:border-sky-500 focus:bg-white sm:w-48"
            />
          </div>

          {algorithm === 'rc4' && (
            <div>
              <div className="mb-1 text-xs font-bold text-slate-700">
                Hisob jadvali (N):
              </div>
              <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-1">
                {([8, 16] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setRc4CalcSize(sz)}
                    className={`rounded-lg px-3 py-1.5 font-mono text-xs font-bold ${
                      rc4CalcSize === sz
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    N={sz}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* COMMON STEP A */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
        <h3 className="text-base font-bold text-emerald-800">
          A-bosqich: Kirish matnini raqamli kodlar va 8-bitli ikkilik sonlarga o‘tkazish
        </h3>
        <p className="text-sm leading-relaxed text-slate-600">
          Har bir belgi kompyuterda 0..255 oralig‘idagi songa, so‘ngra ikkilik sanoq tizimining 2 darajalari (128, 64, 32, 16, 8, 4, 2, 1) yig‘indisiga ajratiladi:
        </p>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {encResult.byteTraces.slice(0, 6).map((bt) => {
            const hiNibble = bt.inputBits.slice(0, 4);
            const loNibble = bt.inputBits.slice(4);
            return (
              <div
                key={bt.index}
                className="rounded-xl border border-slate-200 bg-white p-4 font-mono text-sm shadow-2xs"
              >
                <div className="flex items-center justify-between font-bold text-emerald-700">
                  <span>
                    Bayt #{bt.index}: '{bt.charDisplay}'
                  </span>
                  <span>
                    ASCII: {bt.inputByte} → 0x{bt.inputHex}
                  </span>
                </div>
                <div className="mt-1.5 text-xs text-slate-600">
                  10→2 lik: {bt.inputByte} = {explainPowerOfTwo(bt.inputByte)}
                </div>
                <div className="mt-1 text-sm font-bold text-slate-900">
                  2-lik: {hiNibble} {loNibble}₂
                </div>
                <div className="mt-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs text-emerald-900">
                  10→16 lik: {bt.inputByte}÷16={Math.floor(bt.inputByte / 16)} (q:{bt.inputByte % 16}) · 2→16:{' '}
                  {hiNibble}({parseInt(hiNibble, 2).toString(16).toUpperCase()}) | {loNibble}(
                  {parseInt(loNibble, 2).toString(16).toUpperCase()}) = <strong>0x{bt.inputHex}</strong>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 1. VERNAM */}
      {algorithm === 'vernam' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
            <h3 className="text-base font-bold text-sky-800">
              B-bosqich: Har bir bayt uchun 8 ta alohida bitma-bit XOR tenglamalari
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Kalit: <code className="rounded bg-sky-100 px-1.5 py-0.5 font-semibold text-sky-900">"{params.key || '(bo‘sh)'}"</code> · Har bir bit pozitsiyasi (2⁷ dan 2⁰ gacha) mustaqil ravishda qo‘shiladi (mod 2):
            </p>

            <div className="mt-4 space-y-4">
              {encResult.byteTraces.slice(0, 3).map((bt) => {
                const pBits = bt.inputBits.split('');
                const kBits = bt.keyBits.split('');
                const cBits = bt.outputBits.split('');
                return (
                  <div
                    key={bt.index}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-sm">
                      <span className="font-bold text-slate-900">
                        Bayt #{bt.index}: P[{bt.index}] = '{bt.charDisplay}' ({bt.inputByte}) ⊕ K[{bt.index}] = {bt.keyByte}
                      </span>
                      <span className="font-bold text-amber-700">
                        Natija C[{bt.index}] = {bt.outputByte} (0x{bt.outputHex})
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 font-mono text-xs sm:grid-cols-4 lg:grid-cols-8">
                      {pBits.map((pb, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-center"
                        >
                          <div className="text-[11px] font-medium text-slate-500">
                            Bit {7 - idx} (2^{7 - idx})
                          </div>
                          <div className="mt-1 text-sm font-bold text-slate-900">
                            <span className="text-emerald-700">{pb}</span> ⊕{' '}
                            <span className="text-sky-700">{kBits[idx]}</span> ={' '}
                            <span className="text-amber-700">{cBits[idx]}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-xs text-slate-700 sm:text-sm">
                      10-likka yig‘ish: {bt.outputBits}₂ = {explainPowerOfTwo(bt.outputByte)} ={' '}
                      <strong className="text-amber-800">{bt.outputByte}</strong> (0x{bt.outputHex})
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
            <h3 className="text-base font-bold text-emerald-900">
              V-bosqich: Kommutativlik va Kalit fazosi (Nima uchun mutlaq xavfsiz?)
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
              "{cleanSample}" matni jami <strong>{sampleBytes.length} bayt</strong> ({sampleBytes.length * 8} bit). Haqiqiy tasodifiy kalitning barcha mumkin bo‘lgan variantlari soni:{' '}
              <code className="rounded bg-white px-2 py-0.5 font-mono font-bold text-emerald-800 ring-1 ring-emerald-200">
                2^({sampleBytes.length * 8}) ≈{' '}
                {sampleBytes.length <= 6
                  ? (2n ** BigInt(sampleBytes.length * 8)).toLocaleString()
                  : `10^${Math.round(sampleBytes.length * 8 * 0.301)}`}
              </code>
              . Har bir variant bir xil ehtimol bilan istalgan boshqa ma’noli so‘zga (masalan, "Abduxoliq" o‘rniga boshqa ismga) deshifrlanishi mumkin!
            </p>
          </div>
        </div>
      )}

      {/* 2. LFSR */}
      {algorithm === 'lfsr' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
            <h3 className="text-base font-bold text-sky-800">
              B-bosqich: Polinom, Maksimal davr va 1-bayt uchun 8 ta taktning to‘liq jadvali
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <div className="text-xs font-medium text-slate-500">Registr kengligi (n):</div>
                <div className="mt-1 font-mono text-base font-bold text-slate-900">
                  n = {params.lfsrWidth} bit
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <div className="text-xs font-medium text-slate-500">Tanlangan Taps va Polinom:</div>
                <div className="mt-1 font-mono text-base font-bold text-rose-700">
                  [{params.lfsrTaps.join(', ')}] · {LFSR_PRESETS[params.lfsrWidth].polynomial}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <div className="text-xs font-medium text-slate-500">Maksimal davr (2ⁿ − 1):</div>
                <div className="mt-1 font-mono text-base font-bold text-sky-700">
                  2^{params.lfsrWidth} − 1 = {(2 ** params.lfsrWidth - 1).toLocaleString()} takt
                </div>
              </div>
            </div>

            <div className="mt-4 mb-1 text-xs font-medium text-slate-500 sm:hidden">
              ← Jadvalni chapga/o‘ngga surib ko‘ring →
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-2 sm:mt-4">
              <table className="w-full min-w-[700px] border-collapse text-left font-mono text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="px-3 py-2.5">Takt</th>
                    <th className="px-3 py-2.5">Oldingi registr</th>
                    <th className="px-3 py-2.5">Teskari aloqa (Taps XOR)</th>
                    <th className="px-3 py-2.5">Yangi bit</th>
                    <th className="px-3 py-2.5">Keyingi registr</th>
                    <th className="px-3 py-2.5">Chiqish biti</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(encResult.lfsrSteps ?? []).slice(0, 8).map((st) => (
                    <tr key={st.cycle} className="hover:bg-slate-50">
                      <td className="px-3 py-2.5 font-bold text-slate-900">#{st.cycle + 1}</td>
                      <td className="px-3 py-2.5 text-slate-700">
                        {st.registerBefore.join('')}
                      </td>
                      <td className="px-3 py-2.5 font-semibold text-rose-700">
                        {st.tapsUsed
                          .map((t, i) => `b${t}(${st.tapValues[i]})`)
                          .join(' ⊕ ')}
                      </td>
                      <td className="px-3 py-2.5 font-bold text-rose-800">{st.feedbackBit}</td>
                      <td className="px-3 py-2.5 font-semibold text-emerald-700">
                        {st.registerAfter.join('')}
                      </td>
                      <td className="px-3 py-2.5 font-bold text-sky-700">{st.outputBit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {b0 && (
              <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50 p-4 font-mono text-sm text-slate-800">
                <div>
                  <strong>1-kalit baytini yig‘ish:</strong> 8 ta chiqqan bit ={' '}
                  <span className="font-bold text-sky-800">{b0.keyBits}₂</span> ={' '}
                  {explainPowerOfTwo(b0.keyByte)} ={' '}
                  <strong className="text-sky-900">
                    {b0.keyByte} (0x{b0.keyHex})
                  </strong>
                </div>
                <div className="mt-1.5 font-bold text-amber-800">
                  Shifrlash: {b0.inputBits} ({b0.charDisplay}) ⊕ {b0.keyBits} = {b0.outputBits} (0x{b0.outputHex})
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. RC4 */}
      {algorithm === 'rc4' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
            <h3 className="text-base font-bold text-sky-800">
              B-bosqich: 1) KSA (S-blokni aralashtirish) — N = {rc4CalcSize} uchun barcha qadamlar
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              Boshlang‘ich holat: <code className="font-mono font-semibold text-slate-900">S = [{Array.from({ length: rc4CalcSize }, (_, i) => i).join(', ')}]</code>, <code className="font-mono font-semibold text-slate-900">j = 0</code>. Har qadamda{' '}
              <code className="rounded bg-sky-100 px-1.5 py-0.5 font-mono font-bold text-sky-900">
                j_yangi = (j_oldingi + S[i] + K[i mod L]) mod {rc4CalcSize}
              </code>{' '}
              formulasi bilan <code className="font-mono">j</code> topilib, <code className="font-mono">S[i] ↔ S[j]</code> o‘rin almashadi.
            </p>

            {/* Key ASCII lookup strip */}
            {encResult.rc4KeyBytes && (
              <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3.5">
                <div className="mb-2 text-xs font-bold text-slate-700">
                  Avval kalitingizdagi har bir belgini ASCII (10-lik) raqamga o‘tkazamiz (L = {encResult.rc4KeyBytes.length} bayt):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {encResult.rc4KeyBytes.map((kb, idx) => (
                    <span
                      key={idx}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs font-semibold text-slate-800"
                    >
                      K[{idx}]='{formatPrintableChar(kb)}'→{kb}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4 mb-1 text-xs font-medium text-slate-500 sm:hidden">
              ← Jadvalni chapga/o‘ngga surib ko‘ring →
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-2 sm:mt-4">
              <table className="w-full min-w-[780px] border-collapse text-left font-mono text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="px-3 py-2.5">i</th>
                    <th className="px-3 py-2.5">j = (j_oldingi + S[i] + K[i mod L]) mod {rc4CalcSize}</th>
                    <th className="px-3 py-2.5">Yig‘indi ÷ {rc4CalcSize} → j</th>
                    <th className="px-3 py-2.5">Swap</th>
                    <th className="px-3 py-2.5">Natijaviy S-blok</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(encResult.rc4Steps ?? [])
                    .filter((s) => s.phase === 'KSA')
                    .map((s) => (
                      <tr key={s.stepIndex} className="hover:bg-slate-50">
                        <td className="px-3 py-2.5 font-bold text-emerald-700">i={s.i}</td>
                        <td className="px-3 py-2.5 text-slate-800">
                          (j={s.jBefore}+S[i={s.i}]+K[{s.keyIndex}]) mod {rc4CalcSize} = ({s.jBefore}+{s.sIVal}+{s.keyByteUsed}) mod {rc4CalcSize}
                        </td>
                        <td className="px-3 py-2.5 font-semibold text-rose-700">
                          {s.sumBeforeMod} mod {rc4CalcSize} = <strong>{s.j}</strong> (q:{s.j})
                        </td>
                        <td className="px-3 py-2.5 text-slate-700">
                          S[{s.i}]={s.sIVal}↔S[{s.j}]={s.sJVal}
                        </td>
                        <td className="px-3 py-2.5 font-semibold text-sky-700">[{s.sAfter.join(', ')}]</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
            <h3 className="text-base font-bold text-amber-800">
              V-bosqich: 2) PRGA (Kalit oqimini ajratib olish) qadamlari
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              KSA tugagach, <code className="font-mono font-semibold text-slate-900">i = 0, j = 0</code> dan boshlanadi. Har qadamda:{' '}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono font-bold text-amber-900">
                i=(i+1) mod {rc4CalcSize}; j=(j+S[i]) mod {rc4CalcSize}; Swap; t=(S[i]+S[j]) mod {rc4CalcSize}; Chiqish=S[t]
              </code>
            </p>

            <div className="mt-4 mb-1 text-xs font-medium text-slate-500 sm:hidden">
              ← Jadvalni chapga/o‘ngga surib ko‘ring →
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-2 sm:mt-4">
              <table className="w-full min-w-[780px] border-collapse text-left font-mono text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="px-3 py-2.5">PRGA #</th>
                    <th className="px-3 py-2.5">i va j hisobi</th>
                    <th className="px-3 py-2.5">t = (S[i]+S[j]) mod {rc4CalcSize}</th>
                    <th className="px-3 py-2.5">Chiqish S[t]</th>
                    <th className="px-3 py-2.5">S-blok holati</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(encResult.rc4Steps ?? [])
                    .filter((s) => s.phase === 'PRGA')
                    .slice(0, 9)
                    .map((s, idx) => (
                      <tr key={s.stepIndex} className="hover:bg-slate-50">
                        <td className="px-3 py-2.5 font-bold text-amber-700">#{idx + 1}</td>
                        <td className="px-3 py-2.5 text-slate-800">
                          i=(i={s.iBefore}+1) mod {rc4CalcSize}={s.i}; j=(j={s.jBefore}+S[i={s.i}]) mod {rc4CalcSize}=({s.jBefore}+{s.sIVal}) mod {rc4CalcSize}={s.j}
                        </td>
                        <td className="px-3 py-2.5 text-slate-700">
                          (S[{s.i}]+S[{s.j}]) mod {rc4CalcSize}=({s.sJVal}+{s.sIVal}) mod {rc4CalcSize} = <strong>{s.tIndex}</strong>
                        </td>
                        <td className="px-3 py-2.5 font-bold text-amber-800">
                          S[{s.tIndex}] = {s.generatedKeyByte} ({s.bitsContributed}₂)
                        </td>
                        <td className="px-3 py-2.5 text-slate-500">[{s.sAfter.join(', ')}]</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            {b0 && (
              <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50 p-4 font-mono text-xs text-slate-800 sm:text-sm">
                <strong>1-kalit bayti qanday yig‘ildi (Bayt #0):</strong>{' '}
                {(encResult.rc4Steps ?? [])
                  .filter((s) => s.phase === 'PRGA' && s.byteOutputIndex === 0)
                  .map((s, idx) => `${idx + 1}-qadam: ${s.bitsContributed}₂`)
                  .join(' + ')}{' '}
                = <strong className="text-sky-800">{b0.keyBits}₂</strong> ={' '}
                <strong className="text-sky-900">0x{b0.keyHex} ({b0.keyByte})</strong>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. A5/1 */}
      {algorithm === 'a51' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
            <h3 className="text-base font-bold text-sky-800">
              B-bosqich: A5/1 Registr parametrlari va 186 ta tayyorgarlik sikli
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 font-mono text-sm md:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="font-bold text-slate-900">R1 (19 bit: 0..18)</div>
                <div className="mt-1 text-slate-600">Sinxron bit: R1[8]</div>
                <div className="font-semibold text-rose-700">Taps: R1[13] ⊕ R1[16] ⊕ R1[17] ⊕ R1[18]</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="font-bold text-slate-900">R2 (22 bit: 0..21)</div>
                <div className="mt-1 text-slate-600">Sinxron bit: R2[10]</div>
                <div className="font-semibold text-rose-700">Taps: R2[20] ⊕ R2[21]</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="font-bold text-slate-900">R3 (23 bit: 0..22)</div>
                <div className="mt-1 text-slate-600">Sinxron bit: R3[10]</div>
                <div className="font-semibold text-rose-700">Taps: R3[7] ⊕ R3[20] ⊕ R3[21] ⊕ R3[22]</div>
              </div>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">
              <strong>Boshlang‘ich sikllar hisobi:</strong> Avval 64-bitli seans kaliti 64 takt davomida kiritiladi, keyin 22-bitli kadr raqami ({params.a51Frame}) 22 takt davomida kiritiladi, so‘ngra registrlar 100 marta ko‘pchilik qoidasi bo‘yicha qizdiriladi: <code className="rounded bg-sky-100 px-2 py-0.5 font-mono font-bold text-sky-900">64 + 22 + 100 = 186 takt</code>.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
            <h3 className="text-base font-bold text-emerald-800">
              V-bosqich: 1-bayt (8 ta ishchi takt) uchun Ko‘pchilik (Majority) hisob-kitobi
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Ko‘pchilik formulasi: <code className="font-mono font-bold text-sky-700">Maj(C₁, C₂, C₃) = (C₁ ∧ C₂) ∨ (C₁ ∧ C₃) ∨ (C₂ ∧ C₃)</code>. Qaysi registrda Cᵢ = Maj bo‘lsa, o‘sha siljiydi!
            </p>

            <div className="mt-4 mb-1 text-xs font-medium text-slate-500 sm:hidden">
              ← Jadvalni chapga/o‘ngga surib ko‘ring →
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-2 sm:mt-4">
              <table className="w-full min-w-[720px] border-collapse text-left font-mono text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="px-3 py-2.5">Takt</th>
                    <th className="px-3 py-2.5">C₁, C₂, C₃</th>
                    <th className="px-3 py-2.5">Maj</th>
                    <th className="px-3 py-2.5">Qaysilar siljidi?</th>
                    <th className="px-3 py-2.5">Chiqish XOR: R1 ⊕ R2 ⊕ R3</th>
                    <th className="px-3 py-2.5">Kalit biti</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(encResult.a51Steps ?? []).slice(0, 8).map((st) => (
                    <tr key={st.cycle} className="hover:bg-slate-50">
                      <td className="px-3 py-2.5 font-bold text-slate-900">#{st.cycle + 1}</td>
                      <td className="px-3 py-2.5 text-slate-700">
                        ({st.c1}, {st.c2}, {st.c3})
                      </td>
                      <td className="px-3 py-2.5 font-bold text-sky-700">{st.majority}</td>
                      <td className="px-3 py-2.5 font-semibold">
                        <span className={st.r1Stepped ? 'text-emerald-700' : 'text-slate-400'}>
                          R1:{st.r1Stepped ? '✓' : '⏸'}
                        </span>{' '}
                        <span className={st.r2Stepped ? 'text-emerald-700' : 'text-slate-400'}>
                          R2:{st.r2Stepped ? '✓' : '⏸'}
                        </span>{' '}
                        <span className={st.r3Stepped ? 'text-emerald-700' : 'text-slate-400'}>
                          R3:{st.r3Stepped ? '✓' : '⏸'}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-slate-700">
                        {st.r1Out} ⊕ {st.r2Out} ⊕ {st.r3Out}
                      </td>
                      <td className="px-3 py-2.5 font-bold text-amber-700">{st.keystreamBit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {b0 && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 font-mono text-sm text-slate-800">
                Yig‘ilgan 1-bayt kalit: <strong className="text-sky-800">{b0.keyBits}₂ (0x{b0.keyHex})</strong>{' '}
                → Shifrmatn bayti: {b0.inputBits} ⊕ {b0.keyBits} ={' '}
                <strong className="text-amber-800">{b0.outputBits} (0x{b0.outputHex})</strong>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. CHACHA20 */}
      {algorithm === 'chacha20' && chachaQrDetail && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
            <h3 className="text-base font-bold text-sky-800">
              B-bosqich: Konstantani Little-Endian (teskarilangan bayt) tartibida joylashtirish
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
              ChaCha20 da <code className="font-mono font-bold text-sky-800">"expand 32-byte k"</code> (16 bayt) har 4 baytdan bitta 32-bitli so‘zga Little-Endian tartibida o‘tkaziladi. Masalan, dastlabki 4 ta harf:
            </p>
            <div className="mt-3 rounded-xl border border-slate-200 bg-white p-4 font-mono text-sm text-slate-800">
              <div>
                'e' = 0x65, 'x' = 0x78, 'p' = 0x70, 'a' = 0x61
              </div>
              <div className="mt-1 font-bold text-sky-800">
                Little-Endian birlashma: (0x61 ≪ 24) | (0x70 ≪ 16) | (0x78 ≪ 8) | 0x65 ={' '}
                <strong>0x{hex32(chachaQrDetail.blk.initialMatrix[0])}</strong>
              </div>
            </div>

            <div className="mt-4">
              <div className="mb-2 text-sm font-bold text-slate-800">
                Sizning joriy parametrlaringizdan tuzilgan 4×4 Boshlang‘ich Matritsa (State₀):
              </div>
              <div className="grid grid-cols-2 gap-2.5 font-mono text-sm sm:grid-cols-4">
                {chachaQrDetail.blk.initialMatrix.map((w, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-center shadow-2xs"
                  >
                    <div className="text-xs text-slate-500">S[{idx}]</div>
                    <div className="font-bold text-slate-900">0x{hex32(w)}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
            <h3 className="text-base font-bold text-amber-800">
              V-bosqich: 1-Raund, 1-Quarter-Round QR(0, 4, 8, 12) ning har bir 32-bitli hisob-kitobi
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              20 ta raundda jami <code className="font-mono font-bold text-slate-800">80 ta QR = 320 ta ARX amali</code> bajariladi. Quyida eng birinchi QR ning har bir qo‘shish (<code className="font-mono">+ mod 2³²</code>), XOR (<code className="font-mono">⊕</code>) va bit aylantirish (<code className="font-mono">≪≪</code>) qadami aniq hisoblangan:
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {chachaQrDetail.steps.map((st, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-white p-4 font-mono text-sm shadow-2xs"
                >
                  <div className="font-sans text-sm font-bold text-sky-800">{st.title}</div>
                  <div className="mt-2.5 space-y-1.5 text-xs text-slate-700 sm:text-sm">
                    <div>1) Qo‘shish: {st.addLine}</div>
                    <div>2) XOR: {st.xorLine}</div>
                    <div className="font-bold text-amber-800">3) Aylantirish: {st.rotLine}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
            <h3 className="text-base font-bold text-emerald-900">
              G-bosqich: 20 raund yakuni — State₀ + State₂₀ va Little-Endian bayt chiqarish
            </h3>
            <div className="mt-2 space-y-1.5 font-mono text-sm text-slate-800">
              <div>
                So‘z [0] qo‘shilishi: Z[0] = (0x{hex32(chachaQrDetail.finalWord0.s0)} + 0x
                {hex32(chachaQrDetail.finalWord0.s20)}) mod 2³² ={' '}
                <strong className="text-amber-800">
                  0x{hex32(chachaQrDetail.finalWord0.z0)}
                </strong>
              </div>
              <div className="font-semibold text-sky-800">
                Little-Endian tartibida dastlabki 4 kalit bayti:{' '}
                {bytesToHex(chachaQrDetail.blk.keystreamBytes.slice(0, 4))}
              </div>
              {b0 && (
                <div className="font-bold text-emerald-800">
                  1-harfni shifrlash: 0x{b0.inputHex} ('{b0.charDisplay}') ⊕ 0x{b0.keyHex} ={' '}
                  <strong>0x{b0.outputHex}</strong>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* COMMON STEP FINAL */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
        <div className="flex items-start gap-3">
          <CheckCircle size={24} weight="fill" className="mt-0.5 shrink-0 text-emerald-600" />
          <div className="text-sm leading-relaxed text-slate-800">
            <div className="font-bold text-emerald-900">
              Yakuniy tekshiruv (Deshifrlash isboti):
            </div>
            <div className="mt-1 font-mono">
              Shifrmatn ({bytesToHex(encResult.outputBytes)}) ⊕ Kalit oqimi (
              {bytesToHex(encResult.keystreamBytes)}) ={' '}
              <strong className="text-slate-950">
                "{bytesToText(decResult.outputBytes)}"
              </strong>
            </div>
          </div>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3.5 py-2 font-mono text-xs font-bold text-emerald-800">
          <FunctionIcon size={16} />
          <span>100% Aniq qayta tiklandi</span>
        </div>
      </div>
    </section>
  );
}
