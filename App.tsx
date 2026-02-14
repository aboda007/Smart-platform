
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { EnvironmentData, BehaviorData, Recommendation } from './types';
import { MOCK_ROOMS, ICONS, COLORS } from './constants';
import { getSmartRecommendations } from './services/geminiService';
import StatCard from './components/StatCard';
import EnvironmentCharts from './components/EnvironmentCharts';
import BehaviorAnalytics from './components/BehaviorAnalytics';
import AIRecommendations from './components/AIRecommendations';
import AlertToast from './components/AlertToast';
import Login from './components/Login';

const App: React.FC = () => {
  const [userRole, setUserRole] = useState<'teacher' | 'admin' | null>(null);
  const [selectedRoom, setSelectedRoom] = useState(MOCK_ROOMS[0]);
  const [envData, setEnvData] = useState<EnvironmentData[]>([]);
  const [behaviorData, setBehaviorData] = useState<BehaviorData[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const lastAlertTime = useRef<number>(0);

  // Sound synthesis function (Electronic Phone Ring)
  const playRingSound = useCallback(() => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      const playPulse = (startTime: number) => {
        const osc1 = audioCtx.createOscillator();
        const osc2 = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        osc1.type = 'sine';
        osc2.type = 'square';
        osc1.frequency.setValueAtTime(440, startTime);
        osc2.frequency.setValueAtTime(480, startTime);

        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(0.1, startTime + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.5);

        osc1.connect(gainNode);
        osc2.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        osc1.start(startTime);
        osc2.start(startTime);
        osc1.stop(startTime + 0.5);
        osc2.stop(startTime + 0.5);
      };

      const now = audioCtx.currentTime;
      playPulse(now);
      playPulse(now + 0.6);
      playPulse(now + 1.2);
    } catch (e) {
      console.error("Audio playback failed", e);
    }
  }, []);

  const calculateFocus = (noise: number, temp: number): number => {
    let base = 95;
    const noisePenalty = Math.max(0, (noise - 35) * 1.2);
    const tempPenalty = Math.abs(temp - 22) * 4;
    return Math.max(0, Math.min(100, Math.round(base - noisePenalty - tempPenalty)));
  };

  const generateData = useCallback(() => {
    setIsRefreshing(true);
    
    const isTestRoom = selectedRoom.id === '10-1';

    const initialEnv = Array.from({ length: 24 }, (_, i) => {
      const noise = isTestRoom 
        ? Math.floor(Math.random() * (85 - 65) + 65) 
        : Math.floor(Math.random() * (55 - 30) + 30);
      
      const temperature = isTestRoom
        ? Math.floor(Math.random() * (32 - 28) + 28) 
        : Math.floor(Math.random() * (24 - 20) + 20);

      return {
        timestamp: new Date(Date.now() - (24 - i) * 3600000).toISOString(),
        noise,
        light: Math.floor(Math.random() * (800 - 150) + 150),
        temperature,
        focusScore: calculateFocus(noise, temperature)
      };
    });

    const initialBehavior: BehaviorData[] = [
      { id: '1', studentName: 'أحمد علي', status: 'حاضر', arrivalTime: '07:45', crowdingLevel: Math.floor(Math.random() * 5 + 1), behaviors: [] },
      { id: '2', studentName: 'سارة خالد', status: 'حاضر', arrivalTime: '07:50', crowdingLevel: Math.floor(Math.random() * 5 + 1), behaviors: [] },
      { id: '3', studentName: 'محمد عمر', status: 'متأخر', arrivalTime: '08:15', crowdingLevel: Math.floor(Math.random() * 5 + 5), behaviors: [] },
      { id: '4', studentName: 'فاطمة حسن', status: 'حاضر', arrivalTime: '07:55', crowdingLevel: Math.floor(Math.random() * 5 + 1), behaviors: [] },
      { id: '5', studentName: 'يوسف إبراهيم', status: 'غائب', arrivalTime: '', crowdingLevel: 0, behaviors: [] },
    ];

    setEnvData(initialEnv);
    setBehaviorData(initialBehavior);
    
    setTimeout(() => setIsRefreshing(false), 600);
  }, [selectedRoom]);

  useEffect(() => {
    generateData();
  }, [selectedRoom, generateData]);

  const handleUpdateStudent = (updatedStudent: BehaviorData) => {
    setBehaviorData(prev => prev.map(s => s.id === updatedStudent.id ? updatedStudent : s));
  };

  const handleAddStudent = (name: string) => {
    const newStudent: BehaviorData = {
      id: Math.random().toString(36).substr(2, 9),
      studentName: name,
      status: 'حاضر',
      arrivalTime: '08:00',
      crowdingLevel: 1,
      behaviors: []
    };
    setBehaviorData(prev => [...prev, newStudent]);
  };

  const handleFetchRecommendations = useCallback(async () => {
    if (envData.length === 0) return;
    setIsAiLoading(true);
    const recs = await getSmartRecommendations(envData, behaviorData);
    setRecommendations(recs);
    setIsAiLoading(false);
  }, [envData, behaviorData]);

  useEffect(() => {
    if (userRole) {
      handleFetchRecommendations();
    }
  }, [envData, handleFetchRecommendations, userRole]);

  const latestEnv = envData[envData.length - 1] || { noise: 0, light: 0, temperature: 0, focusScore: 0 };
  const crowdingAvg = behaviorData.reduce((acc, curr) => acc + curr.crowdingLevel, 0) / (behaviorData.length || 1);
  const avgFocus = envData.reduce((acc, curr) => acc + curr.focusScore, 0) / (envData.length || 1);
  
  useEffect(() => {
    if (avgFocus > 0 && avgFocus < 60 && userRole) {
      const now = Date.now();
      if (now - lastAlertTime.current > 60000) {
        setShowAlert(true);
        playRingSound();
        lastAlertTime.current = now;
      }
    } else if (avgFocus >= 60) {
      setShowAlert(false);
    }
  }, [avgFocus, playRingSound, userRole]);

  const todayDate = new Date().toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  if (!userRole) {
    return <Login onLogin={setUserRole} />;
  }

  return (
    <div className="min-h-screen pb-12 relative">
      <AlertToast 
        show={showAlert} 
        message={`معدل التركيز في فصل ${selectedRoom.name} (${Math.round(avgFocus)}%) أقل من الحد المسموح. يرجى مراجعة البيئة الصفية.`}
        onClose={() => setShowAlert(false)}
      />

      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg text-white shadow-md">
              <ICONS.AI />
            </div>
            <div>
              <h1 className="font-bold text-xl text-slate-800">منصة المحمود الذكية  </h1>
              <p className="text-xs text-slate-400 font-medium"> اسم المدرسة</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="hidden md:block text-left text-xs text-slate-500 font-medium px-4 border-l border-slate-100 mr-2">
              <p>تاريخ اليوم</p>
              <p className="text-slate-800 font-bold">{todayDate}</p>
            </div>
            <select 
              value={selectedRoom.id}
              onChange={(e) => setSelectedRoom(MOCK_ROOMS.find(r => r.id === e.target.value) || MOCK_ROOMS[0])}
              className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none cursor-pointer"
            >
              {MOCK_ROOMS.map(room => (
                <option key={room.id} value={room.id}>{room.name}</option>
              ))}
            </select>
            <button 
              onClick={() => setUserRole(null)}
              className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 transition-colors"
              title="تسجيل الخروج"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 mt-8">
        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">لوحة المراقبة: {selectedRoom.name}</h2>
            <p className="text-sm text-slate-500">معدل التركيز اليومي: <span className={`${avgFocus < 60 ? 'text-rose-600' : 'text-purple-600'} font-bold`}>{Math.round(avgFocus)}%</span></p>
          </div>
          <button 
            onClick={generateData}
            disabled={isRefreshing}
            className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm disabled:opacity-50"
          >
            <span className={isRefreshing ? 'animate-spin' : ''}><ICONS.Refresh /></span>
            تحديث البيانات اللحظية
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <StatCard 
            title="مستوى الضوضاء" 
            value={latestEnv.noise} 
            unit="dB" 
            icon={<ICONS.Noise />} 
            colorClass="bg-indigo-50 text-indigo-600"
          />
          <StatCard 
            title="متوسط التركيز" 
            value={Math.round(avgFocus)} 
            unit="%" 
            icon={<ICONS.Focus />} 
            colorClass={avgFocus < 60 ? "bg-rose-50 text-rose-600 shadow-[0_0_15px_rgba(225,29,72,0.2)]" : "bg-purple-50 text-purple-600"}
          />
          <StatCard 
            title="شدة الإضاءة" 
            value={latestEnv.light} 
            unit="Lux" 
            icon={<ICONS.Light />} 
            colorClass="bg-amber-50 text-amber-600"
          />
          <StatCard 
            title="درجة الحرارة" 
            value={latestEnv.temperature} 
            unit="°C" 
            icon={<ICONS.Temp />} 
            colorClass="bg-orange-50 text-orange-600"
          />
          <StatCard 
            title="مؤشر الازدحام" 
            value={crowdingAvg.toFixed(1)} 
            unit="/10" 
            icon={<ICONS.People />} 
            colorClass="bg-emerald-50 text-emerald-600"
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="xl:col-span-2 space-y-8">
            <EnvironmentCharts data={envData} behaviorData={behaviorData} />
            <BehaviorAnalytics 
              data={behaviorData} 
              onUpdateStudent={handleUpdateStudent}
              onAddStudent={handleAddStudent}
            />
          </div>

          <div className="xl:col-span-1">
            <div className="sticky top-24">
              <AIRecommendations 
                recommendations={recommendations} 
                isLoading={isAiLoading} 
                onRefresh={handleFetchRecommendations}
              />
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-20 border-t border-slate-200 pt-8 text-center text-slate-400 pb-12">
        <p className="text-sm font-medium">المنصة المدرسية الذكية v2.0</p>
        <p className="text-[10px] mt-2 uppercase tracking-widest font-bold text-slate-300">تم التطوير بواسطة فريق الذكاء الاصطناعي الطلابي</p>
      </footer>
    </div>
  );
};

export default App;
