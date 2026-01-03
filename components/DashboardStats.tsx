import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { ProjectFile } from '../types';
import { HardDrive, Trash2, CheckCircle, Save } from 'lucide-react';

interface DashboardStatsProps {
  files: ProjectFile[];
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({ files }) => {
  const totalFiles = files.length;
  const totalSize = files.reduce((acc, file) => acc + file.size, 0);
  
  const filesToDelete = files.filter(f => f.status === 'delete');
  const sizeToDelete = filesToDelete.reduce((acc, file) => acc + file.size, 0);
  
  const filesToKeep = files.filter(f => f.status !== 'delete');
  const sizeToKeep = filesToKeep.reduce((acc, file) => acc + file.size, 0);

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const data = [
    { name: 'ملفات مهمة', value: sizeToKeep, color: '#10b981' }, // emerald-500
    { name: 'ملفات مهملة', value: sizeToDelete, color: '#ef4444' }, // red-500
  ];

  // Only show chart if we have files
  if (totalFiles === 0) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
      {/* Stat Card 1: Total Size */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col justify-between">
        <div className="flex items-center gap-3 text-slate-500 mb-2">
          <HardDrive className="w-5 h-5" />
          <span className="text-sm font-medium">الحجم الكلي</span>
        </div>
        <div className="text-2xl font-bold text-slate-800">{formatSize(totalSize)}</div>
        <div className="text-xs text-slate-400 mt-2">{totalFiles} ملف تم فحصه</div>
      </div>

      {/* Stat Card 2: Potential Savings */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col justify-between">
        <div className="flex items-center gap-3 text-red-500 mb-2">
          <Trash2 className="w-5 h-5" />
          <span className="text-sm font-medium">قابل للحذف</span>
        </div>
        <div className="text-2xl font-bold text-red-600">{formatSize(sizeToDelete)}</div>
        <div className="text-xs text-red-400 mt-2">{filesToDelete.length} ملف غير مرغوب فيه</div>
      </div>

      {/* Stat Card 3: Kept */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col justify-between">
        <div className="flex items-center gap-3 text-emerald-500 mb-2">
          <CheckCircle className="w-5 h-5" />
          <span className="text-sm font-medium">سيتم الاحتفاظ به</span>
        </div>
        <div className="text-2xl font-bold text-emerald-600">{formatSize(sizeToKeep)}</div>
        <div className="text-xs text-emerald-400 mt-2">{filesToKeep.length} ملف مهم</div>
      </div>

       {/* Stat Card 4: Chart */}
       <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col items-center justify-center">
         <div className="h-24 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={25}
                  outerRadius={40}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => formatSize(value)}
                  contentStyle={{ direction: 'rtl', fontFamily: 'Tajawal', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
         </div>
         <div className="text-xs text-slate-500 font-medium mt-1">توزيع التخزين</div>
      </div>
    </div>
  );
};