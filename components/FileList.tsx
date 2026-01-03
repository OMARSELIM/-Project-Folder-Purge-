import React from 'react';
import { ProjectFile } from '../types';
import { File, FileClock, Trash2, ShieldCheck, AlertTriangle, FileArchive, Image, Ban } from 'lucide-react';

interface FileListProps {
  files: ProjectFile[];
  onToggleStatus: (id: string) => void;
}

export const FileList: React.FC<FileListProps> = ({ files, onToggleStatus }) => {
  
  if (files.length === 0) {
    return (
      <div className="text-center py-20 text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">
        <p>لا توجد ملفات لعرضها حالياً. قم باختيار مجلد للبدء.</p>
      </div>
    );
  }

  const getIcon = (file: ProjectFile) => {
    if (file.category === 'backup') return <FileClock className="w-5 h-5 text-orange-500" />;
    if (file.category === 'temp') return <Ban className="w-5 h-5 text-red-500" />;
    if (file.category === 'old') return <FileArchive className="w-5 h-5 text-yellow-500" />;
    if (file.category === 'media') return <Image className="w-5 h-5 text-blue-500" />;
    return <File className="w-5 h-5 text-slate-400" />;
  };

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const formatSize = (bytes: number) => {
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-right">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-medium">
            <tr>
              <th className="px-6 py-4">اسم الملف</th>
              <th className="px-6 py-4">النوع / التصنيف</th>
              <th className="px-6 py-4">تاريخ التعديل</th>
              <th className="px-6 py-4">الحجم</th>
              <th className="px-6 py-4">تحليل AI</th>
              <th className="px-6 py-4 text-center">الإجراء</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {files.map((file) => (
              <tr 
                key={file.id} 
                className={`hover:bg-slate-50 transition-colors ${file.status === 'delete' ? 'bg-red-50/50' : ''}`}
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    {getIcon(file)}
                    <div className="flex flex-col max-w-[200px] sm:max-w-xs">
                      <span className={`text-sm font-medium truncate ${file.status === 'delete' ? 'text-slate-500 line-through decoration-red-400' : 'text-slate-700'}`}>
                        {file.name}
                      </span>
                      <span className="text-[10px] text-slate-400 truncate dir-ltr text-right" title={file.path}>{file.path}</span>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                    ${file.category === 'backup' ? 'bg-orange-100 text-orange-800' : 
                      file.category === 'temp' ? 'bg-red-100 text-red-800' : 
                      'bg-slate-100 text-slate-600'}`}>
                    {file.category === 'backup' ? 'نسخة احتياطية' : 
                     file.category === 'temp' ? 'ملف مؤقت' : 
                     file.category === 'old' ? 'قديم' : 'ملف عادي'}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-slate-500">
                  {formatDate(file.lastModified)}
                </td>
                <td className="px-6 py-4 text-sm text-slate-500 dir-ltr text-right">
                  {formatSize(file.size)}
                </td>
                <td className="px-6 py-4">
                   {file.aiReason && (
                    <div className="flex items-start gap-1.5 text-xs text-slate-600 max-w-[200px]">
                      <AlertTriangle className={`w-3 h-3 mt-0.5 flex-shrink-0 ${file.status === 'delete' ? 'text-red-500' : 'text-slate-400'}`} />
                      <span>{file.aiReason}</span>
                    </div>
                   )}
                </td>
                <td className="px-6 py-4 text-center">
                  <button 
                    onClick={() => onToggleStatus(file.id)}
                    className={`p-2 rounded-lg transition-all duration-200
                      ${file.status === 'delete' 
                        ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                        : 'bg-slate-100 text-slate-400 hover:bg-emerald-100 hover:text-emerald-600'
                      }`}
                    title={file.status === 'delete' ? "استعادة" : "تحديد للحذف"}
                  >
                    {file.status === 'delete' ? <Trash2 className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};