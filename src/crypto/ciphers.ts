import type {
  A51ClockStep,
  AlgorithmId,
  ByteTrace,
  ChaChaBlockTrace,
  ChaChaQuarterRoundTrace,
  CipherMode,
  CipherParams,
  CipherRunResult,
  LfsrClockStep,
  Rc4Step,
} from './types';

// ============================================================================
// 1. MATN, BAYT VA BIT YORDAMCHI FUNKSIYALARI
// ============================================================================

const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: false });

export function textToBytes(text: string): number[] {
  return Array.from(encoder.encode(text));
}

export function bytesToText(bytes: number[]): string {
  return decoder.decode(new Uint8Array(bytes));
}

export function bytesToHex(bytes: number[]): string {
  return bytes.map((b) => b.toString(16).padStart(2, '0').toUpperCase()).join(' ');
}

export function hexToBytes(hex: string): { bytes: number[]; error?: string } {
  const cleaned = hex.replace(/[^0-9a-fA-F]/g, '');
  if (cleaned.length === 0) return { bytes: [] };
  if (cleaned.length % 2 !== 0) {
    return {
      bytes: [],
      error: "Hex kod uzunligi juft bo'lishi kerak (masalan: 4A 2F).",
    };
  }
  const bytes: number[] = [];
  for (let i = 0; i < cleaned.length; i += 2) {
    bytes.push(parseInt(cleaned.slice(i, i + 2), 16));
  }
  return { bytes };
}

export function toBits(byte: number, width = 8): string {
  return (byte >>> 0).toString(2).padStart(width, '0').slice(-width);
}

export function toHexByte(byte: number): string {
  return (byte & 0xff).toString(16).padStart(2, '0').toUpperCase();
}

export function formatPrintableChar(byte: number): string {
  if (byte >= 32 && byte <= 126) {
    if (byte === 32) return '␣';
    return String.fromCharCode(byte);
  }
  return `0x${toHexByte(byte)}`;
}

export function generateRandomKeyString(length = 14): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
  const arr = new Uint8Array(length);
  crypto.getRandomValues(arr);
  return Array.from(arr, (v) => chars[v % chars.length]).join('');
}

export function generateRandomHex(bytes = 6): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, (v) => v.toString(16).padStart(2, '0')).join('');
}

function buildByteTraces(
  inputBytes: number[],
  keystreamBytes: number[],
  outputBytes: number[],
  noteBuilder: (index: number, inputByte: number, keyByte: number, outputByte: number) => string
): ByteTrace[] {
  return inputBytes.map((inB, i) => {
    const keyB = keystreamBytes[i] ?? 0;
    const outB = outputBytes[i] ?? 0;
    return {
      index: i,
      inputByte: inB,
      keyByte: keyB,
      outputByte: outB,
      inputBits: toBits(inB),
      keyBits: toBits(keyB),
      outputBits: toBits(outB),
      inputHex: toHexByte(inB),
      keyHex: toHexByte(keyB),
      outputHex: toHexByte(outB),
      charDisplay: formatPrintableChar(inB),
      outputCharDisplay: formatPrintableChar(outB),
      note: noteBuilder(i, inB, keyB, outB),
    };
  });
}

function computeStreamStats(keystreamBytes: number[]) {
  const totalBytes = keystreamBytes.length;
  if (totalBytes === 0) {
    return {
      totalBytes: 0,
      shannonEntropy: 0,
      zeroBits: 0,
      oneBits: 0,
      hammingWeightRatio: 0,
      uniqueBytes: 0,
    };
  }
  const freq = new Map<number, number>();
  let oneBits = 0;
  for (const b of keystreamBytes) {
    freq.set(b, (freq.get(b) ?? 0) + 1);
    for (let bit = 0; bit < 8; bit++) {
      if ((b >> bit) & 1) oneBits++;
    }
  }
  const totalBits = totalBytes * 8;
  let entropy = 0;
  for (const count of freq.values()) {
    const p = count / totalBytes;
    entropy -= p * Math.log2(p);
  }
  return {
    totalBytes,
    shannonEntropy: Number(entropy.toFixed(3)),
    zeroBits: totalBits - oneBits,
    oneBits,
    hammingWeightRatio: Number(((oneBits / totalBits) * 100).toFixed(1)),
    uniqueBytes: freq.size,
  };
}

// ============================================================================
// 2. VERNAM (ONE-TIME PAD)
// ============================================================================

function runVernam(
  inputBytes: number[],
  mode: CipherMode,
  params: CipherParams
): CipherRunResult {
  const warnings: string[] = [];
  let keyBytes = textToBytes(params.key);

  if (keyBytes.length === 0) {
    keyBytes = [0x5a];
    warnings.push("Kalit bo'sh edi, namuna uchun 0x5A bayti olindi. Haqiqiy kalit kiriting!");
  }

  if (inputBytes.length > keyBytes.length) {
    warnings.push(
      params.vernamRepeatKey
        ? `Diqqat! Kalit uzunligi (${keyBytes.length} bayt) matndan (${inputBytes.length} bayt) qisqa. Kalit takrorlandi — bu One-Time Pad xavfsizligini buzadi.`
        : `Kalit uzunligi (${keyBytes.length} bayt) matndan (${inputBytes.length} bayt) qisqa. Qolgan baytlar 0x00 bilan to'ldirildi.`
    );
  }

  const keystreamBytes: number[] = [];
  const outputBytes: number[] = [];

  for (let i = 0; i < inputBytes.length; i++) {
    const k = params.vernamRepeatKey ? keyBytes[i % keyBytes.length] : (keyBytes[i] ?? 0);
    keystreamBytes.push(k);
    outputBytes.push(inputBytes[i] ^ k);
  }

  const byteTraces = buildByteTraces(
    inputBytes,
    keystreamBytes,
    outputBytes,
    (i, inB, keyB, outB) => {
      const keyIdx = params.vernamRepeatKey ? i % keyBytes.length : i;
      const src =
        !params.vernamRepeatKey && i >= keyBytes.length
          ? "0x00 (kalit tugagan)"
          : `Kalit[${keyIdx}]`;
      return `${src} = 0x${toHexByte(keyB)} bilan XOR: ${inB} ⊕ ${keyB} = ${outB}`;
    }
  );

  return {
    algorithm: 'vernam',
    mode,
    inputBytes,
    keystreamBytes,
    outputBytes,
    byteTraces,
    warnings,
    stats: computeStreamStats(keystreamBytes),
  };
}

// ============================================================================
// 3. LFSR (CHIZIQLI TESKARI ALOQALI SILJITISH REGISTRI)
// ============================================================================

export const LFSR_PRESETS: Record<
  4 | 8 | 16,
  { label: string; width: 4 | 8 | 16; taps: number[]; polynomial: string; maxPeriod: number }
> = {
  4: {
    label: '4-bitli Maksimal LFSR',
    width: 4,
    taps: [4, 3],
    polynomial: 'x⁴ + x³ + 1',
    maxPeriod: 15,
  },
  8: {
    label: '8-bitli Maksimal LFSR',
    width: 8,
    taps: [8, 6, 5, 4],
    polynomial: 'x⁸ + x⁶ + x⁵ + x⁴ + 1',
    maxPeriod: 255,
  },
  16: {
    label: '16-bitli Maksimal LFSR',
    width: 16,
    taps: [16, 14, 13, 11],
    polynomial: 'x¹⁶ + x¹⁴ + x¹³ + x¹¹ + 1',
    maxPeriod: 65535,
  },
};

function parseLfsrSeed(seedStr: string, width: number, fallbackKey: string) {
  const cleaned = seedStr.replace(/[^01]/g, '');
  if (cleaned.length === 0) {
    const bytes = textToBytes(fallbackKey || 'LFSR');
    const bits: number[] = [];
    for (let i = 0; i < width; i++) {
      const b = bytes[i % bytes.length];
      bits.push((b >> (7 - (i % 8))) & 1);
    }
    if (!bits.includes(1)) bits[width - 1] = 1;
    return { bits, wasAllZero: false };
  }
  const padded = cleaned.padStart(width, '0').slice(-width);
  const bits: number[] = Array.from(padded, (c): number => (c === '1' ? 1 : 0));
  if (!bits.includes(1)) {
    bits[width - 1] = 1;
    return { bits, wasAllZero: true };
  }
  return { bits, wasAllZero: false };
}

function runLfsr(
  inputBytes: number[],
  mode: CipherMode,
  params: CipherParams
): CipherRunResult {
  const width = params.lfsrWidth;
  const warnings: string[] = [];
  const { bits: initialReg, wasAllZero } = parseLfsrSeed(params.lfsrSeed, width, params.key);

  if (wasAllZero) {
    warnings.push(
      "LFSR registrining barcha bitlari 0 bo'lishi mumkin emas. Oxirgi bit avtomatik 1 qilindi."
    );
  }

  const taps = (params.lfsrTaps.length > 0 ? params.lfsrTaps : LFSR_PRESETS[width].taps)
    .filter((t) => t >= 1 && t <= width)
    .sort((a, b) => a - b);
  if (taps.length === 0) taps.push(width);

  const reg = [...initialReg];
  const lfsrSteps: LfsrClockStep[] = [];
  const keystreamBytes: number[] = [];
  const outputBytes: number[] = [];

  let cycle = 0;
  for (let byteIdx = 0; byteIdx < inputBytes.length; byteIdx++) {
    let keyByte = 0;
    for (let bitIdx = 0; bitIdx < 8; bitIdx++) {
      const registerBefore = [...reg];
      const tapValues = taps.map((t) => registerBefore[t - 1]);
      const feedbackBit = tapValues.reduce((acc, v) => acc ^ v, 0);
      const outputBit = registerBefore[width - 1];
      const registerAfter = [feedbackBit, ...registerBefore.slice(0, width - 1)];

      for (let k = 0; k < width; k++) reg[k] = registerAfter[k];
      keyByte = (keyByte << 1) | outputBit;

      if (cycle < 512) {
        lfsrSteps.push({
          cycle,
          byteIndex: byteIdx,
          bitIndexInByte: bitIdx,
          registerBefore,
          registerAfter,
          tapsUsed: taps,
          tapValues,
          feedbackBit,
          outputBit,
        });
      }
      cycle++;
    }
    keystreamBytes.push(keyByte);
    outputBytes.push(inputBytes[byteIdx] ^ keyByte);
  }

  if (width === 4 && inputBytes.length > 2) {
    warnings.push(
      "4-bitli LFSR maksimal davri faqat 15 bit (< 2 bayt), shuning uchun kalit oqimi tez takrorlanadi."
    );
  }

  const byteTraces = buildByteTraces(
    inputBytes,
    keystreamBytes,
    outputBytes,
    (i, _inB, keyB) =>
      `8 ta LFSR takt natijasi (${i * 8 + 1}..${(i + 1) * 8}-taktlar) → Kalit bayti 0x${toHexByte(keyB)}`
  );

  return {
    algorithm: 'lfsr',
    mode,
    inputBytes,
    keystreamBytes,
    outputBytes,
    byteTraces,
    warnings,
    stats: computeStreamStats(keystreamBytes),
    lfsrSteps,
  };
}

// ============================================================================
// 4. RC4 (RIVEST CIPHER 4)
// ============================================================================

function runRc4(
  inputBytes: number[],
  mode: CipherMode,
  params: CipherParams
): CipherRunResult {
  const N = params.rc4SboxSize || 256;
  const warnings: string[] = [];
  let keyBytes = textToBytes(params.key);

  if (keyBytes.length === 0) {
    keyBytes = [0x4b, 0x45, 0x59];
    warnings.push("Kalit bo'sh bo'lgani uchun standart 'KEY' kaliti olindi.");
  }

  warnings.push(
    N < 256
      ? `O'quv rejimi faol: S-blok o'lchami N = ${N} (haqiqiy RC4 da N = 256).`
      : "Tarixiy eslatma: RC4 (1987) statistik og'ishlar sababli zamonaviy TLS da tavsiya etilmaydi."
  );

  const S = Array.from({ length: N }, (_, idx) => idx);
  const rc4Steps: Rc4Step[] = [];

  // KSA (record all N steps so total iteration count = N + PRGA_steps is 100% exact)
  let j = 0;
  for (let i = 0; i < N; i++) {
    const sBefore = N <= 16 ? [...S] : [];
    const jBefore = j;
    const keyIndex = i % keyBytes.length;
    const kVal = keyBytes[keyIndex];
    const keyChar = formatPrintableChar(kVal);
    const sIVal = S[i];
    const sumBeforeMod = jBefore + sIVal + kVal;
    const modQuotient = Math.floor(sumBeforeMod / N);
    j = sumBeforeMod % N;
    const sJVal = S[j];

    const tmp = S[i];
    S[i] = S[j];
    S[j] = tmp;

    rc4Steps.push({
      stepIndex: rc4Steps.length,
      phase: 'KSA',
      nSize: N,
      iBefore: i,
      jBefore,
      i,
      j,
      sIVal,
      sJVal,
      sumBeforeMod,
      modQuotient,
      sBefore,
      sAfter: [...S],
      swapped: [i, j],
      keyIndex,
      keyChar,
      keyByteUsed: kVal,
      formulaText: `j = (j=${jBefore} + S[i=${i}] + K[${keyIndex}]) mod ${N} = (${jBefore} + ${sIVal} + ${kVal}) mod ${N} = ${sumBeforeMod} mod ${N} = ${j}`,
    });
  }

  // PRGA
  let pi = 0;
  let pj = 0;
  const keystreamBytes: number[] = [];
  const outputBytes: number[] = [];

  const runPrgaStep = () => {
    const sBefore = N <= 16 ? [...S] : [];
    const iBefore = pi;
    const jBefore = pj;
    pi = (pi + 1) % N;
    const sIVal = S[pi];
    const sumBeforeMod = jBefore + sIVal;
    const modQuotient = Math.floor(sumBeforeMod / N);
    pj = sumBeforeMod % N;
    const sJVal = S[pj];

    const tmp = S[pi];
    S[pi] = S[pj];
    S[pj] = tmp;

    // After Swap, S[pi] holds sJVal and S[pj] holds sIVal
    const sumT = S[pi] + S[pj];
    const tQuotient = Math.floor(sumT / N);
    const t = sumT % N;
    const val = S[t];

    return {
      iBefore,
      jBefore,
      i: pi,
      j: pj,
      sIVal,
      sJVal,
      sumBeforeMod,
      modQuotient,
      sBefore,
      sAfter: [...S],
      swapped: [pi, pj] as [number, number],
      sumT,
      tQuotient,
      tIndex: t,
      val,
    };
  };

  for (let idx = 0; idx < inputBytes.length; idx++) {
    let keyByte = 0;
    if (N === 256) {
      const r = runPrgaStep();
      keyByte = r.val;
      rc4Steps.push({
        stepIndex: rc4Steps.length,
        phase: 'PRGA',
        nSize: N,
        ...r,
        generatedKeyByte: r.val,
        prgaSubStep: 0,
        prgaSubTotal: 1,
        bitsContributed: toBits(r.val, 8),
        assembledByteVal: keyByte,
        byteOutputIndex: idx,
        formulaText: `i=(${r.iBefore}+1) mod 256=${r.i}; j=(j=${r.jBefore}+S[i=${r.i}]) mod 256=(${r.jBefore}+${r.sIVal}) mod 256=${r.j} → S[t=${r.tIndex}]=${r.val}`,
      });
    } else if (N === 16) {
      const r0 = runPrgaStep();
      const r1 = runPrgaStep();
      keyByte = ((r0.val & 0x0f) << 4) | (r1.val & 0x0f);
      [r0, r1].forEach((r, nib) => {
        rc4Steps.push({
          stepIndex: rc4Steps.length,
          phase: 'PRGA',
          nSize: N,
          ...r,
          generatedKeyByte: r.val,
          prgaSubStep: nib,
          prgaSubTotal: 2,
          bitsContributed: toBits(r.val, 4),
          assembledByteVal: keyByte,
          byteOutputIndex: idx,
          formulaText: `j=(j=${r.jBefore}+S[i=${r.i}]) mod 16=(${r.jBefore}+${r.sIVal}) mod 16=${r.j} → S[t=${r.tIndex}]=${r.val}`,
        });
      });
    } else {
      // N === 8: 3 bits + 3 bits + 2 bits = exact 8-bit keystream byte (zero bits dropped)
      const r0 = runPrgaStep();
      const r1 = runPrgaStep();
      const r2 = runPrgaStep();
      keyByte = ((r0.val & 0x07) << 5) | ((r1.val & 0x07) << 2) | (r2.val & 0x03);
      [r0, r1, r2].forEach((r, subIdx) => {
        rc4Steps.push({
          stepIndex: rc4Steps.length,
          phase: 'PRGA',
          nSize: N,
          ...r,
          generatedKeyByte: r.val,
          prgaSubStep: subIdx,
          prgaSubTotal: 3,
          bitsContributed: subIdx < 2 ? toBits(r.val, 3) : toBits(r.val & 0x03, 2),
          assembledByteVal: keyByte,
          byteOutputIndex: idx,
          formulaText: `j=(j=${r.jBefore}+S[i=${r.i}]) mod 8=(${r.jBefore}+${r.sIVal}) mod 8=${r.j} → S[t=${r.tIndex}]=${r.val}`,
        });
      });
    }

    keystreamBytes.push(keyByte);
    outputBytes.push(inputBytes[idx] ^ keyByte);
  }

  const byteTraces = buildByteTraces(
    inputBytes,
    keystreamBytes,
    outputBytes,
    (i, _inB, keyB) => `PRGA #${i}: S-blokdan olingan kalit bayti = 0x${toHexByte(keyB)}`
  );

  return {
    algorithm: 'rc4',
    mode,
    inputBytes,
    keystreamBytes,
    outputBytes,
    byteTraces,
    warnings,
    stats: computeStreamStats(keystreamBytes),
    rc4Steps,
    rc4SboxSize: N,
    rc4KeyBytes: keyBytes,
  };
}

// ============================================================================
// 5. A5/1 (GSM MOBIL ALOQA SHIFRI)
// ============================================================================

const R1_LEN = 19;
const R2_LEN = 22;
const R3_LEN = 23;
const R1_CLK = 8;
const R2_CLK = 10;
const R3_CLK = 10;
const R1_TAPS = [13, 16, 17, 18];
const R2_TAPS = [20, 21];
const R3_TAPS = [7, 20, 21, 22];

function shiftA51Register(reg: number[], taps: number[], extraBit = 0): void {
  let fb = extraBit;
  for (const t of taps) fb ^= reg[t];
  for (let i = reg.length - 1; i > 0; i--) reg[i] = reg[i - 1];
  reg[0] = fb;
}

function majority(a: number, b: number, c: number): number {
  return (a & b) | (a & c) | (b & c);
}

function runA51(
  inputBytes: number[],
  mode: CipherMode,
  params: CipherParams
): CipherRunResult {
  const warnings: string[] = [];
  const rawKey = textToBytes(params.key || 'GSM-A51');
  const keyBits: number[] = [];
  for (let i = 0; i < 64; i++) {
    keyBits.push((rawKey[i % rawKey.length] >> (i % 8)) & 1);
  }

  const frame = Math.max(0, Math.floor(params.a51Frame || 0)) & 0x3fffff;
  const r1: number[] = new Array<number>(R1_LEN).fill(0);
  const r2: number[] = new Array<number>(R2_LEN).fill(0);
  const r3: number[] = new Array<number>(R3_LEN).fill(0);

  for (let i = 0; i < 64; i++) {
    shiftA51Register(r1, R1_TAPS, keyBits[i]);
    shiftA51Register(r2, R2_TAPS, keyBits[i]);
    shiftA51Register(r3, R3_TAPS, keyBits[i]);
  }
  for (let i = 0; i < 22; i++) {
    const fb = (frame >> i) & 1;
    shiftA51Register(r1, R1_TAPS, fb);
    shiftA51Register(r2, R2_TAPS, fb);
    shiftA51Register(r3, R3_TAPS, fb);
  }
  if (!r1.includes(1) && !r2.includes(1) && !r3.includes(1)) {
    r1[0] = 1;
    r2[0] = 1;
    r3[0] = 1;
  }
  for (let i = 0; i < 100; i++) {
    const m = majority(r1[R1_CLK], r2[R2_CLK], r3[R3_CLK]);
    if (r1[R1_CLK] === m) shiftA51Register(r1, R1_TAPS);
    if (r2[R2_CLK] === m) shiftA51Register(r2, R2_TAPS);
    if (r3[R3_CLK] === m) shiftA51Register(r3, R3_TAPS);
  }

  const a51Steps: A51ClockStep[] = [];
  const keystreamBytes: number[] = [];
  const outputBytes: number[] = [];
  let cycle = 0;

  for (let byteIdx = 0; byteIdx < inputBytes.length; byteIdx++) {
    let keyByte = 0;
    for (let bitIdx = 0; bitIdx < 8; bitIdx++) {
      const r1Before = cycle < 256 ? [...r1] : [];
      const r2Before = cycle < 256 ? [...r2] : [];
      const r3Before = cycle < 256 ? [...r3] : [];

      const c1 = r1[R1_CLK];
      const c2 = r2[R2_CLK];
      const c3 = r3[R3_CLK];
      const m = majority(c1, c2, c3);

      const r1Stepped = c1 === m;
      const r2Stepped = c2 === m;
      const r3Stepped = c3 === m;

      if (r1Stepped) shiftA51Register(r1, R1_TAPS);
      if (r2Stepped) shiftA51Register(r2, R2_TAPS);
      if (r3Stepped) shiftA51Register(r3, R3_TAPS);

      const r1Out = r1[R1_LEN - 1];
      const r2Out = r2[R2_LEN - 1];
      const r3Out = r3[R3_LEN - 1];
      const ksBit = r1Out ^ r2Out ^ r3Out;

      keyByte = (keyByte << 1) | ksBit;

      if (cycle < 256) {
        a51Steps.push({
          cycle,
          byteIndex: byteIdx,
          bitIndexInByte: bitIdx,
          r1Before,
          r2Before,
          r3Before,
          r1After: [...r1],
          r2After: [...r2],
          r3After: [...r3],
          c1,
          c2,
          c3,
          majority: m,
          r1Stepped,
          r2Stepped,
          r3Stepped,
          r1Out,
          r2Out,
          r3Out,
          keystreamBit: ksBit,
        });
      }
      cycle++;
    }
    keystreamBytes.push(keyByte);
    outputBytes.push(inputBytes[byteIdx] ^ keyByte);
  }

  warnings.push(
    "Tarixiy ma'lumot: A5/1 (2G GSM) hozirda zamonaviy shifrlar bilan almashtirilgan."
  );

  const byteTraces = buildByteTraces(
    inputBytes,
    keystreamBytes,
    outputBytes,
    (i, _inB, keyB) => `A5/1 (Kadr #${frame}): 8 ta ko'pchilik takti → 0x${toHexByte(keyB)} (bayt #${i})`
  );

  return {
    algorithm: 'a51',
    mode,
    inputBytes,
    keystreamBytes,
    outputBytes,
    byteTraces,
    warnings,
    stats: computeStreamStats(keystreamBytes),
    a51Steps,
  };
}

// ============================================================================
// 6. CHACHA20 (RFC 8439 ZAMONAVIY STANDART)
// ============================================================================

const CHACHA_CONSTANTS = [0x61707865, 0x3320646e, 0x79622d32, 0x6b206574];
const COLUMN_QRS: [number, number, number, number][] = [
  [0, 4, 8, 12],
  [1, 5, 9, 13],
  [2, 6, 10, 14],
  [3, 7, 11, 15],
];
const DIAGONAL_QRS: [number, number, number, number][] = [
  [0, 5, 10, 15],
  [1, 6, 11, 12],
  [2, 7, 8, 13],
  [3, 4, 9, 14],
];

function rotl32(v: number, c: number): number {
  return ((v << c) | (v >>> (32 - c))) >>> 0;
}

function toHex32(v: number): string {
  return (v >>> 0).toString(16).padStart(8, '0').toUpperCase();
}

function bytesToLeUint32Array(bytes: number[], count: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    const o = i * 4;
    out.push(
      ((bytes[o] ?? 0) |
        ((bytes[o + 1] ?? 0) << 8) |
        ((bytes[o + 2] ?? 0) << 16) |
        ((bytes[o + 3] ?? 0) << 24)) >>>
        0
    );
  }
  return out;
}

function uint32ToLeBytes(words: number[]): number[] {
  const out: number[] = [];
  for (const w of words) {
    out.push(w & 0xff, (w >>> 8) & 0xff, (w >>> 16) & 0xff, (w >>> 24) & 0xff);
  }
  return out;
}

function quarterRound(
  state: number[],
  a: number,
  b: number,
  c: number,
  d: number,
  recordArx: boolean
): ChaChaQuarterRoundTrace['arxSteps'] {
  const arx: ChaChaQuarterRoundTrace['arxSteps'] = [];

  state[a] = (state[a] + state[b]) >>> 0;
  state[d] = rotl32(state[d] ^ state[a], 16);
  if (recordArx) {
    arx.push({
      label: '1-qadam: a += b; d ^= a; d <<<= 16',
      op: `S[${a}] = 0x${toHex32(state[a])}, S[${d}] = 0x${toHex32(state[d])}`,
      resultHex: toHex32(state[d]),
    });
  }

  state[c] = (state[c] + state[d]) >>> 0;
  state[b] = rotl32(state[b] ^ state[c], 12);
  if (recordArx) {
    arx.push({
      label: '2-qadam: c += d; b ^= c; b <<<= 12',
      op: `S[${c}] = 0x${toHex32(state[c])}, S[${b}] = 0x${toHex32(state[b])}`,
      resultHex: toHex32(state[b]),
    });
  }

  state[a] = (state[a] + state[b]) >>> 0;
  state[d] = rotl32(state[d] ^ state[a], 8);
  if (recordArx) {
    arx.push({
      label: '3-qadam: a += b; d ^= a; d <<<= 8',
      op: `S[${a}] = 0x${toHex32(state[a])}, S[${d}] = 0x${toHex32(state[d])}`,
      resultHex: toHex32(state[d]),
    });
  }

  state[c] = (state[c] + state[d]) >>> 0;
  state[b] = rotl32(state[b] ^ state[c], 7);
  if (recordArx) {
    arx.push({
      label: '4-qadam: c += d; b ^= c; b <<<= 7',
      op: `S[${c}] = 0x${toHex32(state[c])}, S[${b}] = 0x${toHex32(state[b])}`,
      resultHex: toHex32(state[b]),
    });
  }

  return arx;
}

function computeChaChaBlock(
  keyBytes32: number[],
  nonceBytes12: number[],
  counter: number,
  blockIndex: number,
  captureDetails: boolean
): ChaChaBlockTrace {
  const initialMatrix = [
    ...CHACHA_CONSTANTS,
    ...bytesToLeUint32Array(keyBytes32, 8),
    counter >>> 0,
    ...bytesToLeUint32Array(nonceBytes12, 3),
  ];
  const working = [...initialMatrix];
  const roundSnapshots: number[][] = [captureDetails ? [...working] : []];
  const quarterRounds: ChaChaQuarterRoundTrace[] = [];

  for (let doubleRound = 0; doubleRound < 10; doubleRound++) {
    const oddRound = doubleRound * 2 + 1;
    for (let q = 0; q < 4; q++) {
      const [a, b, c, d] = COLUMN_QRS[q];
      const before = captureDetails ? [...working] : [];
      const arxSteps = quarterRound(working, a, b, c, d, captureDetails);
      if (captureDetails) {
        quarterRounds.push({
          roundIndex: oddRound,
          qrIndex: q,
          indices: [a, b, c, d],
          stateBefore: before,
          stateAfter: [...working],
          arxSteps,
        });
      }
    }
    if (captureDetails) roundSnapshots.push([...working]);

    const evenRound = doubleRound * 2 + 2;
    for (let q = 0; q < 4; q++) {
      const [a, b, c, d] = DIAGONAL_QRS[q];
      const before = captureDetails ? [...working] : [];
      const arxSteps = quarterRound(working, a, b, c, d, captureDetails);
      if (captureDetails) {
        quarterRounds.push({
          roundIndex: evenRound,
          qrIndex: q,
          indices: [a, b, c, d],
          stateBefore: before,
          stateAfter: [...working],
          arxSteps,
        });
      }
    }
    if (captureDetails) roundSnapshots.push([...working]);
  }

  const finalAddedMatrix = working.map((w, i) => (w + initialMatrix[i]) >>> 0);
  return {
    blockIndex,
    counter: counter >>> 0,
    initialMatrix,
    roundSnapshots,
    quarterRounds,
    finalAddedMatrix,
    keystreamBytes: uint32ToLeBytes(finalAddedMatrix),
  };
}

function runChaCha20(
  inputBytes: number[],
  mode: CipherMode,
  params: CipherParams
): CipherRunResult {
  const warnings: string[] = [];
  const rawKey = textToBytes(params.key);
  const keyBytes32 = new Array<number>(32).fill(0);
  for (let i = 0; i < Math.min(32, rawKey.length); i++) keyBytes32[i] = rawKey[i];
  if (rawKey.length < 32) {
    warnings.push(
      `Kalit ${rawKey.length} bayt kiritildi; standart bo'yicha 32 bayt (256 bit) ga nollar bilan to'ldirildi.`
    );
  }

  const rawNonce = textToBytes(params.chachaNonce);
  const nonceBytes12 = new Array<number>(12).fill(0);
  for (let i = 0; i < Math.min(12, rawNonce.length); i++) nonceBytes12[i] = rawNonce[i];

  const baseCounter = Math.max(0, Math.floor(params.chachaCounter || 0));
  const numBlocks = Math.max(1, Math.ceil(inputBytes.length / 64));
  const chachaBlocks: ChaChaBlockTrace[] = [];
  const fullKeystream: number[] = [];

  for (let b = 0; b < numBlocks; b++) {
    const blockTrace = computeChaChaBlock(keyBytes32, nonceBytes12, baseCounter + b, b, b === 0);
    chachaBlocks.push(blockTrace);
    fullKeystream.push(...blockTrace.keystreamBytes);
  }

  const keystreamBytes = fullKeystream.slice(0, inputBytes.length);
  const outputBytes = inputBytes.map((b, i) => b ^ keystreamBytes[i]);

  const byteTraces = buildByteTraces(
    inputBytes,
    keystreamBytes,
    outputBytes,
    (i, _inB, keyB) => {
      const blk = Math.floor(i / 64);
      return `ChaCha20 Blok #${blk} (Counter=${baseCounter + blk}), Bayt [${i % 64}] → 0x${toHexByte(keyB)}`;
    }
  );

  return {
    algorithm: 'chacha20',
    mode,
    inputBytes,
    keystreamBytes,
    outputBytes,
    byteTraces,
    warnings,
    stats: computeStreamStats(keystreamBytes),
    chachaBlocks,
  };
}

// ============================================================================
// 7. YAGONA IJROCHI FUNKSIYA VA STANDART PARAMETRLAR
// ============================================================================

export function executeStreamCipher(
  algorithm: AlgorithmId,
  inputBytes: number[],
  mode: CipherMode,
  params: CipherParams
): CipherRunResult {
  switch (algorithm) {
    case 'vernam':
      return runVernam(inputBytes, mode, params);
    case 'lfsr':
      return runLfsr(inputBytes, mode, params);
    case 'rc4':
      return runRc4(inputBytes, mode, params);
    case 'a51':
      return runA51(inputBytes, mode, params);
    case 'chacha20':
      return runChaCha20(inputBytes, mode, params);
  }
}

export const DEFAULT_PARAMS: CipherParams = {
  key: 'OqimliShifr2026!',
  vernamRepeatKey: true,
  lfsrWidth: 8,
  lfsrSeed: '10110101',
  lfsrTaps: [8, 6, 5, 4],
  rc4SboxSize: 16,
  a51Frame: 1337,
  chachaNonce: 'nonce-uz-01',
  chachaCounter: 1,
};
