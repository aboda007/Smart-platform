
import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { EnvironmentData, BehaviorData } from '../types';
import { COLORS } from '../constants';

interface Props {
  data: EnvironmentData[];
  behaviorData?: BehaviorData[];
}

const EnvironmentCharts: React.FC<Props> = ({ data, behaviorData = [] }) => {
  // Latest Environment Stats for Pie Chart
  const latest = data[data.length - 1] || { focusScore: 100, noise: 0 };
  const envStatusData = [
    { name: 'مستوى التركيز', value: latest.focusScore, color: COLORS.focus },
    { name: 'تأثير الضوضاء', value: Math.max(0, latest.noise - 30), color: COLORS.noise },
    { name: 'عوامل أخرى', value: Math.max(0, 100 - latest.focusScore - (latest.noise > 60 ? 10 : 0)), color: '#cbd5e1' }
  ];

  // Process behavior distribution for the Pie Chart
  const behaviorCounts = {
    talking: 0,
    distributing: 0,
    eating: 0,
    breaking_rules: 0,
  };

  behaviorData.forEach(student => {
    student.behaviors.forEach(b => {
      behaviorCounts[b.type]++;
    });
  });

  const pieData = [
    { name: 'حديث جانبي', value: behaviorCounts.talking, color: '#6366f1' },
    { name: 'تشتيت', value: behaviorCounts.distributing, color: '#f59e0b' },
    { name: 'أكل', value: behaviorCounts.eating, color: '#f97316' },
    { name: 'مخالفة قوانين', value: behaviorCounts.breaking_rules, color: '#ef4444' },
  ].filter(item => item.value > 0);

  const displayPieData = pieData.length > 0 ? pieData : [{ name: 'لا توجد مخالفات', value: 1, color: '#f1f5f9' }];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-800">
          <span>توزيع حالة البيئة الصفية</span>
          <span className="text-xs font-normal text-slate-400">(لحظي)</span>
        </h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={envStatusData}
                cx="50%"
                cy="50%"
                innerRadius={70}
                outerRadius={90}
                paddingAngle={5}
                dataKey="value"
                animationBegin={0}
                animationDuration={800}
              >
                {envStatusData.map((entry, index) => (
                  <Cell key={`cell-env-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-800">
          <span>توزيع السلوكيات المرصودة</span>
          <span className="text-xs font-normal text-slate-400">(إجمالي الجلسة)</span>
        </h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={displayPieData}
                cx="50%"
                cy="50%"
                innerRadius={70}
                outerRadius={90}
                paddingAngle={5}
                dataKey="value"
                animationBegin={200}
                animationDuration={800}
              >
                {displayPieData.map((entry, index) => (
                  <Cell key={`cell-behavior-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default EnvironmentCharts;
