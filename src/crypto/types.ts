export type AlgorithmId = 'vernam' | 'lfsr' | 'rc4' | 'a51' | 'chacha20';

export type CipherMode = 'encrypt' | 'decrypt';

export type DataFormat = 'text' | 'hex';

export interface CipherParams {
  key: string;
  vernamRepeatKey: boolean;
  lfsrWidth: 4 | 8 | 16;
  lfsrSeed: string;
  lfsrTaps: number[];
  rc4SboxSize: 8 | 16 | 256;
  a51Frame: number;
  chachaNonce: string;
  chachaCounter: number;
}

export interface ByteTrace {
  index: number;
  inputByte: number;
  keyByte: number;
  outputByte: number;
  inputBits: string;
  keyBits: string;
  outputBits: string;
  inputHex: string;
  keyHex: string;
  outputHex: string;
  charDisplay: string;
  outputCharDisplay: string;
  note: string;
}

export interface LfsrClockStep {
  cycle: number;
  byteIndex: number;
  bitIndexInByte: number;
  registerBefore: number[];
  registerAfter: number[];
  tapsUsed: number[];
  tapValues: number[];
  feedbackBit: number;
  outputBit: number;
}

export interface Rc4Step {
  stepIndex: number;
  phase: 'KSA' | 'PRGA';
  nSize: number;
  iBefore: number;
  jBefore: number;
  i: number;
  j: number;
  sIVal: number;
  sJVal: number;
  sumBeforeMod: number;
  modQuotient: number;
  sBefore: number[];
  sAfter: number[];
  swapped: [number, number];
  keyIndex?: number;
  keyChar?: string;
  keyByteUsed?: number;
  sumT?: number;
  tQuotient?: number;
  tIndex?: number;
  generatedKeyByte?: number;
  prgaSubStep?: number;
  prgaSubTotal?: number;
  bitsContributed?: string;
  assembledByteVal?: number;
  byteOutputIndex?: number;
  formulaText: string;
}

export interface A51ClockStep {
  cycle: number;
  byteIndex: number;
  bitIndexInByte: number;
  r1Before: number[];
  r2Before: number[];
  r3Before: number[];
  r1After: number[];
  r2After: number[];
  r3After: number[];
  c1: number;
  c2: number;
  c3: number;
  majority: number;
  r1Stepped: boolean;
  r2Stepped: boolean;
  r3Stepped: boolean;
  r1Out: number;
  r2Out: number;
  r3Out: number;
  keystreamBit: number;
}

export interface ChaChaQuarterRoundTrace {
  roundIndex: number;
  qrIndex: number;
  indices: [number, number, number, number];
  stateBefore: number[];
  stateAfter: number[];
  arxSteps: {
    label: string;
    op: string;
    resultHex: string;
  }[];
}

export interface ChaChaBlockTrace {
  blockIndex: number;
  counter: number;
  initialMatrix: number[];
  roundSnapshots: number[][];
  quarterRounds: ChaChaQuarterRoundTrace[];
  finalAddedMatrix: number[];
  keystreamBytes: number[];
}

export interface CipherRunResult {
  algorithm: AlgorithmId;
  mode: CipherMode;
  inputBytes: number[];
  keystreamBytes: number[];
  outputBytes: number[];
  byteTraces: ByteTrace[];
  warnings: string[];
  stats: {
    totalBytes: number;
    shannonEntropy: number;
    zeroBits: number;
    oneBits: number;
    hammingWeightRatio: number;
    uniqueBytes: number;
  };
  lfsrSteps?: LfsrClockStep[];
  rc4Steps?: Rc4Step[];
  rc4SboxSize?: number;
  rc4KeyBytes?: number[];
  a51Steps?: A51ClockStep[];
  chachaBlocks?: ChaChaBlockTrace[];
}
