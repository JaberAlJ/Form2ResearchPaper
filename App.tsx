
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
  ShieldAlert,
  Image as ImageIcon,
  Table as TableIcon,
  List,
  Variable,
  Bookmark,
  Loader2,
  Moon,
  Sun
} from 'lucide-react';
import { INITIAL_PAPER_DATA } from './constants';
import { PaperData, Author, ResearchSection, StyleConfig, Figure, Table, Equation, Reference } from './types';
import ResearchPaperPreview from './components/ResearchPaperPreview';
import { exportToHtml, exportToJson, printToPdf } from './utils/export';
import { InputField, ImageUploader, TableEditor } from './components/ui/FormFields';
import { FormSection, EntryWrapper } from './components/ui/Containers';
import { StyleOption } from './components/ui/StyleOption';

const App: React.FC = () => {
  const [data, setData] = useState<PaperData>(INITIAL_PAPER_DATA);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const [sidebarTab, setSidebarTab] = useState<'content' | 'styles'>('content');
  const [zoom, setZoom] = useState(0.8);
  const [previewHeight, setPreviewHeight] = useState(1056);
  const [showCitationPicker, setShowCitationPicker] = useState<string | null>(null); // section ID
  const [isExporting, setIsExporting] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const previewRef = useRef<HTMLDivElement>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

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
    if (!email) return true;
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
      else updateError(`author-${id}-name`, null);
    }
    if (field === 'email') {
      if (value && !validateEmail(value)) updateError(`author-${id}-email`, 'Invalid email format');
      else updateError(`author-${id}-email`, null);
    }
  };

  const removeAuthor = (id: string) => {
    setData(prev => ({ ...prev, authors: prev.authors.filter(a => a.id !== id) }));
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
    const newSection: ResearchSection = { id: newId, title: '', content: '', level: 1, figures: [], tables: [], bulletPoints: [], equations: [] };
    setData(prev => ({ ...prev, sections: [...prev.sections, newSection] }));
    updateError(`section-${newId}-title`, 'Section title is required');
  };

  const updateSection = (id: string, field: keyof ResearchSection, value: any) => {
    setData(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === id ? { ...s, [field]: value } : s)
    }));
    if (field === 'title' && typeof value === 'string') {
      if (!value.trim()) updateError(`section-${id}-title`, 'Title is required');
      else updateError(`section-${id}-title`, null);
    }
  };

  const addFigureToSection = (sectionId: string) => {
    const figId = Math.random().toString(36).substr(2, 5);
    const newFig: Figure = { id: figId, imageData: '', caption: '' };
    setData(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === sectionId ? { ...s, figures: [...(s.figures || []), newFig] } : s)
    }));
  };

  const updateFigureInSection = (sectionId: string, figId: string, field: keyof Figure, value: string) => {
    setData(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === sectionId ? {
        ...s,
        figures: s.figures?.map(f => f.id === figId ? { ...f, [field]: value } : f)
      } : s)
    }));
  };

  const removeFigureFromSection = (sectionId: string, figId: string) => {
    setData(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === sectionId ? {
        ...s,
        figures: s.figures?.filter(f => f.id !== figId)
      } : s)
    }));
  };

  const addTableToSection = (sectionId: string) => {
    const tabId = Math.random().toString(36).substr(2, 5);
    const newTable: Table = { id: tabId, rows: [['Header 1', 'Header 2', 'Header 3'], ['', '', '']], caption: '' };
    setData(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === sectionId ? { ...s, tables: [...(s.tables || []), newTable] } : s)
    }));
  };

  const updateTableInSection = (sectionId: string, tabId: string, field: keyof Table, value: any) => {
    setData(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === sectionId ? {
        ...s,
        tables: s.tables?.map(t => t.id === tabId ? { ...t, [field]: value } : t)
      } : s)
    }));
  };

  const removeTableFromSection = (sectionId: string, tabId: string) => {
    setData(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === sectionId ? {
        ...s,
        tables: s.tables?.filter(t => t.id !== tabId)
      } : s)
    }));
  };

  const addEquationToSection = (sectionId: string) => {
    const eqId = Math.random().toString(36).substr(2, 5);
    const newEq: Equation = { id: eqId, latex: '' };
    setData(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === sectionId ? { ...s, equations: [...(s.equations || []), newEq] } : s)
    }));
  };

  const updateEquationInSection = (sectionId: string, eqId: string, field: keyof Equation, value: string) => {
    setData(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === sectionId ? {
        ...s,
        equations: s.equations?.map(e => e.id === eqId ? { ...e, [field]: value } : e)
      } : s)
    }));
  };

  const removeEquationFromSection = (sectionId: string, eqId: string) => {
    setData(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === sectionId ? {
        ...s,
        equations: s.equations?.filter(e => e.id !== eqId)
      } : s)
    }));
  };

  const addBulletToSection = (sectionId: string) => {
    setData(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === sectionId ? {
        ...s,
        bulletPoints: [...(s.bulletPoints || []), '']
      } : s)
    }));
  };

  const updateBulletInSection = (sectionId: string, index: number, value: string) => {
    setData(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === sectionId ? {
        ...s,
        bulletPoints: s.bulletPoints?.map((b, i) => i === index ? value : b)
      } : s)
    }));
  };

  const removeBulletFromSection = (sectionId: string, index: number) => {
    setData(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === sectionId ? {
        ...s,
        bulletPoints: s.bulletPoints?.filter((_, i) => i !== index)
      } : s)
    }));
  };

  const removeSection = (id: string) => {
    setData(prev => ({ ...prev, sections: prev.sections.filter(s => s.id !== id) }));
  };

  const moveSection = (index: number, direction: 'up' | 'down') => {
    const items = [...data.sections];
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target >= 0 && target < items.length) {
      [items[index], items[target]] = [items[target], items[index]];
      setData(prev => ({ ...prev, sections: items }));
    }
  };

  const insertCitation = (sectionId: string, refId: string) => {
    const section = data.sections.find(s => s.id === sectionId);
    if (!section) return;

    const citationTag = `[cite:${refId}]`;
    updateSection(sectionId, 'content', section.content + " " + citationTag);
    setShowCitationPicker(null);
  };

  const validateAll = () => {
    const newErrors: Record<string, string> = {};
    if (!data.title.trim()) newErrors.title = 'Paper title is required';
    if (!data.abstract.trim()) newErrors.abstract = 'Abstract is required';
    data.authors.forEach(a => { if (!a.name.trim()) newErrors[`author-${a.id}-name`] = 'Name is required'; });
    data.sections.forEach(s => { if (!s.title.trim()) newErrors[`section-${s.id}-title`] = 'Title is required'; });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleExportAction = (action: () => void) => {
    if (validateAll()) {
      setIsExporting(true);
      // Brief delay to allow UI to reflect state and show feedback
      setTimeout(() => {
        try {
          action();
        } finally {
          setIsExporting(false);
        }
      }, 500);
    } else {
      setSidebarTab('content');
      alert("Please fix the validation errors in your form before exporting.");
    }
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.title && json.authors) { setData(json as PaperData); setErrors({}); }
      } catch (err) { alert("Invalid file format."); }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const isPreviewOnly = activeTab === 'preview';
  const hasErrors = Object.keys(errors).length > 0;

  return (
    <div className="h-screen flex flex-col md:flex-row overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <aside className={`w-full md:w-1/2 lg:w-5/12 xl:w-4/12 flex flex-col h-screen border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl z-20 transition-all duration-300 no-print 
        ${activeTab === 'preview' ? 'hidden md:flex' : 'flex'}
        ${isPreviewOnly ? 'md:-translate-x-full md:w-0 overflow-hidden opacity-0' : 'translate-x-0 opacity-100'}`}>

        <header className="p-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between shrink-0 z-30">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-600 rounded-lg"><FileText className="w-5 h-5 text-white" /></div>
            <h1 className="font-bold text-slate-800 dark:text-slate-100 tracking-tight">Form2<span className="text-indigo-600">Paper</span></h1>
          </div>
          <div className="flex gap-1 items-center">
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors text-slate-600 dark:text-slate-400 mr-1"
              title={isDarkMode ? "Light Mode" : "Dark Mode"}
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <input type="file" ref={fileInputRef} onChange={handleImportJson} className="hidden" accept=".json" />
            <button disabled={isExporting} onClick={() => fileInputRef.current?.click()} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-md transition-colors text-slate-600 dark:text-slate-400 disabled:opacity-50" title="Import JSON"><Upload className="w-4 h-4" /></button>
            <button disabled={isExporting} onClick={() => exportToJson(data)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-md transition-colors text-slate-600 dark:text-slate-400 disabled:opacity-50" title="Export JSON"><FileJson className="w-4 h-4" /></button>
            <div className="w-[1px] h-4 bg-slate-200 dark:bg-slate-800 mx-1"></div>
            <button
              disabled={isExporting}
              onClick={() => handleExportAction(() => exportToHtml(data, isDarkMode))}
              className="flex items-center gap-1.5 px-3 py-1.5 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900 rounded-md text-sm font-medium hover:bg-indigo-50 dark:hover:bg-indigo-950 transition-all disabled:opacity-50"
              title="Export as standalone HTML file"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileCode className="w-4 h-4" />}
              <span>{isExporting ? '...' : 'HTML'}</span>
            </button>
            <button
              disabled={isExporting}
              onClick={() => handleExportAction(() => printToPdf())}
              className="px-3 py-1.5 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700 transition-all shadow-sm disabled:bg-indigo-400"
            >
              {isExporting ? 'Exporting...' : 'PDF'}
            </button>
          </div>
        </header>

        <div className="flex bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 shrink-0 p-1">
          <button onClick={() => setSidebarTab('content')} className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-md transition-all ${sidebarTab === 'content' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}>
            <PenLine className="w-3.5 h-3.5" />
            Content
            {hasErrors && <span className="w-2 h-2 rounded-full bg-red-500 ml-1"></span>}
          </button>
          <button onClick={() => setSidebarTab('styles')} className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-md transition-all ${sidebarTab === 'styles' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}><Palette className="w-3.5 h-3.5" />Formatting</button>
        </div>

        {sidebarTab === 'styles' && (
          <div className="flex-1 overflow-y-auto p-6 bg-slate-50/30 dark:bg-slate-900/30 space-y-8">
            <StyleOption label="Layout Structure" icon={<Columns className="w-3.5 h-3.5" />}>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => updateStyle('columnLayout', '1-column')} className={`py-2 text-[10px] font-bold rounded border transition-all ${data.style.columnLayout === '1-column' ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}>1 COLUMN</button>
                <button onClick={() => updateStyle('columnLayout', '2-column')} className={`py-2 text-[10px] font-bold rounded border transition-all ${data.style.columnLayout === '2-column' ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}>2 COLUMNS (IEEE)</button>
              </div>
            </StyleOption>
            <StyleOption label="Base Font" icon={<AlignLeft className="w-3.5 h-3.5" />}>
              <select value={data.style.fontFamily} onChange={e => updateStyle('fontFamily', e.target.value)} className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20">
                <option value="Times New Roman">Times New Roman</option>
                <option value="Arial">Arial</option>
                <option value="Helvetica">Helvetica</option>
              </select>
            </StyleOption>
            <StyleOption label="Margin (inches)" icon={<Square className="w-3.5 h-3.5" />}>
              <input type="range" min="0.5" max="1.5" step="0.05" value={data.style.marginSize} onChange={e => updateStyle('marginSize', parseFloat(e.target.value))} className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
              <div className="text-center text-xs mt-1 text-slate-600 dark:text-slate-400">{data.style.marginSize} in</div>
            </StyleOption>
          </div>
        )}

        {sidebarTab === 'content' && (
          <div className="flex-1 overflow-y-auto p-6 space-y-10 bg-white dark:bg-slate-900 pb-24 relative">
            {hasErrors && (
              <div className="bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/50 rounded-lg p-3 flex items-start gap-3 text-red-700 dark:text-red-400">
                <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                <p className="text-xs">Your paper has validation issues that need attention.</p>
              </div>
            )}

            <section className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2"><FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400" /><h2 className="font-bold text-slate-800 dark:text-slate-100">Paper Header</h2></div>
              <InputField label="Paper Title" value={data.title} onChange={v => updateField('title', v)} placeholder="Enter paper title..." required error={errors.title} />
            </section>

            <FormSection icon={<User className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />} title="Authors" onAdd={addAuthor}>
              {data.authors.map((author, idx) => (
                <EntryWrapper key={author.id} onRemove={() => removeAuthor(author.id)} onMoveUp={idx > 0 ? () => moveAuthor(idx, 'up') : undefined} onMoveDown={idx < data.authors.length - 1 ? () => moveAuthor(idx, 'down') : undefined}>
                  <InputField label="Name" value={author.name} onChange={v => updateAuthor(author.id, 'name', v)} required error={errors[`author-${author.id}-name`]} />
                  <div className="grid grid-cols-2 gap-3">
                    <InputField label="Department" value={author.dept} onChange={v => updateAuthor(author.id, 'dept', v)} />
                    <InputField label="Organization" value={author.org} onChange={v => updateAuthor(author.id, 'org', v)} />
                  </div>
                  <InputField label="Email" value={author.email} onChange={v => updateAuthor(author.id, 'email', v)} error={errors[`author-${author.id}-email`]} />
                </EntryWrapper>
              ))}
            </FormSection>

            <section className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2"><BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" /><h2 className="font-bold text-slate-800 dark:text-slate-100">Abstract & Keywords</h2></div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Abstract Content *</label>
                <textarea value={data.abstract} onChange={e => updateField('abstract', e.target.value)} className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-sm text-slate-900 dark:text-slate-100 h-32 outline-none focus:ring-2 focus:ring-indigo-500/20" />
              </div>
              <InputField label="Index Terms (Keywords)" value={data.keywords} onChange={v => updateField('keywords', v)} />
            </section>

            <FormSection icon={<Layout className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />} title="Paper Sections" onAdd={addSection}>
              {data.sections.map((section, idx) => (
                <EntryWrapper key={section.id} onRemove={() => removeSection(section.id)} onMoveUp={idx > 0 ? () => moveSection(idx, 'up') : undefined} onMoveDown={idx < data.sections.length - 1 ? () => moveSection(idx, 'down') : undefined}>
                  <div className="flex gap-2 items-end mb-2">
                    <InputField label="Section Title" value={section.title} onChange={v => updateSection(section.id, 'title', v)} required error={errors[`section-${section.id}-title`]} />
                    <select value={section.level} onChange={e => updateSection(section.id, 'level', parseInt(e.target.value))} className="px-2 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-sm text-slate-900 dark:text-slate-100 outline-none">
                      <option value={1}>H1</option><option value={2}>H2</option><option value={3}>H3</option>
                    </select>
                  </div>

                  <div className="relative group/textarea">
                    <textarea
                      value={section.content}
                      onChange={e => updateSection(section.id, 'content', e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-sm text-slate-900 dark:text-slate-100 h-32 outline-none focus:ring-2 focus:ring-indigo-500/20"
                      placeholder="Content... (supports $...$ for LaTeX)"
                    />
                    <button
                      onClick={() => setShowCitationPicker(section.id)}
                      className="absolute bottom-2 right-2 p-1.5 bg-slate-100 dark:bg-slate-700 hover:bg-indigo-600 hover:text-white text-slate-500 dark:text-slate-400 rounded transition-all opacity-0 group-hover/textarea:opacity-100 flex items-center gap-1 text-[10px] font-bold"
                      title="Insert Citation"
                    >
                      <Bookmark className="w-3 h-3" /> CITE
                    </button>
                  </div>

                  {/* Bullet Points Management */}
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Bullet Points</span>
                      <button
                        onClick={() => addBulletToSection(section.id)}
                        className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-bold text-[10px] uppercase transition-colors"
                      >
                        <Plus className="w-3 h-3" /> Add Bullet
                      </button>
                    </div>
                    {section.bulletPoints?.map((bullet, bIdx) => (
                      <div key={bIdx} className="flex gap-2 items-start">
                        <textarea
                          value={bullet}
                          onChange={e => updateBulletInSection(section.id, bIdx, e.target.value)}
                          className="flex-1 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-sm text-slate-900 dark:text-slate-100 min-h-[40px] outline-none focus:ring-2 focus:ring-indigo-500/20"
                          placeholder="List item... (supports $...$ for LaTeX)"
                        />
                        <button
                          onClick={() => removeBulletFromSection(section.id, bIdx)}
                          className="p-2 text-slate-300 dark:text-slate-600 hover:text-red-500 transition-colors mt-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Attachments UI */}
                  <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Attachments</span>
                      <div className="flex gap-2">
                        <button onClick={() => addFigureToSection(section.id)} className="flex items-center gap-1 text-[9px] font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 bg-indigo-50 dark:bg-indigo-950 px-2 py-1 rounded">
                          <ImageIcon className="w-3 h-3" /> Figure
                        </button>
                        <button onClick={() => addTableToSection(section.id)} className="flex items-center gap-1 text-[9px] font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 bg-indigo-50 dark:bg-indigo-950 px-2 py-1 rounded">
                          <TableIcon className="w-3 h-3" /> Table
                        </button>
                        <button onClick={() => addEquationToSection(section.id)} className="flex items-center gap-1 text-[9px] font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 bg-indigo-50 dark:bg-indigo-950 px-2 py-1 rounded">
                          <Variable className="w-3 h-3" /> Equation
                        </button>
                      </div>
                    </div>

                    {section.figures?.map(fig => (
                      <div key={fig.id} className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg space-y-2">
                        <div className="flex items-center justify-between"><span className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase">Figure</span><button onClick={() => removeFigureFromSection(section.id, fig.id)} className="text-slate-300 dark:text-slate-600 hover:text-red-500"><Trash2 className="w-3 h-3" /></button></div>
                        <ImageUploader imageData={fig.imageData} onUpload={(base64) => updateFigureInSection(section.id, fig.id, 'imageData', base64)} onRemove={() => updateFigureInSection(section.id, fig.id, 'imageData', '')} />
                        <InputField label="Figure Caption" value={fig.caption} onChange={v => updateFigureInSection(section.id, fig.id, 'caption', v)} placeholder="e.g. System architecture diagram" />
                      </div>
                    ))}

                    {section.tables?.map(tab => (
                      <div key={tab.id} className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg space-y-2">
                        <div className="flex items-center justify-between"><span className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase">Table</span><button onClick={() => removeTableFromSection(section.id, tab.id)} className="text-slate-300 dark:text-slate-600 hover:text-red-500"><Trash2 className="w-3 h-3" /></button></div>
                        <TableEditor rows={tab.rows} onChange={(newRows) => updateTableInSection(section.id, tab.id, 'rows', newRows)} />
                        <InputField label="Table Caption" value={tab.caption} onChange={v => updateTableInSection(section.id, tab.id, 'caption', v)} placeholder="e.g. Comparison of results" />
                      </div>
                    ))}

                    {section.figures?.map(fig => (
                      <div key={fig.id} className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg space-y-2">
                        <div className="flex items-center justify-between"><span className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase">Figure</span><button onClick={() => removeFigureFromSection(section.id, fig.id)} className="text-slate-300 dark:text-slate-600 hover:text-red-500"><Trash2 className="w-3 h-3" /></button></div>
                        <ImageUploader imageData={fig.imageData} onUpload={(base64) => updateFigureInSection(section.id, fig.id, 'imageData', base64)} onRemove={() => updateFigureInSection(section.id, fig.id, 'imageData', '')} />
                        <InputField label="Figure Caption" value={fig.caption} onChange={v => updateFigureInSection(section.id, fig.id, 'caption', v)} placeholder="e.g. System architecture diagram" />
                      </div>
                    ))}

                    {section.equations?.map(eq => (
                      <div key={eq.id} className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg space-y-2">
                        <div className="flex items-center justify-between"><span className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase">Equation (LaTeX)</span><button onClick={() => removeEquationFromSection(section.id, eq.id)} className="text-slate-300 dark:text-slate-600 hover:text-red-500"><Trash2 className="w-3 h-3" /></button></div>
                        <textarea
                          value={eq.latex}
                          onChange={e => updateEquationInSection(section.id, eq.id, 'latex', e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md text-sm font-mono text-slate-900 dark:text-slate-100 h-20 outline-none focus:ring-2 focus:ring-indigo-500/20"
                          placeholder="e.g. E = mc^2"
                        />
                      </div>
                    ))}
                  </div>
                </EntryWrapper>
              ))}
            </FormSection>

            <section className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2"><Hash className="w-5 h-5 text-indigo-600 dark:text-indigo-400" /><h2 className="font-bold text-slate-800 dark:text-slate-100">Acknowledgments & Refs</h2></div>
              <textarea value={data.acknowledgment} onChange={e => updateField('acknowledgment', e.target.value)} className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-sm text-slate-900 dark:text-slate-100 h-20 outline-none focus:ring-2 focus:ring-indigo-500/20" placeholder="Acknowledgment..." />
              <div className="space-y-2">
                <div className="flex justify-between items-center"><label className="text-[10px] font-bold text-slate-500 dark:text-slate-400">References</label><button onClick={() => setData(prev => ({ ...prev, references: [...prev.references, { id: Math.random().toString(36).substr(2, 5), text: '' }] }))} className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold uppercase"><Plus className="w-3 h-3 inline" /> Add</button></div>
                {data.references.map((ref, idx) => (
                  <div key={ref.id} className="flex gap-2">
                    <textarea
                      value={ref.text}
                      onChange={e => setData(prev => ({ ...prev, references: prev.references.map((r) => r.id === ref.id ? { ...r, text: e.target.value } : r) }))}
                      className="flex-1 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-sm text-slate-900 dark:text-slate-100 h-16 outline-none focus:ring-2 focus:ring-indigo-500/20"
                      placeholder={`[${idx + 1}]`}
                    />
                    <button
                      onClick={() => setData(prev => ({ ...prev, references: prev.references.filter((r) => r.id !== ref.id) }))}
                      className="text-slate-300 dark:text-slate-600 hover:text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Citation Picker Overlay */}
            {showCitationPicker && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
                <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                  <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
                    <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                      <Bookmark className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> Insert Citation
                    </h3>
                    <button onClick={() => setShowCitationPicker(null)} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-colors text-slate-500 dark:text-slate-400">
                      <ChevronDown className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="max-h-[60vh] overflow-y-auto p-2 space-y-1">
                    {data.references.length === 0 ? (
                      <div className="p-8 text-center text-slate-400 dark:text-slate-600">
                        <Bookmark className="w-8 h-8 mx-auto mb-2 opacity-20" />
                        <p className="text-sm">No references found. Add some in the References section below.</p>
                      </div>
                    ) : (
                      data.references.map((ref, idx) => (
                        <button
                          key={ref.id}
                          onClick={() => insertCitation(showCitationPicker, ref.id)}
                          className="w-full text-left p-3 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-lg transition-colors border border-transparent hover:border-indigo-100 dark:hover:border-indigo-900/50 flex gap-3 group"
                        >
                          <span className="text-xs font-bold text-indigo-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-300">[{idx + 1}]</span>
                          <span className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{ref.text || "(Empty Reference)"}</span>
                        </button>
                      ))
                    )}
                  </div>
                  <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-end">
                    <button onClick={() => setShowCitationPicker(null)} className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors">Cancel</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </aside>

      <main className={`flex-1 overflow-hidden bg-slate-100 dark:bg-slate-950 flex flex-col relative no-print ${activeTab === 'edit' ? 'hidden md:flex' : 'flex'}`}>
        {/* Floating Toolbar with Dark Background for High Contrast */}
        <header className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-slate-900/90 dark:bg-slate-800/90 backdrop-blur-md border border-white/10 p-1.5 rounded-full shadow-2xl z-40 transition-all">
          <button onClick={() => setZoom(z => Math.max(0.3, z - 0.1))} className="p-1.5 text-white hover:bg-white/10 rounded-full transition-colors"><ZoomOut className="w-4 h-4" /></button>
          <span className="text-[11px] font-bold text-slate-200 w-12 text-center select-none">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom(z => Math.min(2.0, z + 0.1))} className="p-1.5 text-white hover:bg-white/10 rounded-full transition-colors"><ZoomIn className="w-4 h-4" /></button>
          <button onClick={() => setZoom(0.8)} className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-all" title="Reset Zoom"><RotateCcw className="w-3.5 h-3.5" /></button>
          <div className="w-[1px] h-4 bg-white/20 mx-1"></div>
          <button onClick={() => setActiveTab(activeTab === 'preview' ? 'edit' : 'preview')} className={`p-1.5 rounded-full transition-all ${isPreviewOnly ? 'bg-indigo-500 text-white' : 'text-white/70 hover:text-white hover:bg-white/10'}`}>
            {isPreviewOnly ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </header>

        <div ref={previewContainerRef} className="flex-1 overflow-auto p-4 md:p-12 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent">
          <div className="mx-auto flex justify-center pt-16 pb-32" style={{ width: `${793 * zoom}px` }}>
            <div ref={previewRef} className="bg-white shadow-2xl origin-top transition-transform duration-200" style={{ width: '793px', transform: `scale(${zoom})`, height: 'fit-content' }}>
              <ResearchPaperPreview data={data} />
            </div>
          </div>
        </div>
      </main>
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 flex gap-1 bg-slate-900/95 backdrop-blur-md text-white px-2 py-2 rounded-full shadow-2xl z-50 border border-white/10 no-print">
        <button onClick={() => setActiveTab('edit')} className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold transition-all ${activeTab === 'edit' ? 'bg-indigo-500 text-white' : 'text-white/70 hover:text-white hover:bg-white/10'}`}>Edit</button>
        <button onClick={() => setActiveTab('preview')} className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold transition-all ${activeTab === 'preview' ? 'bg-indigo-500 text-white' : 'text-white/70 hover:text-white hover:bg-white/10'}`}>Preview</button>
      </div>
    </div>
  );
};

export default App;
