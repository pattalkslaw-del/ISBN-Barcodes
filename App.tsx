
import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  RefreshCw, 
  History, 
  Info, 
  AlertCircle, 
  Settings, 
  Camera, 
  Book as BookIcon, 
  Check, 
  ExternalLink,
  ShieldCheck,
  Layers,
  Download,
  Database,
  Wifi,
  WifiOff
} from 'lucide-react';
import { validateIsbn, formatIsbn } from './utils/barcodeUtils';
import { fetchBookMetadata } from './services/geminiService';
import { BarcodeRenderer } from './components/BarcodeRenderer';
import { BookMetadata } from './types';

const App: React.FC = () => {
  const [isbn, setIsbn] = useState('');
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [metadata, setMetadata] = useState<BookMetadata | null>(null);
  const [history, setHistory] = useState<{isbn: string, title?: string, date: number}[]>([]);
  const [activeTab, setActiveTab] = useState<'generate' | 'bulk' | 'history'>('generate');
  const [online, setOnline] = useState(navigator.onLine);
  
  // Bulk Mode State
  const [bulkInput, setBulkInput] = useState('');
  const [bulkList, setBulkList] = useState<string[]>([]);

  const [config, setConfig] = useState({
    width: 2,
    height: 80,
    displayValue: true,
    fontSize: 16,
    margin: 10,
    background: "#ffffff",
    lineColor: "#000000",
  });

  useEffect(() => {
    const saved = localStorage.getItem('isbn_history');
    if (saved) setHistory(JSON.parse(saved));

    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleLookup = async () => {
    if (!validateIsbn(isbn)) return;
    setLoading(true);
    const result = await fetchBookMetadata(isbn);
    setMetadata(result);
    if (result) {
      updateHistory(isbn, result.title);
    }
    setLoading(false);
  };

  const updateHistory = (code: string, title?: string) => {
    const newHistoryItem = { isbn: code, title, date: Date.now() };
    const updatedHistory = [newHistoryItem, ...history.filter(h => h.isbn !== code)].slice(0, 50);
    setHistory(updatedHistory);
    localStorage.setItem('isbn_history', JSON.stringify(updatedHistory));
  };

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(history));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "isbn_history_export.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const processBulk = () => {
    const codes = bulkInput.split('\n').map(s => s.trim()).filter(s => s.length > 0);
    setBulkList(codes);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-12">
      {/* Header Bar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <BookOpen className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-800 leading-none">ISBN Barcode Pro</h1>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Homelab Edition</span>
            </div>
          </div>
          
          <div className="hidden md:flex bg-slate-100 p-1 rounded-xl">
            <button 
              onClick={() => setActiveTab('generate')}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${activeTab === 'generate' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Single
            </button>
            <button 
              onClick={() => setActiveTab('bulk')}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${activeTab === 'bulk' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Batch
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${activeTab === 'history' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Library
            </button>
          </div>

          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${online ? 'bg-green-50 text-green-700 border-green-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
              {online ? <Wifi size={12} /> : <WifiOff size={12} />}
              {online ? 'AI ENGINE ONLINE' : 'OFFLINE MODE'}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {activeTab === 'generate' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
                <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-widest">Manual ISBN Entry</label>
                <div className="relative">
                  <input
                    type="text"
                    value={isbn}
                    onChange={(e) => {
                      setIsbn(e.target.value);
                      setIsValid(e.target.value === '' ? null : validateIsbn(e.target.value));
                      setMetadata(null);
                    }}
                    placeholder="Enter ISBN-10 or ISBN-13..."
                    className={`w-full px-5 py-4 text-xl font-mono rounded-xl border-2 transition-all outline-none ${
                      isValid === null ? 'border-slate-200' : isValid ? 'border-green-400 bg-green-50/10' : 'border-rose-400 bg-rose-50/10'
                    }`}
                  />
                  {isValid && <Check className="absolute right-4 top-1/2 -translate-y-1/2 text-green-500" />}
                </div>
                <button
                  disabled={!isValid || loading}
                  onClick={handleLookup}
                  className="w-full mt-4 bg-slate-900 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 disabled:opacity-50 transition-all"
                >
                  {loading ? <RefreshCw className="animate-spin" /> : <ShieldCheck size={20} />}
                  {loading ? "Grounding Research..." : "Verify & Research Book"}
                </button>
              </div>

              {metadata && (
                <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex gap-6">
                    <div className="w-24 h-32 bg-slate-50 rounded-lg flex items-center justify-center border border-slate-100">
                      <BookIcon size={40} className="text-slate-300" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-xl font-bold">{metadata.title}</h3>
                        <ShieldCheck className="text-green-500" size={16} />
                      </div>
                      <p className="text-indigo-600 font-medium">by {metadata.author}</p>
                      <p className="text-xs text-slate-400 mt-2">{metadata.publisher} • {metadata.publishedDate}</p>
                    </div>
                  </div>
                  {metadata.sources && (
                    <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-2">
                      {metadata.sources.map((s, i) => (
                        <a key={i} href={s.uri} target="_blank" className="text-[10px] font-bold bg-slate-100 px-2 py-1 rounded hover:bg-indigo-100 hover:text-indigo-600">{s.title.slice(0, 15)}...</a>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h3 className="font-bold flex items-center gap-2 mb-4 text-sm"><Settings size={16}/> Configuration</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Width</label>
                    <input type="range" min="1" max="4" step="0.5" value={config.width} onChange={e => setConfig({...config, width: parseFloat(e.target.value)})} className="w-full accent-indigo-600" />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Height</label>
                    <input type="range" min="40" max="150" value={config.height} onChange={e => setConfig({...config, height: parseInt(e.target.value)})} className="w-full accent-indigo-600" />
                  </div>
                </div>
              </div>
              {isValid && isbn && <BarcodeRenderer isbn={isbn} config={config} />}
            </div>
          </div>
        )}

        {activeTab === 'bulk' && (
          <div className="space-y-6">
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <Layers className="text-indigo-600" />
                <h2 className="text-xl font-bold">Batch Generation Mode</h2>
              </div>
              <p className="text-sm text-slate-500 mb-4">Paste multiple ISBNs (one per line) to generate a library sheet.</p>
              <textarea
                value={bulkInput}
                onChange={e => setBulkInput(e.target.value)}
                placeholder="9780131495050&#10;9780596517747&#10;..."
                className="w-full h-48 p-4 font-mono text-sm border-2 border-slate-200 rounded-xl focus:border-indigo-400 outline-none"
              />
              <button 
                onClick={processBulk}
                className="mt-4 px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all"
              >
                Generate Batch
              </button>
            </div>

            {bulkList.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {bulkList.map((code, i) => (
                  <div key={i} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-[10px] font-bold text-slate-400 mb-2 uppercase">ISBN: {code}</p>
                    <BarcodeRenderer isbn={code} config={{...config, height: 60, fontSize: 14}} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3">
                <Database className="text-indigo-600" />
                <h2 className="text-xl font-bold">Local History</h2>
              </div>
              <div className="flex gap-2">
                <button onClick={handleExportData} className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-lg text-sm font-bold hover:bg-slate-200">
                  <Download size={16} /> Export JSON
                </button>
                <button onClick={() => {setHistory([]); localStorage.removeItem('isbn_history');}} className="px-4 py-2 text-rose-600 text-sm font-bold">
                  Clear
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {history.map((item, i) => (
                <div key={i} className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between hover:border-indigo-200 transition-all cursor-pointer" onClick={() => {setIsbn(item.isbn); setIsValid(true); setActiveTab('generate');}}>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-50 rounded-lg flex items-center justify-center"><BookIcon size={20} className="text-slate-300" /></div>
                    <div>
                      <p className="font-bold text-sm">{item.title || "No metadata cached"}</p>
                      <p className="text-xs font-mono text-slate-500">{item.isbn}</p>
                    </div>
                  </div>
                  <p className="text-[10px] font-bold text-slate-400">{new Date(item.date).toLocaleDateString()}</p>
                </div>
              ))}
              {history.length === 0 && <div className="text-center py-20 text-slate-400">History is empty.</div>}
            </div>
          </div>
        )}
      </main>

      <footer className="max-w-6xl mx-auto px-4 mt-8 flex flex-col md:flex-row items-center justify-between border-t border-slate-200 pt-8 gap-4">
        <div className="text-xs text-slate-400">
          © 2024 ISBN PRO • Homelab Ready • <span className="text-green-600 font-bold">PWA INSTALLED</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-[10px] text-slate-400 uppercase tracking-tighter">Grounding powered by Gemini-3 Flash</div>
        </div>
      </footer>
    </div>
  );
};

export default App;
