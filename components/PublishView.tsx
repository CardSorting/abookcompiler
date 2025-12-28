import React, { useState } from 'react';
import { FileText, Download } from 'lucide-react';
import { WorkbookRegistry } from '../types';

interface PublishViewProps {
  registry: WorkbookRegistry;
  onExport: () => void;
  onSaveJson: (json: string) => void;
}

export const PublishView: React.FC<PublishViewProps> = ({ registry, onExport, onSaveJson }) => {
  const [showJson, setShowJson] = useState(false);
  const jsonString = JSON.stringify(registry, null, 2);

  return (
    <div className="h-full flex flex-col animate-fade-in bg-gray-50">
      <div className="bg-white border-b border-gray-200 p-4 flex justify-between items-center shadow-sm z-10">
        <div>
           <h2 className="font-bold text-gray-800">Publish & Export</h2>
           <p className="text-xs text-gray-500">Review your final artifact before exporting.</p>
        </div>
        <div className="flex items-center gap-3">
           <button 
             onClick={() => setShowJson(!showJson)}
             className={`flex items-center gap-2 px-3 py-1.5 rounded text-sm font-medium transition-colors border ${showJson ? 'bg-gray-100 text-gray-900 border-gray-300' : 'text-gray-600 border-transparent hover:bg-gray-50'}`}
           >
             <FileText size={16} /> {showJson ? 'Hide Source' : 'View Source'}
           </button>
           <button 
             onClick={onExport}
             className="flex items-center gap-2 bg-academic-700 text-white px-4 py-2 rounded shadow hover:bg-academic-800 transition-colors font-medium text-sm"
           >
             <Download size={16} /> Download .DOCX
           </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden relative">
        {showJson ? (
          <div className="absolute inset-0 p-6 overflow-auto">
             <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg border border-gray-200 flex flex-col h-full">
                <div className="bg-gray-100 p-3 border-b border-gray-200 flex justify-between">
                   <span className="font-mono text-sm text-gray-600">workbook_registry.json</span>
                   <button onClick={() => onSaveJson(jsonString)} className="text-xs bg-white border border-gray-300 px-2 py-1 rounded hover:bg-gray-50">Copy / Save</button>
                </div>
                <textarea 
                  readOnly 
                  value={jsonString}
                  className="flex-1 p-4 font-mono text-xs text-gray-700 resize-none outline-none"
                />
             </div>
          </div>
        ) : (
          <div className="absolute inset-0 overflow-y-auto p-8 flex justify-center">
             <div className="max-w-4xl w-full bg-white p-12 shadow-xl border border-gray-200 min-h-full">
                <div className="text-center border-b-2 border-black pb-8 mb-8">
                  <h1 className="text-4xl font-serif font-bold mb-2">{registry.manifest.title}</h1>
                  <p className="text-xl italic text-gray-600">{registry.manifest.subtitle}</p>
                </div>
                <div className="space-y-4">
                  <h3 className="font-bold text-lg uppercase">Table of Contents</h3>
                  <ul className="space-y-1 text-sm font-serif">
                     <li className="italic text-gray-500">Front Matter</li>
                     {registry.manifest.chapter_order.map(chId => {
                       const ch = registry.chapters[chId];
                       return <li key={chId}><span className="font-bold">Chapter {ch.chapter_number}:</span> {ch.title}</li>
                     })}
                     <li className="italic text-gray-500">Back Matter</li>
                  </ul>
                </div>
                <div className="mt-12 p-8 bg-gray-50 border border-gray-200 rounded text-center text-gray-500 text-sm">
                   Preview mode shows summary. Use "Drafting" tab to edit content. Export to see full document.
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};
