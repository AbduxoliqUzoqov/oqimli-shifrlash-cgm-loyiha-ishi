import { Flask, ShieldWarning, Table } from '@phosphor-icons/react';
import { useMemo, useState } from 'react';
import {
  bytesToHex,
  bytesToText,
  executeStreamCipher,
  textToBytes,
  toHexByte,
} from '../crypto/ciphers';
import { ALGORITHMS, ALGORITHM_ORDER } from '../crypto/theory';
import type { AlgorithmId, CipherParams } from '../crypto/types';

interface SecurityPageProps {
  onSelectAlgorithm: (id: AlgorithmId) => void;
  params: CipherParams;
  onTryInDashboard: (id: AlgorithmId) => void;
}

export function SecurityPage({
  onSelectAlgorithm,
  params,
  onTryInDashboard,
}: SecurityPageProps) {
  const [msg1, setMsg1] = useState('Parol: 987654');
  const [msg2, setMsg2] = useState('Salom: Dunyo!');

  const twoTimePad = useMemo(() => {
    const b1 = textToBytes(msg1);
    const b2 = textToBytes(msg2);
    const len = Math.min(b1.length, b2.length);
    const c1 = executeStreamCipher('chacha20', b1.slice(0, len), 'encrypt', params).outputBytes;
    const c2 = executeStreamCipher('chacha20', b2.slice(0, len), 'encrypt', params).outputBytes;
    const c1XorC2 = c1.map((v, i) => v ^ c2[i]);
    const recoveredMsg2 = c1XorC2.map((v, i) => v ^ b1[i]);
    return { c1, c2, c1XorC2, recoveredMsg2Text: bytesToText(recoveredMsg2) };
  }, [msg1, msg2, params]);

  const [originalAmount, setOriginalAmount] = useState('1000$');
  const [targetAmount, setTargetAmount] = useState('9000$');

  const bitFlip = useMemo(() => {
    const p = textToBytes(`Summa: ${originalAmount}`);
    const desired = textToBytes(
      `Summa: ${targetAmount.padEnd(originalAmount.length, ' ').slice(0, originalAmount.length)}`
    );
    const cipher = executeStreamCipher('chacha20', p, 'encrypt', params);
    const c = cipher.outputBytes;
    const mask = p.map((b, i) => b ^ (desired[i] ?? b));
    const modifiedCipher = c.map((b, i) => b ^ mask[i]);
    const decryptedModified = executeStreamCipher(
      'chacha20',
      modifiedCipher,
      'decrypt',
      params
    ).outputBytes;
    return { c, mask, modifiedCipher, decryptedText: bytesToText(decryptedModified) };
  }, [originalAmount, targetAmount, params]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600">
            <ShieldWarning size={24} weight="duotone" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Xavfsizlik Laboratoriyasi: Hujumlar va Qiyosiy Tahlil
            </h1>
            <p className="mt-1 text-base text-slate-600">
              Oqimli shifrlardan noto‘g‘ri foydalanilganda qanday zaifliklar paydo bo‘lishini pastdagi 2 ta jonli tajribada sinab ko‘ring.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-rose-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
              <ShieldWarning size={21} weight="duotone" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                1-tajriba: Bir kalitni 2 marta ishlatish xatosi
              </h2>
              <p className="text-sm text-slate-600">
                Ikki xil xabar bitta kalit oqimi bilan shifrlansa nima bo‘ladi?
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="ttp-msg1" className="mb-1 block text-xs font-bold text-slate-700">
                1-xabar (P₁):
              </label>
              <input
                id="ttp-msg1"
                name="ttp-msg1"
                type="text"
                value={msg1}
                onChange={(e) => setMsg1(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-900 outline-none focus:border-rose-500 focus:bg-white"
              />
            </div>
            <div>
              <label htmlFor="ttp-msg2" className="mb-1 block text-xs font-bold text-slate-700">
                2-xabar (P₂):
              </label>
              <input
                id="ttp-msg2"
                name="ttp-msg2"
                type="text"
                value={msg2}
                onChange={(e) => setMsg2(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-900 outline-none focus:border-rose-500 focus:bg-white"
              />
            </div>
          </div>

          <div className="mt-4 space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-sm">
            <div className="text-slate-600">
              1-shifrmatn C₁: <span className="font-bold text-amber-700">{bytesToHex(twoTimePad.c1)}</span>
            </div>
            <div className="text-slate-600">
              2-shifrmatn C₂: <span className="font-bold text-amber-700">{bytesToHex(twoTimePad.c2)}</span>
            </div>
            <div className="border-t border-slate-200 pt-2.5 text-rose-700">
              C₁ ⊕ C₂ = (P₁ ⊕ K) ⊕ (P₂ ⊕ K) = P₁ ⊕ P₂ →{' '}
              <span className="font-bold text-slate-900">{bytesToHex(twoTimePad.c1XorC2)}</span>
            </div>
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3.5 font-sans text-sm leading-relaxed text-rose-900">
              <strong>Xulosa:</strong> Kalit K o‘z-o‘zidan yo‘q bo‘lib ketdi! Agar hujumchi P₁ ni bilsa, u C₁ ⊕ C₂ ⊕ P₁ orqali 2-xabarni kalitsiz o‘qiydi:{' '}
              <span className="font-mono font-bold text-slate-950">
                "{twoTimePad.recoveredMsg2Text}"
              </span>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-amber-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Flask size={21} weight="duotone" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                2-tajriba: Shifrmatnni yashirin o‘zgartirish (Bit-Flipping)
              </h2>
              <p className="text-sm text-slate-600">
                Hujumchi kalitni bilmay turib, pul summasini qanday o‘zgartira oladi?
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="bf-orig-amount" className="mb-1 block text-xs font-bold text-slate-700">
                Asl summa (P):
              </label>
              <input
                id="bf-orig-amount"
                name="bf-orig-amount"
                type="text"
                value={originalAmount}
                onChange={(e) => setOriginalAmount(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-900 outline-none focus:border-amber-500 focus:bg-white"
              />
            </div>
            <div>
              <label htmlFor="bf-target-amount" className="mb-1 block text-xs font-bold text-slate-700">
                Hujumchi istagi (P′):
              </label>
              <input
                id="bf-target-amount"
                name="bf-target-amount"
                type="text"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-900 outline-none focus:border-amber-500 focus:bg-white"
              />
            </div>
          </div>

          <div className="mt-4 space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-sm">
            <div className="text-slate-600">
              Asl Shifrmatn C: <span className="font-bold text-amber-700">{bytesToHex(bitFlip.c)}</span>
            </div>
            <div className="text-slate-600">
              Hujumchi niqobi (P ⊕ P′):{' '}
              <span className="font-bold text-sky-700">
                {bitFlip.mask.map((b) => toHexByte(b)).join(' ')}
              </span>
            </div>
            <div className="text-slate-600">
              O‘zgartirilgan C′ = C ⊕ Niqob:{' '}
              <span className="font-bold text-rose-700">{bytesToHex(bitFlip.modifiedCipher)}</span>
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 font-sans text-sm leading-relaxed text-amber-900">
              <strong>Xulosa:</strong> Qabul qiluvchi C′ ni deshifrlaganda{' '}
              <span className="font-mono font-bold text-slate-950">"{bitFlip.decryptedText}"</span>{' '}
              chiqadi! Shu sababli zamonaviy tizimlarda shifr yoniga yaxlitlikni tekshiruvchi imzo (Poly1305) qo‘shiladi.
            </div>
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Table size={21} className="text-sky-600" />
            <h2 className="text-lg font-bold text-slate-900">
              5 ta Oqimli Shifrning Qiyosiy Jadvali
            </h2>
          </div>
          <span className="text-sm text-slate-500">
            Istalgan qatorni bosing va amalda sinab ko‘ring
          </span>
        </div>

        <div className="mb-1.5 text-xs font-medium text-slate-500 sm:hidden">
          ← Jadvalni chapga/o‘ngga surib ko‘ring →
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-3 pr-4 font-bold">Algoritm</th>
                <th className="py-3 pr-4 font-bold">Yil / Muallif</th>
                <th className="py-3 pr-4 font-bold">Kalit o‘lchami</th>
                <th className="py-3 pr-4 font-bold">Turi</th>
                <th className="py-3 font-bold">Bugungi holati</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {ALGORITHM_ORDER.map((id) => {
                const a = ALGORITHMS[id];
                return (
                  <tr
                    key={id}
                    onClick={() => {
                      onSelectAlgorithm(id);
                      onTryInDashboard(id);
                    }}
                    className="cursor-pointer transition hover:bg-sky-50/60"
                  >
                    <td className="py-3.5 pr-4 font-bold text-slate-900">{a.shortName}</td>
                    <td className="py-3.5 pr-4 text-slate-600">{a.year}</td>
                    <td className="py-3.5 pr-4 font-mono font-semibold text-sky-700">{a.keySizeLabel}</td>
                    <td className="py-3.5 pr-4">{a.badge}</td>
                    <td className="py-3.5">
                      <span
                        className={`rounded-md px-2.5 py-1 text-xs font-bold ${
                          a.securityStatus === 'Zamonaviy Standart' ||
                          a.securityStatus === 'Mutlaqo xavfsiz (nazariy)'
                            ? 'bg-emerald-100 text-emerald-800'
                            : a.securityStatus === 'O‘quv / Apparat'
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {a.securityStatus}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
