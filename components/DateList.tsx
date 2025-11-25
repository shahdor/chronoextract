import React from 'react';

interface DateListProps {
  dates: string[];
}

const DateList: React.FC<DateListProps> = ({ dates }) => {
  if (dates.length === 0) {
    return (
      <div className="text-center py-12 px-4 rounded-xl border border-slate-200 bg-white/50 border-dashed">
        <p className="text-slate-500 italic">No dates extracted yet. Upload an image to begin.</p>
      </div>
    );
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(dates.join('\n'));
    alert('Dates copied to clipboard!');
  };

  return (
    <div className="w-full bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full max-h-[500px]">
      <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
        <div>
          <h3 className="text-lg font-semibold text-slate-800">Extracted Dates</h3>
          <p className="text-xs text-slate-500 uppercase tracking-wider font-medium mt-0.5">
            Sorted Oldest to Newest
          </p>
        </div>
        <button
          onClick={copyToClipboard}
          className="text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
          </svg>
          Copy All
        </button>
      </div>
      
      <div className="overflow-y-auto p-2 scroll-smooth">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
            {dates.map((date, index) => (
                <div 
                    key={`${date}-${index}`}
                    className="flex items-center p-3 bg-slate-50 rounded-lg border border-slate-100 hover:border-blue-200 hover:bg-blue-50/30 transition-colors group"
                >
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-slate-200 text-slate-500 text-xs font-bold flex items-center justify-center mr-3 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                        {index + 1}
                    </div>
                    <span className="font-mono text-slate-700 font-medium tracking-wide">
                        {date}
                    </span>
                </div>
            ))}
        </div>
      </div>
      
      <div className="bg-slate-50 p-3 text-center border-t border-slate-100 text-xs text-slate-400">
        Total Found: {dates.length}
      </div>
    </div>
  );
};

export default DateList;
