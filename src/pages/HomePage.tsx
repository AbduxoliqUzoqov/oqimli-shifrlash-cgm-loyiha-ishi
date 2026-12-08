import {
  ArrowRight,
  BookOpenText,
  Cpu,
  Eye,
  GithubLogo,
  GraduationCap,
  LockKey,
  MapPin,
  ShieldWarning,
  SlidersHorizontal,
  UsersThree,
} from '@phosphor-icons/react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { bytesToHex, bytesToText, executeStreamCipher, textToBytes } from '../crypto/ciphers';
import type { CipherParams } from '../crypto/types';
import type { WorkspaceTab } from '../components/Navbar';

interface HomePageProps {
  params: CipherParams;
  onNavigate: (tab: WorkspaceTab) => void;
  onTryWithName: (name: string) => void;
}

export function HomePage({
  params,
  onNavigate,
  onTryWithName,
}: HomePageProps) {
  const [demoName, setDemoName] = useState('Abduxoliq');

  const demoData = useMemo(() => {
    const clean = demoName.trim() || 'Abduxoliq';
    const bytes = textToBytes(clean);
    const enc = executeStreamCipher('chacha20', bytes, 'encrypt', params);
    const dec = executeStreamCipher('chacha20', enc.outputBytes, 'decrypt', params);
    return {
      clean,
      enc,
      recovered: bytesToText(dec.outputBytes),
      first: enc.byteTraces[0],
    };
  }, [demoName, params]);

  const sectionsMap: {
    tab: WorkspaceTab;
    stepNum: string;
    title: string;
    desc: string;
    icon: React.ReactNode;
    accent: string;
  }[] = [
    {
      tab: 'cipher',
      stepNum: '2-sahifa',
      title: 'Shifrlash va Deshifrlash',
      desc: "Algoritm tanlang, kalit va parametrlarni sozlang, o'z matningizni yozib shifrlang va qayta ochib ko'ring.",
      icon: <SlidersHorizontal size={24} weight="duotone" />,
      accent: 'border-sky-200 bg-sky-50 text-sky-600',
    },
    {
      tab: 'visualizer',
      stepNum: '3-sahifa',
      title: 'Qadamma-qadam Vizualizator',
      desc: "Har bir algoritm ichida bitlar qanday siljishi, jadvallar qanday almashishi va XOR qanday ishlashini animatsiyada ko'ring.",
      icon: <Eye size={24} weight="duotone" />,
      accent: 'border-emerald-200 bg-emerald-50 text-emerald-600',
    },
    {
      tab: 'algorithms',
      stepNum: '4-sahifa',
      title: 'Algoritmlar va Hisob-kitob',
      desc: "Vernam, LFSR, RC4, A5/1 va ChaCha20 ning har birini hayotiy misollar va mayda detallargacha hisoblanishlar bilan o'rganing.",
      icon: <BookOpenText size={24} weight="duotone" />,
      accent: 'border-amber-200 bg-amber-50 text-amber-600',
    },
    {
      tab: 'security',
      stepNum: '5-sahifa',
      title: 'Xavfsizlik va Hujumlar Labi',
      desc: "Kalitni ikki marta ishlatish xatosi va shifrmatnni yashirin o'zgartirish hujumlarini jonli tajribada sinab ko'ring.",
      icon: <ShieldWarning size={24} weight="duotone" />,
      accent: 'border-rose-200 bg-rose-50 text-rose-600',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03),0_18px_40px_-14px_rgba(2,132,199,0.09)] sm:p-10">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1.5 text-xs font-semibold text-sky-700 sm:px-4 sm:text-sm">
              <LockKey size={17} weight="duotone" className="shrink-0" />
              <span>Oqimli Shifrlar (Stream Ciphers) — O‘quv Platformasi</span>
            </div>

            <h1 className="text-2xl font-bold leading-[1.16] tracking-tight text-slate-900 sm:text-5xl">
              Matn qanday qilib{' '}
              <span className="text-sky-600">bitma-bit shifrlanadi</span> va qayta ochiladi?
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Oddiy shifrlardan farqli o‘laroq, <strong className="text-slate-900">oqimli shifrlar</strong> ma’lumotni katta bo‘laklarga kutmasdan, har bir harf va har bir bitni uzluksiz oqim ko‘rinishida himoyalaydi. Ushbu platformada siz <strong className="text-slate-900">5 ta mashhur algoritm</strong> qanday ishlashini sahifama-sahifa va mayda hisob-kitoblarigacha o‘rganasiz.
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={() => onNavigate('cipher')}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-6 py-3.5 text-base font-bold text-white shadow-md shadow-sky-600/20 transition hover:bg-sky-700 active:scale-[0.98] sm:w-auto"
              >
                <span>Amaliyotni boshlash</span>
                <ArrowRight size={19} weight="bold" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('algorithms')}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-5 py-3.5 text-base font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-100 active:scale-[0.98] sm:w-auto"
              >
                <BookOpenText size={19} weight="duotone" className="text-amber-600" />
                <span>Algoritmlarni o‘rganish</span>
              </button>
            </div>
          </div>

          {/* Interactive Live Demo Card (Kept cleanly per user request!) */}
          <div className="rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white p-4 shadow-sm sm:p-5 lg:col-span-5">
            <div className="mb-3 flex items-center justify-between">
              <label htmlFor="hero-demo-name" className="text-sm font-bold text-slate-900">
                Jonli misol: Ismingizni yozib ko‘ring
              </label>
              <span className="rounded-md bg-sky-100 px-2.5 py-1 font-mono text-xs font-semibold text-sky-800">
                ChaCha20
              </span>
            </div>

            <input
              id="hero-demo-name"
              name="hero-demo-name"
              type="text"
              value={demoName}
              onChange={(e) => setDemoName(e.target.value)}
              placeholder="Masalan: Abduxoliq"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base font-semibold text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
            />

            {/* Character Strip */}
            <div className="mt-3.5 flex flex-wrap gap-1.5">
              {demoData.enc.byteTraces.slice(0, 10).map((bt) => (
                <div
                  key={bt.index}
                  className="flex flex-col items-center rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 shadow-2xs"
                >
                  <span className="font-mono text-sm font-bold text-emerald-700">
                    {bt.charDisplay}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-amber-700">
                    {bt.outputHex}
                  </span>
                </div>
              ))}
            </div>

            {demoData.first && (
              <motion.div
                key={demoData.clean}
                initial={{ opacity: 0.7 }}
                animate={{ opacity: 1 }}
                className="mt-4 space-y-2.5 text-sm"
              >
                <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5">
                  <span className="text-slate-700">
                    1-harf (<strong className="text-emerald-800">{demoData.first.charDisplay}</strong>) bitlari:
                  </span>
                  <span className="font-mono font-bold text-emerald-800">
                    {demoData.first.inputBits}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2.5">
                  <span className="text-slate-700">⊕ Kalit oqimi (K₀):</span>
                  <span className="font-mono font-bold text-sky-800">
                    {demoData.first.keyBits}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5">
                  <span className="text-slate-700">= Shifrmatn (Hex):</span>
                  <span className="font-mono font-bold text-amber-800">
                    {bytesToHex(demoData.enc.outputBytes).slice(0, 23)}
                    {demoData.enc.outputBytes.length > 8 ? '...' : ''}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
                  <span className="text-slate-600">Deshifrlanganda:</span>
                  <span className="text-base font-bold text-emerald-700">
                    "{demoData.recovered}"
                  </span>
                </div>
              </motion.div>
            )}

            <button
              type="button"
              onClick={() => onTryWithName(demoData.clean)}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-sky-200 bg-sky-50/60 py-3 text-sm font-bold text-sky-700 transition hover:border-sky-300 hover:bg-sky-100/70"
            >
              <Eye size={18} />
              <span>"{demoData.clean}" ismini Vizual Laboratoriyada ko‘rish</span>
            </button>
          </div>
        </div>
      </section>

      {/* Core Concept Explanation */}
      <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-8">
        <div className="mb-6 max-w-3xl">
          <h2 className="text-2xl font-bold text-slate-900">
            Oqimli shifr qanday ishlaydi? (3 ta oddiy qoida)
          </h2>
          <p className="mt-1.5 text-base text-slate-600">
            Qaysi algoritmni tanlashingizdan qat’i nazar, barcha oqimli shifrlar ayni shu mantiq asosida ishlaydi:
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-6">
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 font-mono text-base font-bold text-emerald-800">
              1
            </div>
            <h3 className="text-base font-bold text-slate-900">Matn → 0 va 1 bitlarga aylanadi</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Siz yozgan har bir harf (masalan <code className="rounded bg-emerald-100 px-1.5 py-0.5 font-semibold text-emerald-800">A</code>) kompyuter xotirasida 8 ta bit (<code className="rounded bg-emerald-100 px-1.5 py-0.5 font-semibold text-emerald-800">01000001</code>) ko‘rinishida saqlanadi.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-6">
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 font-mono text-base font-bold text-sky-800">
              2
            </div>
            <h3 className="text-base font-bold text-slate-900">Algoritm uzun kalit oqimi yasaydi</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Qisqa maxfiy kalitdan foydalanib, algoritm (LFSR, RC4, ChaCha20 va h.k.) xabaringiz uzunligiga teng <strong className="text-slate-900">tasodifiy ko‘rinishdagi kalit oqimi</strong> ishlab chiqaradi.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-6">
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 font-mono text-base font-bold text-amber-800">
              3
            </div>
            <h3 className="text-base font-bold text-slate-900">XOR (⊕) shifrlaydi va qaytaradi</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Matn biti bilan kalit biti XOR qilinadi. Qabul qiluvchi xuddi shu kalit oqimini yana XOR qilsa, <strong className="text-slate-900">asl matn 100% tiklanadi</strong>.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sky-200 bg-sky-50/70 p-4 text-sm text-slate-700">
          <div className="flex items-start gap-3">
            <Cpu size={22} className="mt-0.5 shrink-0 text-sky-600" />
            <div>
              <strong className="text-slate-900">Blokli shifrdan (masalan AES) farqi nimada?</strong>{' '}
              Blokli shifr matnni 16 baytli bo‘lakka to‘ldirib shifrlaydi; oqimli shifr esa har bir baytni darhol shifrlaydi (matn hajmi o‘zgarmaydi) — shuning uchun jonli video, ovozli qo‘ng‘iroq va VPN tarmoqlarida juda tezkor!
            </div>
          </div>
        </div>
      </section>

      {/* Site Roadmap */}
      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Sayt bo‘limlari (Qayerda nima bor?)
          </h2>
          <p className="mt-1 text-base text-slate-600">
            Kerakli bo‘limni tanlang yoki pastdagi tugma orqali tartib bilan sahifama-sahifa o‘ting:
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {sectionsMap.map((item) => (
            <button
              key={item.tab}
              type="button"
              onClick={() => onNavigate(item.tab)}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md sm:p-6"
            >
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl border ${item.accent}`}>
                    {item.icon}
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 font-mono text-xs font-semibold text-slate-600">
                    {item.stepNum}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-sky-700">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-sky-600">
                <span>Ochish</span>
                <ArrowRight size={16} className="transition group-hover:translate-x-1" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Loyiha ishi mualliflari va GitHub havolasi */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 text-lg font-bold text-slate-900 sm:text-xl">
                <GraduationCap size={24} weight="duotone" className="shrink-0 text-sky-600" />
                <span>Kriptografiya usullari fanidan loyiha ishi</span>
              </div>
              <span className="inline-flex items-center rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 font-mono text-sm font-bold text-emerald-800 sm:text-base">
                714-24 Ax guruh
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-sm font-bold text-slate-800 sm:text-base">
                <MapPin size={18} weight="duotone" className="shrink-0 text-sky-600" />
                <span>Toshkent · 2026</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 sm:text-base">
                <UsersThree size={20} weight="duotone" className="text-sky-600" />
                <span>Mualliflar:</span>
              </div>
              {['Abduxoliq Uzoqov', 'Meyliyev Shohruh', 'Bosimov Ozodbek'].map((member) => (
                <span
                  key={member}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-sm font-bold text-slate-900 sm:text-base"
                >
                  {member}
                </span>
              ))}
            </div>
          </div>

          <a
            href="https://github.com/AbduxoliqUzoqov/oqimli-shifrlash-cgm-loyiha-ishi"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-900 px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.98] lg:w-auto"
          >
            <GithubLogo size={21} weight="fill" />
            <span>GitHub</span>
            <ArrowRight size={17} weight="bold" />
          </a>
        </div>
      </section>
    </div>
  );
}
