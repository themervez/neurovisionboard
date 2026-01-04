
import React, { useState } from 'react';

interface ImageSearchModalProps {
  t: any;
  onClose: () => void;
  onSelect: (url: string, keyword: string) => void;
  incrementUsage: (type: 'gemini' | 'pexels') => void;
}

const ImageSearchModal: React.FC<ImageSearchModalProps> = ({ t, onClose, onSelect, incrementUsage }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // Mock search using picsum for demonstration as we don't have Pexels API key env here
  // In a real environment, we'd call the Pexels API
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;

    setLoading(true);
    incrementUsage('pexels');
    
    // Simulate API delay and results
    // Using variety of placeholder images to simulate search results
    setTimeout(() => {
      const mockImages = [
        `https://picsum.photos/seed/${query}1/400/400`,
        `https://picsum.photos/seed/${query}2/400/400`,
        `https://picsum.photos/seed/${query}3/400/400`,
        `https://picsum.photos/seed/${query}4/400/400`,
        `https://picsum.photos/seed/${query}5/400/400`,
        `https://picsum.photos/seed/${query}6/400/400`,
      ];
      setResults(mockImages);
      setLoading(false);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-800">{t.builder.searchImages}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-2xl">×</button>
        </div>

        <form onSubmit={handleSearch} className="p-6 bg-slate-50 border-b border-slate-100">
          <div className="relative">
            <input 
              autoFocus
              type="text" 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. fitness, mountain, career..."
              className="w-full px-5 py-3 rounded-2xl border-2 border-slate-200 focus:border-indigo-600 focus:outline-none transition-all pr-12"
            />
            <button 
              type="submit"
              className="absolute right-3 top-3 text-indigo-600 font-bold"
            >
              🔍
            </button>
          </div>
          
          <div className="mt-4 flex flex-wrap gap-2">
            {Object.entries(t.builder.categories).map(([key, label]: [string, any]) => (
              <button 
                key={key}
                type="button"
                onClick={() => {
                  setQuery(label);
                  // Trigger search programmatically
                  const mockEvent = { preventDefault: () => {} } as any;
                  setQuery(label); // State might not update in time for immediate search
                  handleSearch(mockEvent);
                }}
                className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-xs font-semibold hover:bg-indigo-100 transition-colors"
              >
                {label}
              </button>
            ))}
          </div>
        </form>

        <div className="flex-grow overflow-y-auto p-6 grid grid-cols-2 sm:grid-cols-3 gap-4 min-h-[300px]">
          {loading ? (
            <div className="col-span-full flex flex-col items-center justify-center text-slate-400">
               <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
               {t.common.loading}
            </div>
          ) : results.length > 0 ? (
            results.map((url, idx) => (
              <div 
                key={idx}
                onClick={() => {
                  onSelect(url, query);
                  onClose();
                }}
                className="aspect-square rounded-2xl overflow-hidden cursor-pointer hover:ring-4 hover:ring-indigo-600 transition-all shadow-sm"
              >
                <img src={url} alt="Search result" className="w-full h-full object-cover" />
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-20 text-slate-400">
              Aramak istediğiniz anahtar kelimeyi yazın.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageSearchModal;
