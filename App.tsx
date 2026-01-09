
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  FileText, 
  Download, 
  ChevronUp, 
  ChevronDown, 
  Plus, 
  Trash2, 
  Layout, 
  User, 
  BookOpen,
  FileJson,
  Upload,
  Palette,
  Eye,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  PenLine,
  AlignLeft,
  Columns,
  Square,
  AlertCircle,
  Hash,
  FileCode,
  ShieldAlert
} from 'lucide-react';
import { INITIAL_PAPER_DATA } from './constants';
import { PaperData, Author, ResearchSection, StyleConfig } from './types';
import ResearchPaperPreview from './components/ResearchPaperPreview';
import { exportToHtml, exportToJson, printToPdf } from './utils/export';
import { InputField } from './components/ui/FormFields';
import { FormSection, EntryWrapper } from './components/ui/Containers';
import { StyleOption } from './components/ui/StyleOption';

const App: React.FC = () => {
  const [data, setData] = useState<PaperData>(INITIAL_PAPER_DATA);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<'edit' | 'preview' | 'split'>('split');
  const [sidebarTab, setSidebarTab] = useState<'content' | 'styles'>('content');
  const [zoom, setZoom] = useState(0.8);
  const [previewHeight, setPreviewHeight] = useState(1056);
  const previewRef = useRef<HTMLDivElement>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleResize = () => {
      if (previewContainerRef.current) {
        const containerWidth = previewContainerRef.current.clientWidth;
        const padding = window.innerWidth < 768 ? 32 : 96;
        const availableWidth = containerWidth - padding;
        const paperWidth = 793; // 210mm in pixels (approx)
        if (availableWidth < paperWidth) {
          setZoom(availableWidth / paperWidth);
        } else {
          setZoom(0.8);
        }
      }
      if (previewRef.current) {
        setPreviewHeight(previewRef.current.scrollHeight);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [activeTab, data]);

  const validateEmail = (email: string) => {
    if (!email) return true; // Optional field
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const updateError = (key: string, message: string | null) => {
    setErrors(prev => {
      const next = { ...prev };
      if (message) next[key] = message;
      else delete next[key];
      return next;
    });
  };

  const updateField = (field: keyof PaperData, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
    if (field === 'title') {
      if (!value.trim()) updateError('title', 'Paper title is required');
      else if (value.length < 10) updateError('title', 'Title is too short');
      else updateError('title', null);
    }
    if (field === 'abstract' && !value.trim()) {
      updateError('abstract', 'Abstract is required for academic papers');
    } else {
      updateError('abstract', null);
    }
  };

  const updateStyle = (field: keyof StyleConfig, value: any) => {
    setData(prev => ({ ...prev, style: { ...prev.style, [field]: value } }));
  };

  const addAuthor = () => {
    const newId = Math.random().toString(36).substr(2, 9);
    const newAuthor: Author = { id: newId, name: '', dept: '', org: '', location: '', email: '' };
    setData(prev => ({ ...prev, authors: [...prev.authors, newAuthor] }));
    updateError(`author-${newId}-name`, 'Name is required');
  };

  const updateAuthor = (id: string, field: keyof Author, value: string) => {
    setData(prev => ({
      ...prev,
      authors: prev.authors.map(a => a.id === id ? { ...a, [field]: value } : a)
    }));
    
    if (field === 'name') {
      if (!value.trim()) updateError(`author-${id}-name`, 'Name is required');
      // Fix: corrected malformed template literal (mismatched backtick/single-quote)
      else updateError(`author-${id}-name`, null);
    }
    if (field === 'email') {
      if (value && !validateEmail(value)) updateError(`author-${id}-email`, 'Invalid email format');
      else updateError(`author-${id}-email`, null);
    }
  };

  const removeAuthor = (id: string) => {
    setData(prev => ({ ...prev, authors: prev.authors.filter(a => a.id !== id) }));
    Object.keys(errors).forEach(key => {
      if (key.startsWith(`author-${id}`)) updateError(key, null);
    });
  };

  const moveAuthor = (index: number, direction: 'up' | 'down') => {
    const items = [...data.authors];
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target >= 0 && target < items.length) {
      [items[index], items[target]] = [items[target], items[index]];
      setData(prev => ({ ...prev, authors: items }));
    }
  };

  const addSection = () => {
    const newId = Math.random().toString(36).substr(2, 9);
    const newSection: ResearchSection = { id: newId, title: '', content: '', level: 1 };
    setData(prev => ({ ...prev, sections: [...prev.sections, newSection] }));
    updateError(`section-${newId}-title`, 'Section title is required');
  };

  const updateSection = (id: string, field: keyof ResearchSection, value: any) => {
    setData(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === id ? { ...s, [field]: value } : s)
    }));
    if (field === 'title') {
      if (!value.trim()) updateError(`section-${id}-title`, 'Title is required');
      else updateError(`section-${id}-title`, null);
    }
  };

  const removeSection = (id: string) => {
    setData(prev => ({ ...prev, sections: prev.sections.filter(s => s.id !== id) }));
    Object.keys(errors).forEach(key => {
      if (key.startsWith(`section-${id}`)) updateError(key, null);
    });
  };

  const moveSection = (index: number, direction: 'up' | 'down') => {
    const items = [...data.sections];
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target >= 0 && target < items.length) {
      [items[index], items[target]] = [items[target], items[index]];
      setData(prev => ({ ...prev, sections: items }));
    }
  };

  const addReference = () => {
    setData(prev => ({ ...prev, references: [...prev.references, ''] }));
  };

  const updateReference = (index: number, value: string) => {
    setData(prev => ({
      ...prev,
      references: prev.references.map((r, i) => i === index ? value : r)
    }));
  };

  const removeReference = (index: number) => {
    setData(prev => ({ ...prev, references: prev.references.filter((_, i) => i !== index) }));
  };

  const validateAll = () => {
    const newErrors: Record<string, string> = {};
    if (!data.title.trim()) newErrors.title = 'Paper title is required';
    if (!data.abstract.trim()) newErrors.abstract = 'Abstract is required';
    
    data.authors.forEach(a => {
      if (!a.name.trim()) newErrors[`author-${a.id}-name`] = 'Name is required';
      if (a.email && !validateEmail(a.email)) newErrors[`author-${a.id}-email`] = 'Invalid email';
    });

    data.sections.forEach(s => {
      if (!s.title.trim()) newErrors[`section-${s.id}-title`] = 'Title is required';
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleExportAction = (action: () => void) => {
    if (validateAll()) {
      action();
    } else {
      setSidebarTab('content');
      alert("Please fix the errors in your form before exporting.");
    }
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.title && json.authors) {
          setData(json as PaperData);
          setErrors({});
        }
      } catch (err) { alert("Invalid file format."); }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const isPreviewOnly = activeTab === 'preview';
  const hasErrors = Object.keys(errors).length > 0;

  return (
    <div className="h-screen flex flex-col md:flex-row overflow-hidden bg-slate-50">
      <aside className={`w-full md:w-1/2 lg:w-5/12 xl:w-4/12 flex flex-col h-screen border-r border-slate-200 bg-white shadow-xl z-20 transition-all duration-300 no-print 
        ${activeTab === 'preview' ? 'hidden md:flex' : 'flex'}
        ${isPreviewOnly ? 'md:-translate-x-full md:w-0 overflow-hidden opacity-0' : 'translate-x-0 opacity-100'}`}>
        
        <header className="p-4 border-b border-slate-200 bg-white flex items-center justify-between shrink-0 z-30">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-600 rounded-lg"><FileText className="w-5 h-5 text-white" /></div>
            <h1 className="font-bold text-slate-800 tracking-tight">Form2<span className="text-indigo-600">Paper</span></h1>
          </div>
          <div className="flex gap-1 items-center">
            <input type="file" ref={fileInputRef} onChange={handleImportJson} className="hidden" accept=".json" />
            <button onClick={() => fileInputRef.current?.click()} className="p-2 hover:bg-slate-200 rounded-md transition-colors text-slate-600" title="Import JSON"><Upload className="w-4 h-4" /></button>
            <button onClick={() => exportToJson(data)} className="p-2 hover:bg-slate-200 rounded-md transition-colors text-slate-600" title="Export JSON"><FileJson className="w-4 h-4" /></button>
            <div className="w-[1px] h-4 bg-slate-200 mx-1"></div>
            <button onClick={() => handleExportAction(() => exportToHtml(data))} className="flex items-center gap-1.5 px-3 py-1.5 text-indigo-600 border border-indigo-200 rounded-md text-sm font-medium hover:bg-indigo-50 transition-all" title="Export as standalone HTML file">
              <FileCode className="w-4 h-4" />
              <span>HTML</span>
            </button>
            <button onClick={() => handleExportAction(() => printToPdf())} className="px-3 py-1.5 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700 transition-all shadow-sm">
              PDF
            </button>
          </div>
        </header>

        <div className="flex bg-slate-50 border-b border-slate-200 shrink-0 p-1">
          <button onClick={() => setSidebarTab('content')} className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-md transition-all ${sidebarTab === 'content' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
            <PenLine className="w-3.5 h-3.5" />
            Content
            {hasErrors && <span className="w-2 h-2 rounded-full bg-red-500 ml-1"></span>}
          </button>
          <button onClick={() => setSidebarTab('styles')} className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-md transition-all ${sidebarTab === 'styles' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}><Palette className="w-3.5 h-3.5" />Formatting</button>
        </div>

        {sidebarTab === 'styles' && (
          <div className="flex-1 overflow-y-auto p-6 bg-slate-50/30 space-y-8">
            <StyleOption label="Layout Structure" icon={<Columns className="w-3.5 h-3.5" />}>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => updateStyle('columnLayout', '1-column')} className={`py-2 text-[10px] font-bold rounded border transition-all ${data.style.columnLayout === '1-column' ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-600'}`}>1 COLUMN</button>
                <button onClick={() => updateStyle('columnLayout', '2-column')} className={`py-2 text-[10px] font-bold rounded border transition-all ${data.style.columnLayout === '2-column' ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-600'}`}>2 COLUMNS (IEEE)</button>
              </div>
            </StyleOption>
            <StyleOption label="Base Font" icon={<AlignLeft className="w-3.5 h-3.5" />}>
               <select value={data.style.fontFamily} onChange={e => updateStyle('fontFamily', e.target.value)} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-md text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20">
                  <option value="Times New Roman" className="text-slate-900">Times New Roman</option>
                  <option value="Arial" className="text-slate-900">Arial</option>
                  <option value="Helvetica" className="text-slate-900">Helvetica</option>
               </select>
            </StyleOption>
             <StyleOption label="Margin (inches)" icon={<Square className="w-3.5 h-3.5" />}>
              <input type="range" min="0.5" max="1.5" step="0.05" value={data.style.marginSize} onChange={e => updateStyle('marginSize', parseFloat(e.target.value))} className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
              <div className="text-center text-xs mt-1 text-slate-600">{data.style.marginSize} in</div>
            </StyleOption>
          </div>
        )}

        {sidebarTab === 'content' && (
          <div className="flex-1 overflow-y-auto p-6 space-y-10 bg-white pb-24">
            {hasErrors && (
              <div className="bg-red-50 border border-red-100 rounded-lg p-3 flex items-start gap-3 text-red-700 animate-in fade-in slide-in-from-top-2">
                <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider mb-1">Missing Requirements</h4>
                  <p className="text-xs">Your paper has {Object.keys(errors).length} validation issues that need attention.</p>
                </div>
              </div>
            )}

            <section className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2"><FileText className="w-5 h-5 text-indigo-600" /><h2 className="font-bold text-slate-800">Paper Header</h2></div>
              <InputField label="Paper Title" value={data.title} onChange={v => updateField('title', v)} placeholder="Enter paper title..." required error={errors.title} />
            </section>

            <FormSection icon={<User className="w-5 h-5 text-indigo-600" />} title="Authors" onAdd={addAuthor}>
              {data.authors.map((author, idx) => (
                <EntryWrapper key={author.id} onRemove={() => removeAuthor(author.id)} onMoveUp={idx > 0 ? () => moveAuthor(idx, 'up') : undefined} onMoveDown={idx < data.authors.length - 1 ? () => moveAuthor(idx, 'down') : undefined}>
                  <InputField label="Name" value={author.name} onChange={v => updateAuthor(author.id, 'name', v)} required error={errors[`author-${author.id}-name`]} />
                  <div className="grid grid-cols-2 gap-3">
                    <InputField label="Department" value={author.dept} onChange={v => updateAuthor(author.id, 'dept', v)} />
                    <InputField label="Organization" value={author.org} onChange={v => updateAuthor(author.id, 'org', v)} />
                  </div>
                  <InputField label="Location (City, Country)" value={author.location} onChange={v => updateAuthor(author.id, 'location', v)} />
                  <InputField label="Email / ORCID" value={author.email} onChange={v => updateAuthor(author.id, 'email', v)} error={errors[`author-${author.id}-email`]} />
                </EntryWrapper>
              ))}
            </FormSection>

            <section className="space-y-4">
               <div className="flex items-center gap-2 border-b border-slate-100 pb-2"><BookOpen className="w-5 h-5 text-indigo-600" /><h2 className="font-bold text-slate-800">Abstract & Keywords</h2></div>
               <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Abstract Content <span className="text-red-500">*</span></label>
                    <span className={`text-[9px] font-bold ${data.abstract.length > 2000 ? 'text-orange-500' : 'text-slate-400'}`}>{data.abstract.length} chars</span>
                  </div>
                  <textarea value={data.abstract} onChange={e => updateField('abstract', e.target.value)} className={`w-full px-3 py-2 bg-white border ${errors.abstract ? 'border-red-300 focus:ring-red-500/10' : 'border-slate-200 focus:ring-indigo-500/20'} rounded-md text-sm text-slate-900 h-32 focus:outline-none focus:ring-2 transition-all outline-none`} placeholder="Paste your abstract here..." />
                  {errors.abstract && <p className="text-[10px] text-red-500 font-medium">{errors.abstract}</p>}
               </div>
               <InputField label="Index Terms (Keywords)" value={data.keywords} onChange={v => updateField('keywords', v)} placeholder="e.g., Artificial Intelligence, Sensors..." />
            </section>

            <FormSection icon={<Layout className="w-5 h-5 text-indigo-600" />} title="Paper Sections" onAdd={addSection}>
              {data.sections.map((section, idx) => (
                <EntryWrapper key={section.id} onRemove={() => removeSection(section.id)} onMoveUp={idx > 0 ? () => moveSection(idx, 'up') : undefined} onMoveDown={idx < data.sections.length - 1 ? () => moveSection(idx, 'down') : undefined}>
                  <div className="flex gap-2 items-end">
                    <InputField label="Section Title" value={section.title} onChange={v => updateSection(section.id, 'title', v)} required error={errors[`section-${section.id}-title`]} />
                    <div className="w-24">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Level</label>
                      <select value={section.level} onChange={e => updateSection(section.id, 'level', parseInt(e.target.value))} className="w-full px-2 py-2 bg-white border border-slate-200 rounded-md text-sm text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500/20">
                        <option value={1} className="text-slate-900">Heading 1</option>
                        <option value={2} className="text-slate-900">Heading 2</option>
                        <option value={3} className="text-slate-900">Heading 3</option>
                      </select>
                    </div>
                  </div>
                  <textarea value={section.content} onChange={e => updateSection(section.id, 'content', e.target.value)} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-md text-sm text-slate-900 h-32 focus:ring-2 focus:ring-indigo-500/20 outline-none mt-2 transition-all" placeholder="Section content..." />
                </EntryWrapper>
              ))}
            </FormSection>

            <section className="space-y-4">
               <div className="flex items-center gap-2 border-b border-slate-100 pb-2"><Hash className="w-5 h-5 text-indigo-600" /><h2 className="font-bold text-slate-800">Acknowledgment & References</h2></div>
               <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Acknowledgment</label>
                  <textarea value={data.acknowledgment} onChange={e => updateField('acknowledgment', e.target.value)} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-md text-sm text-slate-900 h-20 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all" />
               </div>
               <div className="space-y-3">
                  <div className="flex items-center justify-between"><label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">References</label><button onClick={addReference} className="text-[10px] font-bold text-indigo-600 uppercase flex items-center gap-1 hover:text-indigo-700 transition-colors"><Plus className="w-3 h-3" /> Add Ref</button></div>
                  {data.references.map((ref, idx) => (
                    <div key={idx} className="flex gap-2 group">
                      <textarea value={ref} onChange={e => updateReference(idx, e.target.value)} className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-md text-sm text-slate-900 h-16 outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all placeholder:text-slate-300" placeholder={`[${idx+1}] Reference details (Author, "Title," Journal...)`} />
                      <button onClick={() => removeReference(idx)} className="p-2 text-slate-300 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
               </div>
            </section>
          </div>
        )}
      </aside>

      <main className={`flex-1 overflow-hidden bg-slate-100 flex flex-col relative no-print 
          ${activeTab === 'edit' ? 'hidden md:flex' : 'flex'} 
          ${isPreviewOnly ? 'md:w-full' : ''}`}
      >
        <header className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-white/90 backdrop-blur border border-slate-200 p-1.5 rounded-full shadow-lg z-40 transition-all hover:bg-white">
          <div className="flex items-center border-r border-slate-200 pr-1 mr-1">
            <button onClick={() => setZoom(z => Math.max(0.3, z - 0.1))} className="p-1.5 hover:bg-slate-100 rounded-full text-slate-600 transition-colors"><ZoomOut className="w-4 h-4" /></button>
            <span className="text-[10px] font-bold text-slate-500 w-10 text-center select-none">{Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom(z => Math.min(2.0, z + 0.1))} className="p-1.5 hover:bg-slate-100 rounded-full text-slate-600 transition-colors"><ZoomIn className="w-4 h-4" /></button>
            <button onClick={() => setZoom(0.8)} className="p-1.5 hover:bg-slate-100 rounded-full text-slate-600 transition-colors" title="Default Zoom"><RotateCcw className="w-3.5 h-3.5" /></button>
          </div>
          <button onClick={() => setActiveTab(activeTab === 'preview' ? 'split' : 'preview')} className={`p-1.5 rounded-full transition-all ${isPreviewOnly ? 'bg-indigo-600 text-white' : 'hover:bg-slate-100 text-slate-600'}`}>{isPreviewOnly ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}</button>
        </header>

        <div ref={previewContainerRef} className="flex-1 overflow-auto bg-slate-100 scroll-smooth p-4 md:p-12">
          <div className="mx-auto flex justify-center pt-16 pb-32" style={{ width: `${793 * zoom}px`, minHeight: `${previewHeight * zoom}px` }}>
            <div ref={previewRef} className="bg-white shadow-2xl origin-top transition-all duration-150" style={{ width: '793px', minWidth: '793px', transform: `scale(${zoom})`, height: 'fit-content' }}>
              <ResearchPaperPreview data={data} />
            </div>
          </div>
        </div>
      </main>

      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 md:hidden flex gap-1 bg-slate-900/95 backdrop-blur-md text-white px-2 py-2 rounded-full shadow-2xl z-50 border border-white/10 no-print">
        <button onClick={() => setActiveTab('edit')} className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold transition-all ${activeTab === 'edit' ? 'bg-white text-slate-900 shadow-lg' : 'text-white hover:bg-white/10'}`}>Edit</button>
        <button onClick={() => setActiveTab('preview')} className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold transition-all ${activeTab === 'preview' ? 'bg-white text-slate-900 shadow-lg' : 'text-white hover:bg-white/10'}`}>Preview</button>
      </div>
    </div>
  );
};

export default App;
