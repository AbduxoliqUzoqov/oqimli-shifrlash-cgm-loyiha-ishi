import {
  BookOpenText,
  Eye,
  House,
  ShieldCheck,
  ShieldWarning,
  SlidersHorizontal,
} from '@phosphor-icons/react';
import { motion } from 'motion/react';
import { ALGORITHMS } from '../crypto/theory';
import type { AlgorithmId } from '../crypto/types';

export type WorkspaceTab = 'home' | 'cipher' | 'visualizer' | 'algorithms' | 'security';

interface NavbarProps {
  activeTab: WorkspaceTab;
  activeAlgorithm: AlgorithmId;
  onTabChange: (tab: WorkspaceTab) => void;
}

export const WORKSPACE_PAGES: {
  id: WorkspaceTab;
  num: string;
  label: string;
  icon: React.ReactNode;
}[] = [
  { id: 'home', num: '1', label: 'Kirish', icon: <House size={17} weight="bold" /> },
  {
    id: 'cipher',
    num: '2',
    label: 'Shifrlash',
    icon: <SlidersHorizontal size={17} weight="bold" />,
  },
  {
    id: 'visualizer',
    num: '3',
    label: 'Vizualizatsiya',
    icon: <Eye size={17} weight="bold" />,
  },
  {
    id: 'algorithms',
    num: '4',
    label: 'Algoritmlar',
    icon: <BookOpenText size={17} weight="bold" />,
  },
  {
    id: 'security',
    num: '5',
    label: 'Xavfsizlik',
    icon: <ShieldWarning size={17} weight="bold" />,
  },
];

export function Navbar({ activeTab, activeAlgorithm, onTabChange }: NavbarProps) {
  const activeMeta = ALGORITHMS[activeAlgorithm];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onTabChange('home')}
          className="group flex items-center gap-3 text-left"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-600 to-sky-500 text-white shadow-sm shadow-sky-600/25 transition group-hover:from-sky-700 group-hover:to-sky-600">
            <ShieldCheck size={22} weight="duotone" />
          </div>
          <div>
            <div className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
              StreamCipher Lab
            </div>
            <p className="text-xs font-medium text-slate-500">
              Oqimli shifrlar o‘quv platformasi
            </p>
          </div>
        </button>

        {/* 5-Page Clear Stepper Navigation */}
        <nav
          aria-label="Asosiy sahifalar"
          className="no-scrollbar order-3 flex w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-slate-100/90 p-1.5 lg:order-none lg:w-auto lg:flex-wrap"
        >
          {WORKSPACE_PAGES.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition sm:px-3.5 ${
                  active ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-sky-600 shadow-sm shadow-sky-600/25"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full font-mono text-xs font-bold ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-white text-slate-600 ring-1 ring-slate-200'
                    }`}
                  >
                    {item.num}
                  </span>
                  {item.icon}
                  <span>{item.label}</span>
                </span>
              </button>
            );
          })}
        </nav>

        {/* Active Algorithm Indicator Pill */}
        <button
          type="button"
          onClick={() => onTabChange('algorithms')}
          title="Tanlangan algoritm haqida batafsil o‘qish"
          className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800 lg:inline-flex"
        >
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span className="text-slate-500">Faol:</span>
          <span className="font-bold text-slate-900">{activeMeta.shortName}</span>
        </button>
      </div>
    </header>
  );
}
