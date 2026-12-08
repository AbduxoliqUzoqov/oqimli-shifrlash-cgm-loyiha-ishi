import {
  ArrowsLeftRight,
  Check,
  Copy,
  DiceFive,
  Eye,
  Info,
  LockKey,
  LockOpen,
  Sliders,
  WarningCircle,
} from '@phosphor-icons/react';
import { useState } from 'react';
import {
  bytesToHex,
  bytesToText,
  generateRandomHex,
  generateRandomKeyString,
  LFSR_PRESETS,
  toBits,
} from '../crypto/ciphers';
import { ALGORITHMS, ALGORITHM_ORDER } from '../crypto/theory';
import type {
  AlgorithmId,
  CipherMode,
  CipherParams,
  CipherRunResult,
  DataFormat,
} from '../crypto/types';

interface CipherPageProps {
  algorithm: AlgorithmId;
  onSelectAlgorithm: (id: AlgorithmId) => void;
  mode: CipherMode;
  onModeChange: (mode: CipherMode) => void;
  inputFormat: DataFormat;
  onInputFormatChange: (fmt: DataFormat) => void;
  inputText: string;
  onInputTextChange: (val: string) => void;
  inputError?: string;
  params: CipherParams;
  onParamsChange: (next: CipherParams) => void;
  result: CipherRunResult;
  onOpenVisualizer: () => void;
  onSwapOutputToInput: () => void;
}

const SAMPLE_TEXTS = [
  { label: 'Abduxoliq', value: 'Abduxoliq' },
  { label: 'Mening ismim Abduxoliq', value: 'Mening ismim Abduxoliq' },
  { label: 'Salom, Dunyo!', value: 'Salom, Dunyo!' },
];

export function CipherPage({
  algorithm,
  onSelectAlgorithm,
  mode,
  onModeChange,
  inputFormat,
  onInputFormatChange,
  inputText,
  onInputTextChange,
  inputError,
  params,
  onParamsChange,
  result,
  onOpenVisualizer,
  onSwapOutputToInput,
}: CipherPageProps) {
  const [outputTab, setOutputTab] = useState<'hex' | 'text' | 'bin'>(
    mode === 'encrypt' ? 'hex' : 'text'
  );
  const [copied, setCopied] = useState(false);

  const meta = ALGORITHMS[algorithm];

  const outputText = bytesToText(result.outputBytes);
  const outputHex = bytesToHex(result.outputBytes);
  const outputBin = result.outputBytes.map((b) => toBits(b)).join(' ');

  const currentOutputValue =
    outputTab === 'hex' ? outputHex : outputTab === 'text' ? outputText : outputBin;

  const handleCopy = () => {
    if (!currentOutputValue) return;
    navigator.clipboard.writeText(currentOutputValue);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleModeSwitch = (nextMode: CipherMode) => {
    onModeChange(nextMode);
    setOutputTab(nextMode === 'encrypt' ? 'hex' : 'text');
  };

  const toggleTap = (tapPos: number) => {
    const exists = params.lfsrTaps.includes(tapPos);
    const nextTaps = exists
      ? params.lfsrTaps.filter((t) => t !== tapPos)
      : [...params.lfsrTaps, tapPos].sort((a, b) => a - b);
    if (nextTaps.length === 0) return;
    onParamsChange({ ...params, lfsrTaps: nextTaps });
  };

  return (
    <div className="space-y-6">
      {/* Step 1: Select Algorithm */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-block rounded-md bg-sky-100 px-2.5 py-1 font-mono text-xs font-bold text-sky-800">
              1-qadam
            </span>
            <h1 className="mt-1.5 text-xl font-bold text-slate-900 sm:text-2xl">
              Shifrlash algoritmini tanlang
            </h1>
          </div>
          <span className="text-sm font-medium text-slate-500">
            Har bir algoritm kalit oqimini o‘zicha usulda yaratadi
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {ALGORITHM_ORDER.map((id) => {
            const item = ALGORITHMS[id];
            const active = id === algorithm;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectAlgorithm(id)}
                className={`flex flex-col justify-between rounded-xl border p-4 text-left transition ${
                  active
                    ? 'border-sky-500 bg-sky-50/80 ring-2 ring-sky-500/25'
                    : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-bold text-slate-900">{item.shortName}</span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                      active ? 'bg-sky-600 text-white' : 'bg-slate-200/80 text-slate-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                  {item.tagline}
                </p>
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex items-start gap-3 rounded-xl border border-sky-200 bg-sky-50/70 p-4 text-sm leading-relaxed text-slate-700">
          <Info size={20} className="mt-0.5 shrink-0 text-sky-600" />
          <div>
            <strong className="text-slate-900">{meta.shortName} qanday ishlaydi?</strong>{' '}
            {meta.analogy}
          </div>
        </div>
      </section>

      {/* Step 2 & 3 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Step 2: Parameters */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:col-span-5">
          <div className="mb-4">
            <span className="inline-block rounded-md bg-sky-100 px-2.5 py-1 font-mono text-xs font-bold text-sky-800">
              2-qadam
            </span>
            <div className="mt-1.5 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
                <Sliders size={21} className="text-sky-600" />
                <span>Sozlamalar</span>
              </h2>
              <span className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 font-mono text-xs font-semibold text-slate-700">
                {meta.keySizeLabel}
              </span>
            </div>
          </div>

          <div className="mb-5">
            <div className="mb-1.5 text-sm font-semibold text-slate-700">Amalni tanlang:</div>
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => handleModeSwitch('encrypt')}
                className={`inline-flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-bold transition ${
                  mode === 'encrypt'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LockKey size={17} weight="bold" />
                <span>Shifrlash</span>
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('decrypt')}
                className={`inline-flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-bold transition ${
                  mode === 'decrypt'
                    ? 'bg-amber-500 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LockOpen size={17} weight="bold" />
                <span>Deshifrlash</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="cipher-secret-key" className="text-sm font-bold text-slate-800">
                  Maxfiy Kalit (Key)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    onParamsChange({ ...params, key: generateRandomKeyString(14) })
                  }
                  className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:text-sky-700"
                >
                  <DiceFive size={17} />
                  <span>Tasodifiy kalit yaratish</span>
                </button>
              </div>
              <input
                id="cipher-secret-key"
                name="cipher-secret-key"
                type="text"
                value={params.key}
                onChange={(e) => onParamsChange({ ...params, key: e.target.value })}
                placeholder="Masalan: MaxfiyKalit2026"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 font-mono text-base text-slate-900 outline-none transition focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/20"
              />
              <p className="mt-1.5 text-xs text-slate-500">
                Kalit — matnni qulflaydigan va faqat siz biladigan maxfiy so‘z.
              </p>
            </div>

            {algorithm === 'vernam' && (
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div>
                  <div className="text-sm font-bold text-slate-800">
                    Qisqa kalitni takrorlab borish
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    Agar kalit matndan qisqa bo‘lsa, boshidan takrorlanadi.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={params.vernamRepeatKey}
                  onChange={(e) =>
                    onParamsChange({ ...params, vernamRepeatKey: e.target.checked })
                  }
                  className="h-5 w-5 accent-sky-600"
                />
              </label>
            )}

            {algorithm === 'lfsr' && (
              <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div>
                  <div className="mb-1.5 text-sm font-bold text-slate-800">
                    Registr uzunligi (Kataklar soni):
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {([4, 8, 16] as const).map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() =>
                          onParamsChange({
                            ...params,
                            lfsrWidth: w,
                            lfsrTaps: LFSR_PRESETS[w].taps,
                            lfsrSeed:
                              w === 4 ? '1011' : w === 8 ? '10110101' : '1011010111001010',
                          })
                        }
                        className={`rounded-lg py-2 font-mono text-sm font-bold transition ${
                          params.lfsrWidth === w
                            ? 'bg-sky-600 text-white shadow-xs'
                            : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {w} bit
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="lfsr-seed-input" className="mb-1 block text-sm font-bold text-slate-800">
                    Boshlang‘ich holat (faqat 0 va 1):
                  </label>
                  <input
                    id="lfsr-seed-input"
                    name="lfsr-seed-input"
                    type="text"
                    value={params.lfsrSeed}
                    onChange={(e) =>
                      onParamsChange({
                        ...params,
                        lfsrSeed: e.target.value.replace(/[^01]/g, '').slice(0, params.lfsrWidth),
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm tracking-widest text-sky-900 outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-800">
                      Qaytarish nuqtalari (Taps):
                    </span>
                    <span className="font-mono text-xs text-slate-500">
                      {LFSR_PRESETS[params.lfsrWidth].polynomial}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {Array.from({ length: params.lfsrWidth }, (_, i) => i + 1).map((pos) => {
                      const active = params.lfsrTaps.includes(pos);
                      return (
                        <button
                          key={pos}
                          type="button"
                          onClick={() => toggleTap(pos)}
                          className={`rounded-md px-2.5 py-1 font-mono text-xs font-bold transition ${
                            active
                              ? 'bg-rose-600 text-white'
                              : 'border border-slate-300 bg-white text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          b{pos}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {algorithm === 'rc4' && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="mb-2 text-sm font-bold text-slate-800">
                  Jadval (S-blok) o‘lchami:
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {([8, 16, 256] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => onParamsChange({ ...params, rc4SboxSize: sz })}
                      className={`rounded-lg py-2 font-mono text-xs font-bold transition sm:text-sm ${
                        params.rc4SboxSize === sz
                          ? 'bg-sky-600 text-white shadow-xs'
                          : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {sz} ta {sz < 256 ? "(O'quv)" : '(To‘liq)'}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  O‘quv rejimida (8 yoki 16) har bir katak almashishini vizual ko‘rish ancha oson.
                </p>
              </div>
            )}

            {algorithm === 'a51' && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <label htmlFor="a51-frame-input" className="mb-1.5 block text-sm font-bold text-slate-800">
                  Kadr raqami (Frame):
                </label>
                <input
                  id="a51-frame-input"
                  name="a51-frame-input"
                  type="number"
                  min={0}
                  max={4194303}
                  value={params.a51Frame}
                  onChange={(e) =>
                    onParamsChange({ ...params, a51Frame: Number(e.target.value) || 0 })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 outline-none focus:border-sky-500"
                />
                <p className="mt-1.5 text-xs text-slate-500">
                  GSM aloqada har bir paket uchun o‘zgaradigan ochiq tartib raqami.
                </p>
              </div>
            )}

            {algorithm === 'chacha20' && (
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label htmlFor="chacha-nonce-input" className="text-xs font-bold text-slate-800">
                      Nonce (Bir martalik kod)
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        onParamsChange({ ...params, chachaNonce: generateRandomHex(6) })
                      }
                      className="text-xs font-semibold text-sky-600 hover:text-sky-700"
                    >
                      Yangilash
                    </button>
                  </div>
                  <input
                    id="chacha-nonce-input"
                    name="chacha-nonce-input"
                    type="text"
                    value={params.chachaNonce}
                    onChange={(e) =>
                      onParamsChange({ ...params, chachaNonce: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 outline-none focus:border-sky-500"
                  />
                </div>
                <div>
                  <label htmlFor="chacha-counter-input" className="mb-1 block text-xs font-bold text-slate-800">
                    Hisoblagich (Counter)
                  </label>
                  <input
                    id="chacha-counter-input"
                    name="chacha-counter-input"
                    type="number"
                    min={0}
                    value={params.chachaCounter}
                    onChange={(e) =>
                      onParamsChange({
                        ...params,
                        chachaCounter: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 outline-none focus:border-sky-500"
                  />
                </div>
              </div>
            )}
          </div>

          {result.warnings.length > 0 && (
            <div className="mt-4 space-y-2">
              {result.warnings.map((w, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900"
                >
                  <WarningCircle size={17} className="mt-0.5 shrink-0 text-amber-600" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Step 3: Input & Output */}
        <section className="flex flex-col justify-between space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:col-span-7">
          <div className="space-y-5">
            <div>
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="inline-block rounded-md bg-sky-100 px-2.5 py-1 font-mono text-xs font-bold text-sky-800">
                    3-qadam
                  </span>
                  <h2 className="mt-1.5 text-xl font-bold text-slate-900">
                    {mode === 'encrypt'
                      ? 'Ochiq matningizni yozing'
                      : 'Shifrlangan kodni kiriting'}
                  </h2>
                </div>

                <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => onInputFormatChange('text')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      inputFormat === 'text'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Oddiy matn
                  </button>
                  <button
                    type="button"
                    onClick={() => onInputFormatChange('hex')}
                    className={`rounded-lg px-3 py-1.5 font-mono text-xs font-bold transition ${
                      inputFormat === 'hex'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Hex kod
                  </button>
                </div>
              </div>

              <textarea
                id="cipher-main-input"
                name="cipher-main-input"
                aria-label="Matn yoki kod kiritish maydoni"
                rows={3}
                value={inputText}
                onChange={(e) => onInputTextChange(e.target.value)}
                placeholder={
                  mode === 'encrypt'
                    ? 'Masalan: Abduxoliq'
                    : 'Masalan: 15 F0 D8 5A B6 AF 56'
                }
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-4 font-mono text-base text-slate-900 outline-none transition focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/20"
              />

              {inputError && <div className="mt-1.5 text-sm font-medium text-rose-600">{inputError}</div>}

              {mode === 'encrypt' && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500">Namuna matnlar:</span>
                  {SAMPLE_TEXTS.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => {
                        onInputFormatChange('text');
                        onInputTextChange(s.value);
                      }}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-slate-200 pt-5">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-slate-900">
                  {mode === 'encrypt' ? 'Shifrlangan natija:' : 'Deshifrlangan asl matn:'}
                </h3>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1">
                    {(
                      [
                        { id: 'hex', label: 'Hex kod' },
                        { id: 'text', label: 'Matn' },
                        { id: 'bin', label: '0 va 1 bitlar' },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setOutputTab(t.id)}
                        className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition sm:px-3 ${
                          outputTab === t.id
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                  >
                    {copied ? <Check size={15} className="text-emerald-600" /> : <Copy size={15} />}
                    <span>{copied ? 'Nusxalandi' : 'Nusxa'}</span>
                  </button>
                </div>
              </div>

              <div className="min-h-[96px] break-all rounded-xl border border-amber-200 bg-amber-50/70 p-4 font-mono text-sm font-bold text-amber-900 sm:text-base">
                {currentOutputValue || (
                  <span className="font-normal text-slate-400">Natija bu yerda chiqadi...</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => {
                onSwapOutputToInput();
                setOutputTab(mode === 'encrypt' ? 'text' : 'hex');
              }}
              disabled={result.outputBytes.length === 0}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 sm:w-auto"
            >
              <ArrowsLeftRight size={17} className="text-amber-600" />
              <span>
                {mode === 'encrypt'
                  ? 'Shifrmatnni Deshifrlab tekshirish'
                  : 'Natijani qayta Shifrlashga o‘tkazish'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenVisualizer}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-sky-600/20 transition hover:bg-sky-700 active:scale-[0.98] sm:w-auto"
            >
              <Eye size={18} weight="bold" />
              <span>Har bir qadamni vizual ko‘rish →</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
