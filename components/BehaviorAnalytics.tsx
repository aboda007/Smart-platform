
import React, { useState } from 'react';
import { BehaviorData, StudentBehavior } from '../types';
import { generateBehaviorEmail } from '../services/geminiService';

interface Props {
  data: BehaviorData[];
  onUpdateStudent: (updatedStudent: BehaviorData) => void;
  onAddStudent: (name: string) => void;
}

const BehaviorAnalytics: React.FC<Props> = ({ data, onUpdateStudent, onAddStudent }) => {
  const [newStudentName, setNewStudentName] = useState('');
  const [emailStatus, setEmailStatus] = useState<{show: boolean, msg: string, success: boolean}>({show: false, msg: '', success: false});

  const presentCount = data.filter(s => s.status === 'حاضر').length;
  const lateCount = data.filter(s => s.status === 'متأخر').length;
  const absentCount = data.filter(s => s.status === 'غائب').length;

  const handleStatusToggle = (student: BehaviorData) => {
    const statuses: BehaviorData['status'][] = ['حاضر', 'متأخر', 'غائب'];
    const currentIndex = statuses.indexOf(student.status);
    const nextStatus = statuses[(currentIndex + 1) % statuses.length];
    
    onUpdateStudent({
      ...student,
      status: nextStatus,
      arrivalTime: nextStatus === 'غائب' ? '' : (student.arrivalTime || '08:00')
    });
  };

  const logBehavior = async (student: BehaviorData, type: StudentBehavior) => {
    onUpdateStudent({
      ...student,
      behaviors: [...student.behaviors, { type, timestamp: new Date().toISOString() }]
    });

    // Simulate sending email to social worker (abodaa7@gmail.com) and parents
    setEmailStatus({ 
      show: true, 
      msg: `جاري إرسال تقرير سلوك لـ abodaa7@gmail.com وولي الأمر...`,
      success: false
    });
    
    try {
      const emailContent = await generateBehaviorEmail(student.studentName, type);
      console.log("Email Dispatch Log [abodaa7@gmail.com]:", emailContent);
      
      setTimeout(() => {
        setEmailStatus({ 
          show: true, 
          msg: `✅ تم إرسال الإشعار بنجاح إلى abodaa7@gmail.com`, 
          success: true 
        });
        setTimeout(() => setEmailStatus({ show: false, msg: '', success: false }), 5000);
      }, 1200);
    } catch (err) {
      setEmailStatus({ 
        show: true, 
        msg: `❌ فشل إرسال البريد الإلكتروني.`, 
        success: false 
      });
      setTimeout(() => setEmailStatus({ show: false, msg: '', success: false }), 3000);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newStudentName.trim()) {
      onAddStudent(newStudentName.trim());
      setNewStudentName('');
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden">
      {/* Enhanced Email Notification Toast */}
      {emailStatus.show && (
        <div className={`absolute top-4 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl shadow-2xl border transition-all animate-bounce flex items-center gap-3 ${
          emailStatus.success ? 'bg-emerald-600 border-emerald-400 text-white' : 'bg-slate-900 border-slate-700 text-white'
        }`}>
          {!emailStatus.success && <div className="w-3 h-3 rounded-full bg-blue-500 animate-pulse"></div>}
          <span className="text-xs font-bold">{emailStatus.msg}</span>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <div>
          <h3 className="text-lg font-bold">إدارة حضور وسلوك الطلاب</h3>
          <p className="text-xs text-slate-400">سجل الحضور وراقب السلوكيات (abodaa7@gmail.com مستلم تلقائي)</p>
        </div>
        
        <form onSubmit={handleAddSubmit} className="flex gap-2">
          <input 
            type="text" 
            value={newStudentName}
            onChange={(e) => setNewStudentName(e.target.value)}
            placeholder="اسم طالب جديد..."
            className="text-sm px-4 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-48"
          />
          <button 
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded-xl font-bold text-sm hover:bg-blue-700 transition-colors"
          >
            إضافة
          </button>
        </form>
      </div>

      <div className="space-y-4">
        {/* Attendance Summary */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-4 rounded-xl bg-emerald-50 border border-emerald-100">
            <p className="text-emerald-600 text-sm mb-1 font-bold">حاضر</p>
            <p className="text-2xl font-bold text-emerald-700">{presentCount}</p>
          </div>
          <div className="text-center p-4 rounded-xl bg-amber-50 border border-amber-100">
            <p className="text-amber-600 text-sm mb-1 font-bold">تأخير</p>
            <p className="text-2xl font-bold text-amber-700">{lateCount}</p>
          </div>
          <div className="text-center p-4 rounded-xl bg-rose-50 border border-rose-100">
            <p className="text-rose-600 text-sm mb-1 font-bold">غياب</p>
            <p className="text-2xl font-bold text-rose-700">{absentCount}</p>
          </div>
        </div>

        {/* Student List Table */}
        <div className="mt-6 overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-right min-w-[600px]">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">اسم الطالب</th>
                <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">الحالة</th>
                <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">تسجيل سلوك (إشعار فوري)</th>
                <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">السلوكيات المرصودة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((student) => (
                <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-4 text-sm text-slate-700 font-bold">{student.studentName}</td>
                  <td className="px-4 py-4 text-center">
                    <button 
                      onClick={() => handleStatusToggle(student)}
                      className={`text-[10px] px-3 py-1.5 rounded-full font-bold transition-all transform active:scale-95 ${
                        student.status === 'حاضر' ? 'bg-emerald-100 text-emerald-700' :
                        student.status === 'متأخر' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {student.status}
                    </button>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex justify-center gap-1.5">
                      <button 
                        onClick={() => logBehavior(student, 'talking')}
                        title="حديث جانبي"
                        className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center hover:bg-indigo-100 hover:text-indigo-600 transition-colors shadow-sm"
                      >💬</button>
                      <button 
                        onClick={() => logBehavior(student, 'distributing')}
                        title="تشتيت الفصل"
                        className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center hover:bg-amber-100 hover:text-amber-600 transition-colors shadow-sm"
                      >⚠️</button>
                      <button 
                        onClick={() => logBehavior(student, 'eating')}
                        title="أكل في الحصة"
                        className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center hover:bg-orange-100 hover:text-orange-600 transition-colors shadow-sm"
                      >🍕</button>
                      <button 
                        onClick={() => logBehavior(student, 'breaking_rules')}
                        title="كسر القوانين"
                        className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center hover:bg-rose-100 hover:text-rose-600 transition-colors shadow-sm"
                      >🚫</button>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap justify-center gap-1 max-w-[150px] mx-auto">
                      {student.behaviors.length > 0 ? (
                        student.behaviors.slice(-5).map((b, i) => (
                          <span key={i} className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200" title={b.timestamp}>
                            {b.type === 'talking' ? '💬' : b.type === 'distributing' ? '⚠️' : b.type === 'eating' ? '🍕' : '🚫'}
                          </span>
                        ))
                      ) : (
                        <span className="text-[10px] text-slate-300 italic">لا توجد ملاحظات</span>
                      )}
                      {student.behaviors.length > 5 && <span className="text-[10px] text-slate-400 font-bold">+{student.behaviors.length - 5}</span>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BehaviorAnalytics;
