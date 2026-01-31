
import React, { useState, useEffect } from 'react';
import { Camera, Upload, Sparkles, ChevronRight, ShoppingBag, Palette, Shirt, User, History, Layers, X, Calendar } from 'lucide-react';
import { Gender, AnalysisResult, StyleColor, StyleVibe } from './types';
import { analyzeStyle, generateOutfitImage } from './services/geminiService';
import RecommendationCard from './components/RecommendationCard';
import ShoppingSection from './components/ShoppingSection';

const App: React.FC = () => {
  const [images, setImages] = useState<string[]>([]);
  const [gender, setGender] = useState<Gender>('Female');
  const [vibe, setVibe] = useState<StyleVibe>('Minimalist');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [outfitImages, setOutfitImages] = useState<{ top?: string; bottom?: string; shoes?: string }>({});
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('style_history');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImages(prev => [...prev, reader.result as string].slice(-3)); // Limit to last 3 for consistency
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleAnalyze = async () => {
    if (images.length === 0) return;
    setLoading(true);
    setError(null);
    setOutfitImages({});
    try {
      // Analyze using the first image for now
      const data = await analyzeStyle(images[0], gender, vibe);
      setResult(data);
      
      const newHistory = [data, ...history].slice(0, 10);
      setHistory(newHistory);
      localStorage.setItem('style_history', JSON.stringify(newHistory));

      const parts = ['top', 'bottom', 'shoes'] as const;
      parts.forEach(async (part) => {
        try {
          const imgUrl = await generateOutfitImage(
            data.recommendations.outfit[part],
            gender,
            data.skinTone
          );
          setOutfitImages(prev => ({ ...prev, [part]: imgUrl }));
        } catch (err) {
          console.error(`Failed to generate image for ${part}`, err);
        }
      });
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const ColorSection = ({ title, colors }: { title: string; colors: StyleColor[] }) => (
    <div className="mb-6 last:mb-0">
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">{title}</p>
      <div className="grid grid-cols-2 gap-4">
        {colors.map((color, idx) => (
          <div key={idx} className="flex flex-col bg-slate-50/50 rounded-xl border border-slate-100 overflow-hidden">
            <div className="h-14 w-full" style={{ backgroundColor: color.hex }} />
            <div className="p-3">
              <p className="text-[11px] font-bold text-slate-800 truncate">{color.name}</p>
              <p className="text-[9px] font-medium text-slate-400 uppercase tracking-tighter">{color.hex}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-600 p-1.5 rounded-lg shadow-sm">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-extrabold tracking-tight text-slate-800">StyleAI</span>
            </div>
            <button 
              onClick={() => setShowHistory(!showHistory)}
              className="p-2 rounded-full hover:bg-slate-50 text-slate-500 relative"
            >
              <History className="w-5 h-5" />
              {history.length > 0 && <span className="absolute top-0 right-0 w-2 h-2 bg-indigo-600 rounded-full border-2 border-white"></span>}
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {!result && !loading && (
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-[10px] font-bold uppercase mb-6">
              <Calendar className="w-3 h-3" />
              Seasonal Trend Integration: {new Date().toLocaleString('default', { month: 'long' })} Trends Live
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-6 leading-tight">
              Intelligent Fashion Personalization
            </h1>
            <p className="text-lg text-slate-500 mb-10 leading-relaxed font-medium">
              Upload multiple photos for consistent tone mapping and style preference learning.
            </p>
          </div>
        )}

        {showHistory && (
          <div className="mb-12 animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-xl font-extrabold">Styling Archive</h2>
                <button onClick={() => setShowHistory(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
              </div>
              {history.length === 0 ? (
                <p className="text-slate-400 text-sm font-medium italic">No previous curations found.</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-6">
                  {history.map((item) => (
                    <button 
                      key={item.id} 
                      onClick={() => { setResult(item); setShowHistory(false); }}
                      className="group text-left"
                    >
                      <div className="aspect-square rounded-2xl overflow-hidden mb-3 border border-slate-100 shadow-sm group-hover:ring-2 ring-indigo-500 transition-all">
                        <img src={item.image} className="w-full h-full object-cover" alt="History" />
                      </div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{new Date(item.timestamp).toLocaleDateString()}</p>
                      <p className="text-xs font-bold text-slate-700 truncate">{item.preferences.vibe} Look</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {!result && (
          <div className="max-w-5xl mx-auto grid lg:grid-cols-3 gap-8 items-start">
            {/* Column 1: Visual Inputs */}
            <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                <Camera className="w-5 h-5 text-indigo-600" />
                Capture Persona
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
                <div 
                  className={`relative h-64 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all ${
                    images.length > 0 ? 'border-indigo-500 bg-indigo-50/10' : 'border-slate-200 hover:border-indigo-400 bg-slate-50'
                  }`}
                >
                  <div className="flex flex-col items-center text-center p-4">
                    <Upload className="w-10 h-10 text-slate-300 mb-4" />
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Add Reference Photos</p>
                    <p className="text-[10px] text-slate-300 mt-2 font-medium">Up to 3 images for consistency</p>
                    <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 h-64">
                  {images.map((img, i) => (
                    <div key={i} className="relative rounded-xl overflow-hidden shadow-sm border border-slate-100 bg-slate-50">
                      <img src={img} className="w-full h-full object-cover" />
                      <button 
                        onClick={() => setImages(images.filter((_, idx) => idx !== i))}
                        className="absolute top-1 right-1 bg-white/90 p-1 rounded-full text-red-500 shadow-sm"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {Array.from({ length: 3 - images.length }).map((_, i) => (
                    <div key={i} className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 flex items-center justify-center">
                      <Layers className="w-4 h-4 text-slate-200" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Column 2: Preferences */}
            <div className="space-y-6">
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                  <User className="w-5 h-5 text-indigo-600" />
                  Gender Identity
                </h2>
                <div className="grid grid-cols-2 gap-2">
                  {(['Female', 'Male', 'Non-binary', 'Prefer not to say'] as Gender[]).map((g) => (
                    <button
                      key={g}
                      onClick={() => setGender(g)}
                      className={`py-3 px-4 rounded-xl text-[11px] font-bold border-2 transition-all text-center ${
                        gender === g 
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700' 
                        : 'border-slate-50 bg-slate-50 text-slate-500 hover:border-slate-200'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>

                <h2 className="text-lg font-bold mt-8 mb-6 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-600" />
                  Style Vibe
                </h2>
                <div className="grid grid-cols-2 gap-2">
                  {(['Minimalist', 'Bohemian', 'Streetwear', 'Professional', 'Edgy', 'Classic'] as StyleVibe[]).map((v) => (
                    <button
                      key={v}
                      onClick={() => setVibe(v)}
                      className={`py-3 px-4 rounded-xl text-[11px] font-bold border-2 transition-all text-center ${
                        vibe === v 
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700' 
                        : 'border-slate-50 bg-slate-50 text-slate-500 hover:border-slate-200'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              <button
                disabled={images.length === 0 || loading}
                onClick={handleAnalyze}
                className={`w-full py-5 rounded-3xl text-sm font-extrabold uppercase tracking-widest transition-all flex items-center justify-center gap-3 ${
                  images.length === 0 || loading ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200 shadow-xl'
                }`}
              >
                {loading ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/20 border-t-white" /> : "Initiate Styling"}
              </button>
              {error && <div className="p-4 bg-red-50 text-red-600 rounded-xl text-xs font-bold text-center border border-red-100">{error}</div>}
            </div>
          </div>
        )}

        {loading && (
          <div className="max-w-5xl mx-auto space-y-8 mt-12 animate-pulse">
            <div className="h-56 bg-white rounded-3xl border border-slate-200 shadow-sm" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="h-96 bg-white rounded-3xl border border-slate-200 shadow-sm" />
              <div className="h-96 bg-white rounded-3xl border border-slate-200 shadow-sm" />
            </div>
          </div>
        )}

        {result && !loading && (
          <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700">
            <div className="bg-white p-10 md:p-12 rounded-[2rem] shadow-sm border border-slate-200 flex flex-col md:flex-row gap-10 items-center">
              <div className="w-36 h-36 rounded-full overflow-hidden shadow-xl shrink-0 border-4 border-white ring-1 ring-slate-100">
                <img src={result.image} alt="User" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 text-center md:text-left">
                <div className="flex flex-wrap gap-2 justify-center md:justify-start mb-6">
                  <div className="px-4 py-1.5 bg-indigo-50 text-indigo-700 rounded-full text-[10px] font-black uppercase tracking-wider">
                    Persona: {result.preferences.gender} • {result.preferences.vibe}
                  </div>
                  <div className="px-4 py-1.5 bg-slate-900 text-white rounded-full text-[10px] font-black uppercase tracking-wider">
                    Tone Mapping: {result.skinTone}
                  </div>
                </div>
                <h2 className="text-3xl font-extrabold text-slate-900 mb-4">Your Intelligence Profile</h2>
                <p className="text-slate-500 leading-relaxed max-w-3xl font-medium">{result.recommendations.explanation}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              <div className="bg-white p-10 rounded-[2rem] shadow-sm border border-slate-200">
                 <div className="flex items-center gap-4 mb-10">
                  <div className="bg-indigo-50 p-2.5 rounded-xl text-indigo-600">
                    <Shirt className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-extrabold">Curated Ensemble</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <RecommendationCard title="ESSENTIAL TOP" value={result.recommendations.outfit.top} imageUrl={outfitImages.top} />
                  <RecommendationCard title="TAILORED BOTTOM" value={result.recommendations.outfit.bottom} imageUrl={outfitImages.bottom} />
                  <RecommendationCard title="FOOTWEAR" value={result.recommendations.outfit.shoes} imageUrl={outfitImages.shoes} />
                </div>
              </div>

              <div className="bg-white p-10 rounded-[2rem] shadow-sm border border-slate-200">
                <div className="flex items-center gap-4 mb-10">
                  <div className="bg-indigo-50 p-2.5 rounded-xl text-indigo-600">
                    <Palette className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-extrabold">Complementary Palette</h3>
                </div>
                <div className="space-y-4">
                  <ColorSection title="BASE COLORS" colors={result.palette.primary} />
                  <ColorSection title="SEASONAL ACCENTS" colors={result.palette.secondary} />
                </div>
              </div>
            </div>

            <ShoppingSection links={result.recommendations.shoppingLinks} />

            <div className="flex justify-center pb-20">
              <button 
                onClick={() => { setResult(null); setImages([]); setOutfitImages({}); }}
                className="px-10 py-4 bg-white border border-slate-200 text-slate-500 text-xs font-extrabold uppercase tracking-widest rounded-2xl hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm"
              >
                New Session
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
