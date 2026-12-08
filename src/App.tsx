import { CaretLeft, CaretRight } from '@phosphor-icons/react';
import { useMemo, useState } from 'react';
import { Navbar, WORKSPACE_PAGES, type WorkspaceTab } from './components/Navbar';
import {
  bytesToHex,
  bytesToText,
  DEFAULT_PARAMS,
  executeStreamCipher,
  hexToBytes,
  textToBytes,
} from './crypto/ciphers';
import type { AlgorithmId, CipherMode, CipherParams, DataFormat } from './crypto/types';
import { AlgorithmsPage } from './pages/AlgorithmsPage';
import { CipherPage } from './pages/CipherPage';
import { HomePage } from './pages/HomePage';
import { SecurityPage } from './pages/SecurityPage';
import { VisualizerPage } from './pages/VisualizerPage';

export function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('home');
  const [algorithm, setAlgorithm] = useState<AlgorithmId>('chacha20');
  const [mode, setMode] = useState<CipherMode>('encrypt');
  const [inputFormat, setInputFormat] = useState<DataFormat>('text');
  const [inputText, setInputText] = useState('Abduxoliq');
  const [params, setParams] = useState<CipherParams>(DEFAULT_PARAMS);

  const parsedInput = useMemo(() => {
    if (inputFormat === 'text') {
      return { bytes: textToBytes(inputText), error: undefined };
    }
    return hexToBytes(inputText);
  }, [inputFormat, inputText]);

  const result = useMemo(
    () => executeStreamCipher(algorithm, parsedInput.bytes, mode, params),
    [algorithm, parsedInput.bytes, mode, params]
  );

  const handleSwapOutputToInput = () => {
    if (result.outputBytes.length === 0) return;
    if (mode === 'encrypt') {
      setMode('decrypt');
      setInputFormat('hex');
      setInputText(bytesToHex(result.outputBytes));
    } else {
      setMode('encrypt');
      setInputFormat('text');
      setInputText(bytesToText(result.outputBytes));
    }
  };

  const handleFormatChange = (nextFmt: DataFormat) => {
    if (nextFmt === inputFormat) return;
    const currentBytes = parsedInput.bytes;
    setInputText(nextFmt === 'text' ? bytesToText(currentBytes) : bytesToHex(currentBytes));
    setInputFormat(nextFmt);
  };

  const handleApplyNameToLab = (name: string) => {
    setMode('encrypt');
    setInputFormat('text');
    setInputText(name);
    navigateTo('visualizer');
  };

  const currentPageIdx = WORKSPACE_PAGES.findIndex((p) => p.id === activeTab);
  const prevPage = currentPageIdx > 0 ? WORKSPACE_PAGES[currentPageIdx - 1] : null;
  const nextPage =
    currentPageIdx < WORKSPACE_PAGES.length - 1 ? WORKSPACE_PAGES[currentPageIdx + 1] : null;

  const navigateTo = (tab: WorkspaceTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-workbench-grid flex min-h-[100dvh] flex-col">
      <Navbar
        activeTab={activeTab}
        activeAlgorithm={algorithm}
        onTabChange={navigateTo}
      />

      <main className="mx-auto w-full max-w-[1400px] flex-1 px-3 py-5 sm:px-6 sm:py-8">
        {activeTab === 'home' && (
          <HomePage
            params={params}
            onNavigate={navigateTo}
            onTryWithName={handleApplyNameToLab}
          />
        )}

        {activeTab === 'cipher' && (
          <CipherPage
            algorithm={algorithm}
            onSelectAlgorithm={setAlgorithm}
            mode={mode}
            onModeChange={setMode}
            inputFormat={inputFormat}
            onInputFormatChange={handleFormatChange}
            inputText={inputText}
            onInputTextChange={setInputText}
            inputError={parsedInput.error}
            params={params}
            onParamsChange={setParams}
            result={result}
            onOpenVisualizer={() => navigateTo('visualizer')}
            onSwapOutputToInput={handleSwapOutputToInput}
          />
        )}

        {activeTab === 'visualizer' && (
          <VisualizerPage
            result={result}
            params={params}
            mode={mode}
            onSelectAlgorithm={setAlgorithm}
            onBackToDashboard={() => navigateTo('cipher')}
          />
        )}

        {activeTab === 'algorithms' && (
          <AlgorithmsPage
            selectedAlgorithm={algorithm}
            params={params}
            onSelectAlgorithm={setAlgorithm}
            onTestInCipherPage={(id) => {
              setAlgorithm(id);
              navigateTo('cipher');
            }}
            onOpenInVisualizer={(id) => {
              setAlgorithm(id);
              navigateTo('visualizer');
            }}
          />
        )}

        {activeTab === 'security' && (
          <SecurityPage
            onSelectAlgorithm={setAlgorithm}
            params={params}
            onTryInDashboard={(id) => {
              setAlgorithm(id);
              navigateTo('cipher');
            }}
          />
        )}

        {/* Page-by-page Step Footer Navigation */}
        <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-5">
          {prevPage ? (
            <button
              type="button"
              onClick={() => navigateTo(prevPage.id)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-100 sm:w-auto"
            >
              <CaretLeft size={16} weight="bold" />
              <span>
                Oldingi: {prevPage.num}. {prevPage.label}
              </span>
            </button>
          ) : (
            <div className="text-center text-sm font-medium text-slate-500 sm:text-left">
              1-sahifa — Kirish va umumiy tushuncha
            </div>
          )}

          <div className="hidden font-mono text-sm font-medium text-slate-500 sm:block">
            Sahifa {currentPageIdx + 1} / {WORKSPACE_PAGES.length}
          </div>

          {nextPage ? (
            <button
              type="button"
              onClick={() => navigateTo(nextPage.id)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-700 sm:w-auto"
            >
              <span>
                Keyingi: {nextPage.num}. {nextPage.label}
              </span>
              <CaretRight size={16} weight="bold" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 sm:w-auto"
            >
              <span>Bosh sahifaga qaytish</span>
              <CaretRight size={16} weight="bold" />
            </button>
          )}
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white px-4 py-5 text-center text-xs font-medium text-slate-500 sm:text-sm">
        StreamCipher Lab · Vernam (OTP), LFSR, RC4, A5/1 GSM va ChaCha20 o‘quv tizimi
      </footer>
    </div>
  );
}

export default App;
