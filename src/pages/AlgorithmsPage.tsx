import {
  ArrowRight,
  BookOpenText,
  CheckCircle,
  Eye,
  Lightbulb,
  Warning,
} from '@phosphor-icons/react';
import { AlgorithmCalculations } from '../components/AlgorithmCalculations';
import { ALGORITHMS, ALGORITHM_ORDER } from '../crypto/theory';
import type { AlgorithmId, CipherParams } from '../crypto/types';

interface AlgorithmsPageProps {
  selectedAlgorithm: AlgorithmId;
  params: CipherParams;
  onSelectAlgorithm: (id: AlgorithmId) => void;
  onTestInCipherPage: (id: AlgorithmId) => void;
  onOpenInVisualizer: (id: AlgorithmId) => void;
}

export function AlgorithmsPage({
  selectedAlgorithm,
  params,
  onSelectAlgorithm,
  onTestInCipherPage,
  onOpenInVisualizer,
}: AlgorithmsPageProps) {
  const meta = ALGORITHMS[selectedAlgorithm];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-600">
              <BookOpenText size={24} weight="duotone" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
                Har bir algoritmni chuqur o‘rganish darsligi
              </h1>
              <p className="mt-1 text-sm text-slate-600 sm:text-base">
                Pastdan istalgan algoritmni tanlang — uning hayotiy ma’nosi, formulasi, har bir qadami va mayda hisob-kitoblarini batafsil ko‘ring.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
          {ALGORITHM_ORDER.map((id, idx) => {
            const item = ALGORITHMS[id];
            const active = id === selectedAlgorithm;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectAlgorithm(id)}
                className={`rounded-xl border p-3.5 text-left transition ${
                  active
                    ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-500/20'
                    : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div className="font-mono text-xs font-semibold text-slate-500">
                  {idx + 1}-algoritm
                </div>
                <div className="mt-0.5 text-base font-bold text-slate-900">
                  {item.shortName}
                </div>
                <div className="mt-1 text-xs font-semibold text-sky-700">{item.badge}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-bold text-slate-900 sm:text-3xl">{meta.name}</h2>
              <span className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-sky-800">
                {meta.year} · {meta.author}
              </span>
            </div>
            <p className="max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
              {meta.overview}
            </p>
          </div>

          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap">
            <button
              type="button"
              onClick={() => onTestInCipherPage(selectedAlgorithm)}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-sky-700 sm:w-auto"
            >
              <span>Shifrlashda sinash</span>
              <ArrowRight size={16} weight="bold" />
            </button>
            <button
              type="button"
              onClick={() => onOpenInVisualizer(selectedAlgorithm)}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-800 transition hover:bg-emerald-100 sm:w-auto"
            >
              <Eye size={17} />
              <span>Vizual qadamlarini ko‘rish</span>
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
          <div className="mb-2 flex items-center gap-2 text-base font-bold text-amber-900">
            <Lightbulb size={21} weight="fill" className="text-amber-600" />
            <span>Oddiy tilda va hayotiy misolda tushunamiz:</span>
          </div>
          <p className="text-base leading-relaxed text-slate-800">{meta.analogy}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <div className="text-xs font-bold uppercase tracking-wide text-emerald-800">
              Shifrlash qoidasi (Formula)
            </div>
            <div className="mt-1.5 font-mono text-base font-bold text-slate-900">
              {meta.encryptionFormula}
            </div>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
            <div className="text-xs font-bold uppercase tracking-wide text-amber-800">
              Deshifrlash qoidasi (Asl matnni ochish)
            </div>
            <div className="mt-1.5 font-mono text-base font-bold text-slate-900">
              {meta.decryptionFormula}
            </div>
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-base font-bold text-slate-900">
            Algoritm ichida nima sodir bo‘ladi? (Qadamma-qadam)
          </h3>
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {meta.howItWorksSteps.map((step, i) => (
              <div key={i} className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                <div className="text-base font-bold text-sky-700">{step.title}</div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{step.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
            <h4 className="mb-2.5 text-sm font-bold text-slate-900">
              Sozlash parametrlari nimani anglatadi?
            </h4>
            <ul className="space-y-2 text-sm leading-relaxed text-slate-700">
              {meta.parametersGuide.map((pg, idx) => (
                <li key={idx}>
                  <strong className="text-sky-800">{pg.param}:</strong> {pg.meaning}
                </li>
              ))}
            </ul>
            <div className="mt-3 border-t border-slate-200 pt-3 text-sm text-slate-600">
              <strong className="text-slate-900">Qayerda ishlatiladi?</strong> {meta.realWorldUse}
            </div>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
            <div className="mb-2.5 flex items-center gap-1.5 text-sm font-bold text-emerald-800">
              <CheckCircle size={18} weight="fill" className="text-emerald-600" />
              <span>Kuchli tomonlari</span>
            </div>
            <ul className="space-y-2 text-sm leading-relaxed text-slate-700">
              {meta.strengths.map((s, idx) => (
                <li key={idx}>• {s}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-4">
            <div className="mb-2.5 flex items-center gap-1.5 text-sm font-bold text-rose-800">
              <Warning size={18} weight="fill" className="text-rose-600" />
              <span>Zaif tomonlari va cheklovlar</span>
            </div>
            <ul className="space-y-2 text-sm leading-relaxed text-slate-700">
              {meta.weaknesses.map((w, idx) => (
                <li key={idx}>• {w}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <AlgorithmCalculations algorithm={selectedAlgorithm} params={params} />
    </div>
  );
}
