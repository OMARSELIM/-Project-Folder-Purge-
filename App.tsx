import React, { useState, useCallback, useRef } from 'react';
import { FolderSearch, Sparkles, Trash2, FolderOpen, Loader2, Info } from 'lucide-react';
import { ProjectFile } from './types';
import { analyzeFilesWithGemini } from './services/geminiService';
import { DashboardStats } from './components/DashboardStats';
import { FileList } from './components/FileList';

function App() {
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisDone, setAnalysisDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Ref for directory input
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFolderSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files;
    if (!selectedFiles || selectedFiles.length === 0) return;

    setError(null);
    setAnalysisDone(false);
    
    // Limit to 100 files for demo purposes to avoid overwhelming the token limit in one go
    // In a real production app, we would chunk this.
    const maxFiles = 100;
    const fileList: ProjectFile[] = Array.from(selectedFiles)
      .slice(0, maxFiles) 
      .map((file: any) => ({
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        path: file.webkitRelativePath || file.name,
        size: file.size,
        lastModified: file.lastModified,
        type: file.type,
        status: 'pending', // Pending AI analysis
        category: 'other'
      }));

    setFiles(fileList);
  };

  const runAIAnalysis = async () => {
    if (files.length === 0) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const result = await analyzeFilesWithGemini(files);
      
      // Merge AI results with local state
      setFiles(prevFiles => prevFiles.map(file => {
        const analysis = result.files.find(r => r.path === file.path);
        if (analysis) {
          return {
            ...file,
            status: analysis.action === 'delete' ? 'delete' : 'keep',
            aiReason: analysis.reason,
            category: analysis.category as any
          };
        }
        return { ...file, status: 'keep' }; // Default to keep if not flagged
      }));
      
      setAnalysisDone(true);
    } catch (err: any) {
      setError(err.message || "حدث خطأ أثناء تحليل الملفات.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toggleFileStatus = useCallback((id: string) => {
    setFiles(prev => prev.map(f => {
      if (f.id !== id) return f;
      return { ...f, status: f.status === 'delete' ? 'keep' : 'delete' };
    }));
  }, []);

  const handlePurge = () => {
    // In a web app, we can't delete files from disk. We simulate the removal from the list.
    const filesToKeep = files.filter(f => f.status !== 'delete');
    const deletedCount = files.length - filesToKeep.length;
    
    if (deletedCount > 0) {
        if(window.confirm(`هل أنت متأكد من حذف ${deletedCount} ملف من القائمة؟ \n(تنبيه: هذا مجرد محاكاة ولا يتم حذف الملفات فعلياً من جهازك بسبب قيود المتصفح)`)) {
            setFiles(filesToKeep);
            alert(`تم توفير مساحة افتراضية بنجاح!`);
        }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800" dir="rtl">
      
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <FolderSearch className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 leading-tight">منظف ملفات المشروع</h1>
              <p className="text-xs text-slate-500 font-medium">The Project Folder Purge</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
             {files.length > 0 && !analysisDone && (
                <button
                  onClick={runAIAnalysis}
                  disabled={isAnalyzing}
                  className="hidden md:flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white px-5 py-2 rounded-full font-medium shadow-md transition-all disabled:opacity-50"
                >
                  {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  <span>تحليل بالذكاء الاصطناعي</span>
                </button>
             )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Intro / Uploader */}
        {files.length === 0 ? (
          <div className="max-w-2xl mx-auto mt-12 text-center">
             <div className="bg-white p-10 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100">
                <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <FolderOpen className="w-10 h-10" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-3">اختر مجلد المشروع للفحص</h2>
                <p className="text-slate-500 mb-8 leading-relaxed">
                  سيقوم البرنامج بفحص محتويات المجلد، وسيستخدم الذكاء الاصطناعي لتحديد ملفات الـ Backup (مثل 001.rvt) والملفات المؤقتة لتنظيفها.
                </p>
                
                <div className="relative group">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFolderSelect}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                    {...{ webkitdirectory: "", directory: "" } as any}
                  />
                  <button className="relative z-10 w-full bg-slate-900 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-slate-800 transition-all flex items-center justify-center gap-3">
                    <FolderOpen className="w-5 h-5" />
                    <span>تصفح المجلدات</span>
                  </button>
                </div>
                <p className="mt-4 text-xs text-slate-400 flex items-center justify-center gap-1">
                  <Info className="w-3 h-3" />
                  يتم معالجة البيانات محلياً وإرسال الميتاداتا فقط للتحليل.
                </p>
             </div>
          </div>
        ) : (
          <div className="space-y-6">
            
            {/* Top Action Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                 <h2 className="text-xl font-bold text-slate-800">تقرير الفحص</h2>
                 <p className="text-sm text-slate-500">تم العثور على {files.length} ملف في المجلد المختار</p>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                {!analysisDone ? (
                   <button
                   onClick={runAIAnalysis}
                   disabled={isAnalyzing}
                   className="flex-1 sm:flex-none justify-center flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-medium shadow-sm transition-all disabled:opacity-70"
                 >
                   {isAnalyzing ? (
                     <>
                       <Loader2 className="w-4 h-4 animate-spin" />
                       <span>جاري تحليل الملفات...</span>
                     </>
                   ) : (
                     <>
                       <Sparkles className="w-4 h-4" />
                       <span>بدء التحليل الذكي</span>
                     </>
                   )}
                 </button>
                ) : (
                  <button
                    onClick={handlePurge}
                    className="flex-1 sm:flex-none justify-center flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-6 py-2.5 rounded-xl font-medium shadow-sm transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>تنظيف الملفات المحددة</span>
                  </button>
                )}
                
                <button 
                  onClick={() => { setFiles([]); setAnalysisDone(false); }}
                  className="px-4 py-2.5 text-slate-500 hover:bg-slate-100 rounded-xl font-medium transition-colors"
                >
                  إلغاء
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 text-red-700 p-4 rounded-xl flex items-center gap-3 border border-red-100">
                <Info className="w-5 h-5" />
                {error}
              </div>
            )}

            {/* Dashboard & Visualization */}
            <DashboardStats files={files} />

            {/* Detailed List */}
            <FileList files={files} onToggleStatus={toggleFileStatus} />
            
          </div>
        )}
      </main>
    </div>
  );
}

export default App;