
import React from 'react';
import { Plus, Trash2, CalendarDays, Upload, Grid3X3, X } from 'lucide-react';

interface InputFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  type?: string;
}

export const InputField: React.FC<InputFieldProps> = ({ 
  label, value, onChange, placeholder, required, error, type = "text" 
}) => (
  <div className="space-y-1 w-full relative">
    <div className="flex justify-between items-center">
      <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {error && <span className="text-[9px] font-bold text-red-500 uppercase tracking-tighter">{error}</span>}
    </div>
    <div className="relative group/input">
      <input 
        type={type} 
        value={value} 
        onChange={e => onChange(e.target.value)} 
        placeholder={placeholder} 
        className={`w-full px-3 py-2 bg-white dark:bg-slate-800 border rounded-md text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600 ${
          error 
            ? 'border-red-300 dark:border-red-900 focus:ring-red-500/20 focus:border-red-500' 
            : 'border-slate-200 dark:border-slate-700 focus:ring-blue-500/20 focus:border-blue-500'
        } ${type === 'date' ? 'pr-8' : ''}`} 
      />
      {type === 'date' && (
        <CalendarDays className="w-4 h-4 text-slate-300 dark:text-slate-600 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none group-hover/input:text-blue-400 transition-colors" />
      )}
    </div>
  </div>
);

export const ImageUploader: React.FC<{ 
  imageData: string, 
  onUpload: (base64: string) => void,
  onRemove: () => void 
}> = ({ imageData, onUpload, onRemove }) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpload(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-2">
      {!imageData ? (
        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <Upload className="w-6 h-6 text-slate-400 dark:text-slate-600 mb-2" />
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Click to upload figure</p>
          </div>
          <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
        </label>
      ) : (
        <div className="relative group rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 shadow-inner">
          <img src={imageData} alt="Preview" className="w-full h-auto max-h-64 object-contain bg-slate-50 dark:bg-slate-900" />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-center">
            <button 
              onClick={onRemove}
              className="p-2 bg-white/90 dark:bg-slate-800/90 backdrop-blur text-red-600 rounded-full opacity-0 group-hover:opacity-100 transition-all hover:scale-110 shadow-lg"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const TableEditor: React.FC<{
  rows: string[][],
  onChange: (rows: string[][]) => void
}> = ({ rows, onChange }) => {
  const addRow = () => onChange([...rows, Array(rows[0]?.length || 2).fill('')]);
  const addCol = () => onChange(rows.map(row => [...row, '']));
  
  const updateCell = (rIdx: number, cIdx: number, val: string) => {
    const newRows = [...rows];
    newRows[rIdx][cIdx] = val;
    onChange(newRows);
  };

  const removeRow = (rIdx: number) => {
    if (rows.length > 1) onChange(rows.filter((_, i) => i !== rIdx));
  };

  const removeCol = (cIdx: number) => {
    if (rows[0].length > 1) {
      onChange(rows.map(row => row.filter((_, i) => i !== cIdx)));
    }
  };

  return (
    <div className="space-y-2 overflow-x-auto pb-2 scrollbar-thin">
      <table className="w-full border-collapse text-xs bg-white dark:bg-slate-800 rounded-md overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm">
        <thead>
          <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
            {rows[0].map((_, cIdx) => (
              <th key={cIdx} className="p-1 border-r border-slate-200 dark:border-slate-700 last:border-r-0 text-center">
                <button 
                  onClick={() => removeCol(cIdx)} 
                  disabled={rows[0].length <= 1}
                  className={`p-1 rounded hover:bg-red-50 dark:hover:bg-red-950/30 text-slate-300 dark:text-slate-600 hover:text-red-500 transition-colors ${rows[0].length <= 1 ? 'opacity-0 pointer-events-none' : ''}`}
                  title="Delete Column"
                >
                  <Trash2 className="w-3 h-3 mx-auto" />
                </button>
              </th>
            ))}
            <th className="w-8 bg-white dark:bg-slate-800"></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rIdx) => (
            <tr key={rIdx} className={rIdx === 0 ? "bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700" : "border-b border-slate-100 dark:border-slate-800 last:border-0"}>
              {row.map((cell, cIdx) => (
                <td key={cIdx} className="border-r border-slate-200 dark:border-slate-700 last:border-r-0 p-0">
                  <input 
                    type="text" 
                    value={cell} 
                    onChange={e => updateCell(rIdx, cIdx, e.target.value)}
                    className={`w-full px-3 py-2 outline-none focus:bg-indigo-50/50 dark:focus:bg-indigo-900/20 transition-colors bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-300 dark:placeholder:text-slate-700 ${rIdx === 0 ? 'font-bold' : ''}`}
                    placeholder={rIdx === 0 ? "Header" : "Data"}
                  />
                </td>
              ))}
              <td className="p-1 w-8 text-center bg-white dark:bg-slate-800 border-l border-slate-100 dark:border-slate-700">
                <button onClick={() => removeRow(rIdx)} className="text-slate-300 dark:text-slate-600 hover:text-red-500 transition-colors p-1 rounded-md hover:bg-red-50 dark:hover:bg-red-950/30">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex gap-4 px-1 pt-1">
        <button onClick={addRow} className="flex items-center gap-1.5 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase hover:underline tracking-tight">
          <Plus className="w-3 h-3" /> ADD ROW
        </button>
        <button onClick={addCol} className="flex items-center gap-1.5 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase hover:underline tracking-tight">
          <Plus className="w-3 h-3" /> ADD COLUMN
        </button>
      </div>
    </div>
  );
};
