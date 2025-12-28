import React from 'react';
import { User, Building, AlertTriangle } from 'lucide-react';
import { WorkbookRegistry } from '../types';

interface ManifestEditorProps {
  registry: WorkbookRegistry;
  onUpdateManifest: (f: string, v: any) => void;
  onUpdateAuthor: (f: string, v: string) => void;
  onUpdateInstitution: (f: string, v: string) => void;
  onUpdateEpistemic: (f: string, v: string) => void;
}

export const ManifestEditor: React.FC<ManifestEditorProps> = ({ 
  registry, 
  onUpdateManifest,
  onUpdateAuthor,
  onUpdateInstitution,
  onUpdateEpistemic
}) => {
  const m = registry.manifest;

  return (
    <div className="max-w-3xl mx-auto animate-fade-in p-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-8">
        <div>
          <h2 className="text-2xl font-serif font-bold text-academic-900 mb-2">Workbook Manifest</h2>
          <p className="text-gray-500 text-sm">Define the core identity and epistemic stance of your workbook.</p>
        </div>

        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-gray-500 tracking-wider">Title</label>
              <input 
                type="text" 
                value={m.title} 
                onChange={e => onUpdateManifest('title', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded font-serif text-lg focus:border-academic-500 outline-none" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-gray-500 tracking-wider">Subtitle</label>
              <input 
                type="text" 
                value={m.subtitle} 
                onChange={e => onUpdateManifest('subtitle', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded font-serif text-lg focus:border-academic-500 outline-none" 
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 bg-gray-50 p-6 rounded-lg border border-gray-200">
            <div className="space-y-4">
               <div className="flex items-center gap-2 text-academic-700 font-semibold border-b border-gray-200 pb-2">
                 <User size={16} /> Author
               </div>
               <div className="space-y-2">
                 <label className="text-xs text-gray-500">Name</label>
                 <input 
                   type="text" 
                   value={m.author.name} 
                   onChange={e => onUpdateAuthor('name', e.target.value)}
                   className="w-full p-2 bg-white border border-gray-300 rounded text-sm outline-none" 
                 />
               </div>
               <div className="space-y-2">
                 <label className="text-xs text-gray-500">Status</label>
                 <select 
                   value={m.author.status} 
                   onChange={e => onUpdateAuthor('status', e.target.value)}
                   className="w-full p-2 bg-white border border-gray-300 rounded text-sm outline-none"
                 >
                   <option value="fictional">Fictional</option>
                   <option value="real">Real</option>
                 </select>
               </div>
            </div>

            <div className="space-y-4">
               <div className="flex items-center gap-2 text-academic-700 font-semibold border-b border-gray-200 pb-2">
                 <Building size={16} /> Institution
               </div>
               <div className="space-y-2">
                 <label className="text-xs text-gray-500">Name</label>
                 <input 
                   type="text" 
                   value={m.institution.name} 
                   onChange={e => onUpdateInstitution('name', e.target.value)}
                   className="w-full p-2 bg-white border border-gray-300 rounded text-sm outline-none" 
                 />
               </div>
               <div className="space-y-2">
                 <label className="text-xs text-gray-500">Status</label>
                 <select 
                   value={m.institution.status} 
                   onChange={e => onUpdateInstitution('status', e.target.value)}
                   className="w-full p-2 bg-white border border-gray-300 rounded text-sm outline-none"
                 >
                   <option value="hypothetical">Hypothetical</option>
                   <option value="accredited">Accredited</option>
                 </select>
               </div>
            </div>
          </div>

          <div className="border-l-4 border-amber-400 bg-amber-50 p-6 rounded-r-lg">
             <div className="flex items-center gap-2 text-amber-800 font-bold mb-4">
                <AlertTriangle size={18} /> Epistemic Status
             </div>
             <div className="space-y-3">
               <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="text-xs text-amber-700/70 font-bold">Field Type</label>
                    <input 
                      type="text" 
                      value={m.epistemic_status.field_type} 
                      onChange={e => onUpdateEpistemic('field_type', e.target.value)}
                      className="w-full mt-1 p-2 bg-white border border-amber-200 rounded text-sm"
                    />
                 </div>
                 <div>
                    <label className="text-xs text-amber-700/70 font-bold">Authority Basis</label>
                    <input 
                      type="text" 
                      value={m.epistemic_status.authority_basis} 
                      onChange={e => onUpdateEpistemic('authority_basis', e.target.value)}
                      className="w-full mt-1 p-2 bg-white border border-amber-200 rounded text-sm"
                    />
                 </div>
               </div>
               <div>
                  <label className="text-xs text-amber-700/70 font-bold">Disclaimer</label>
                  <textarea 
                    value={m.epistemic_status.disclaimer}
                    onChange={e => onUpdateEpistemic('disclaimer', e.target.value)}
                    className="w-full mt-1 p-2 bg-white border border-amber-200 rounded text-sm h-20 resize-none"
                  />
               </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
