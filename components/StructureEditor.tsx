import React from 'react';
import { LayoutList, Layers } from 'lucide-react';
import { WorkbookRegistry } from '../types';

export const StructureEditor = ({ registry }: { registry: WorkbookRegistry }) => {
  return (
    <div className="max-w-5xl mx-auto animate-fade-in p-6">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="text-2xl font-serif font-bold text-academic-900">Workbook Skeleton</h2>
          <p className="text-gray-500 text-sm mt-1">Visualize the structural hierarchy of your protocol units.</p>
        </div>
        <div className="text-xs bg-academic-100 text-academic-700 px-3 py-1 rounded-full font-mono">
            {registry.manifest.chapter_order.length} Chapters • {Object.keys(registry.sections).length} Sections
        </div>
      </div>

      <div className="grid gap-6">
        {registry.manifest.chapter_order.map((chId) => {
           const ch = registry.chapters[chId];
           if (!ch) return null;
           return (
             <div key={chId} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden group">
                <div className="bg-academic-50 p-4 border-b border-gray-200 flex justify-between items-center">
                   <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-academic-200 flex items-center justify-center text-academic-800 font-bold font-serif">
                        {ch.chapter_number}
                      </div>
                      <h3 className="font-bold text-gray-800">{ch.title}</h3>
                   </div>
                   <span className="text-xs font-mono text-gray-400">{ch.chapter_id}</span>
                </div>
                <div className="p-4 space-y-3">
                   {ch.section_order.map(secId => {
                     const sec = registry.sections[secId];
                     if(!sec) return null;
                     return (
                       <div key={secId} className="flex items-center gap-3 p-3 rounded hover:bg-gray-50 border border-transparent hover:border-gray-200 transition-colors">
                          <LayoutList size={16} className="text-gray-400" />
                          <div className="flex-1">
                             <div className="flex items-baseline gap-2">
                               <span className="text-sm font-bold text-academic-600">{sec.section_number}</span>
                               <span className="text-sm font-medium text-gray-700">{sec.title}</span>
                             </div>
                             <div className="text-xs text-gray-400 mt-0.5 pl-6 font-mono flex gap-2">
                                <span>{sec.subsection_order.length} Subsections</span>
                                <span>•</span>
                                <span>{sec.section_id}</span>
                             </div>
                          </div>
                       </div>
                     );
                   })}
                   <button className="w-full py-2 border-2 border-dashed border-gray-200 rounded text-gray-400 text-sm font-medium hover:border-academic-300 hover:text-academic-600 transition-colors flex items-center justify-center gap-2">
                      <Layers size={14} /> Add Section
                   </button>
                </div>
             </div>
           );
        })}
        
        <button className="py-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 font-bold hover:bg-gray-50 hover:border-academic-400 hover:text-academic-700 transition-colors flex flex-col items-center justify-center gap-2">
           <Layers size={24} />
           <span>Add New Chapter Unit</span>
        </button>
      </div>
    </div>
  );
};
