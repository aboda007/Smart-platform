
import React from 'react';
import { Recommendation } from '../types';
import { ICONS } from '../constants';

interface Props {
  recommendations: Recommendation[];
  isLoading: boolean;
  onRefresh: () => void;
}

const AIRecommendations: React.FC<Props> = ({ recommendations, isLoading, onRefresh }) => {
  const getCategoryStyles = (category: string) => {
    switch (category) {
      case 'إدارة':
        return {
          container: 'bg-gradient-to-br from-purple-50 to-indigo-50 border-r-purple-500 text-purple-900',
          badge: 'bg-purple-600 text-white',
          iconContainer: 'bg-purple-100 text-purple-600',
          icon: <ICONS.Admin />,
          label: 'توصية إدارية'
        };
      case 'معلم':
        return {
          container: 'bg-gradient-to-br from-blue-50 to-sky-50 border-r-blue-500 text-blue-900',
          badge: 'bg-blue-600 text-white',
          iconContainer: 'bg-blue-100 text-blue-600',
          icon: <ICONS.Teacher />,
          label: 'توصية تربوية'
        };
      case 'بيئة':
        return {
          container: 'bg-gradient-to-br from-emerald-50 to-teal-50 border-r-emerald-500 text-emerald-900',
          badge: 'bg-emerald-600 text-white',
          iconContainer: 'bg-emerald-100 text-emerald-600',
          icon: <ICONS.Environment />,
          label: 'توصية بيئية'
        };
      default:
        return {
          container: 'bg-gradient-to-br from-slate-50 to-gray-50 border-r-slate-500 text-slate-900',
          badge: 'bg-slate-600 text-white',
          iconContainer: 'bg-slate-100 text-slate-600',
          icon: <ICONS.AI />,
          label: 'توصية نظام'
        };
    }
  };

  const getPriorityTag = (priority: string) => {
    switch (priority) {
      case 'عالية':
        return 'text-rose-600 bg-rose-100 border-rose-200';
      case 'متوسطة':
        return 'text-amber-600 bg-amber-100 border-amber-200';
      default:
        return 'text-slate-500 bg-slate-100 border-slate-200';
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold flex items-center gap-2 text-slate-800">
          <span className="text-blue-600"><ICONS.AI /></span>
          مساعد Gemini الذكي
        </h3>
        <span className="flex h-2 w-2 rounded-full bg-blue-500 animate-pulse"></span>
      </div>

      <div className="space-y-4 flex-grow overflow-y-auto max-h-[600px] pr-1">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="relative">
               <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-100 border-t-blue-600"></div>
               <div className="absolute inset-0 flex items-center justify-center text-blue-600">
                 <ICONS.AI />
               </div>
            </div>
            <p className="text-slate-500 text-sm font-medium animate-pulse">جاري تحليل بيانات الفصل...</p>
          </div>
        ) : recommendations.length > 0 ? (
          recommendations.map((rec) => {
            const styles = getCategoryStyles(rec.category);
            return (
              <div 
                key={rec.id} 
                className={`p-5 rounded-2xl border-r-[6px] shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 ${styles.container}`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className={`p-2 rounded-xl shadow-sm ${styles.iconContainer}`}>
                      {styles.icon}
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold opacity-80">{styles.label}</span>
                      <span className={`text-[10px] w-fit font-bold px-1.5 py-0.5 rounded-md border mt-1 ${getPriorityTag(rec.priority)}`}>
                        أولوية {rec.priority}
                      </span>
                    </div>
                  </div>
                </div>
                <p className="text-sm leading-relaxed font-semibold text-slate-800">
                  {rec.message}
                </p>
                <div className="mt-4 pt-3 border-t border-black/5 flex items-center justify-between">
                   <span className="text-[10px] opacity-40 italic">الذكاء الاصطناعي التوليدي</span>
                   <button className="text-[10px] text-blue-600 font-bold hover:underline">تنفيذ الآن</button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-16 px-6 border-2 border-dashed border-slate-100 rounded-2xl bg-slate-50/50">
            <div className="mx-auto w-12 h-12 text-slate-200 mb-4"><ICONS.AI /></div>
            <p className="text-slate-400 text-sm font-medium">لا توجد تحليلات متاحة للفصل الحالي. يرجى تحديث البيانات للبدء.</p>
          </div>
        )}
      </div>
      
      <div className="mt-6 flex flex-col gap-4">
        <button 
          onClick={onRefresh}
          disabled={isLoading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-lg shadow-blue-200 flex items-center justify-center gap-2 group"
        >
          <span className={isLoading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}>
            <ICONS.Refresh />
          </span>
          {isLoading ? 'جاري التحليل الفوري...' : 'تحديث توصيات المعلم'}
        </button>

        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">ملاحظة أمنية</span>
          </div>
          <p className="text-[10px] text-slate-400 leading-relaxed text-right">
            يتم معالجة كافة البيانات محلياً قبل إرسالها للنموذج لضمان خصوصية الطلاب والمعلمين وفق معايير المدرسة.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AIRecommendations;
