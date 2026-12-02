import React, { useState } from 'react';
import { useApp } from '../../hooks/useApp';
import Card from '../common/Card';
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { Activity, Heart, Droplet } from 'lucide-react';

const VitalsChart = () => {
  const { vitals } = useApp();
  const [activeTab, setActiveTab] = useState('bloodPressure'); // bloodPressure, bloodGlucose, heartRate

  const tabOptions = [
    { id: 'bloodPressure', label: 'Blood Pressure', icon: Activity, color: 'text-emerald-500 bg-emerald-500/10' },
    { id: 'bloodGlucose', label: 'Blood Glucose', icon: Droplet, color: 'text-indigo-500 bg-indigo-500/10' },
    { id: 'heartRate', label: 'Heart Rate', icon: Heart, color: 'text-rose-500 bg-rose-500/10' }
  ];

  return (
    <Card
      title="Health Vitals & Trends"
      subtitle="Visual logging tracker for cardiovascular and diabetic markers"
      className="border-slate-200/40 dark:border-slate-800/40 flex flex-col justify-between"
    >
      <div className="space-y-6 flex-1">
        {/* Tabs toggle */}
        <div className="flex gap-2 p-1.5 bg-slate-100 dark:bg-slate-900 rounded-2xl w-fit">
          {tabOptions.map((opt) => {
            const Icon = opt.icon;
            const isActive = activeTab === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => setActiveTab(opt.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-white dark:bg-slate-800 shadow-md text-slate-800 dark:text-white'
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-350'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? opt.color.split(' ')[0] : 'text-slate-400'}`} />
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Chart View */}
        <div className="h-72 w-full text-xs font-mono">
          <ResponsiveContainer width="100%" height="100%">
            {activeTab === 'bloodPressure' ? (
              <LineChart data={vitals.bloodPressure} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.05)" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} />
                <YAxis domain={[50, 160]} stroke="#94a3b8" fontSize={10} />
                <Tooltip contentStyle={{ background: 'rgba(15, 23, 42, 0.95)', border: 'none', borderRadius: '12px', color: '#fff' }} />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Line type="monotone" dataKey="systolic" name="Systolic (mmHg)" stroke="#10b981" strokeWidth={3} activeDot={{ r: 8 }} />
                <Line type="monotone" dataKey="diastolic" name="Diastolic (mmHg)" stroke="#3b82f6" strokeWidth={3} />
              </LineChart>
            ) : activeTab === 'bloodGlucose' ? (
              <LineChart data={vitals.bloodGlucose} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.05)" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} />
                <YAxis domain={[60, 180]} stroke="#94a3b8" fontSize={10} />
                <Tooltip contentStyle={{ background: 'rgba(15, 23, 42, 0.95)', border: 'none', borderRadius: '12px', color: '#fff' }} />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Line type="monotone" dataKey="fasting" name="Fasting Glucose (mg/dL)" stroke="#6366f1" strokeWidth={3} />
                <Line type="monotone" dataKey="postMeal" name="Post-Meal Glucose (mg/dL)" stroke="#ec4899" strokeWidth={3} />
              </LineChart>
            ) : (
              <AreaChart data={vitals.heartRate} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorBpm" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.05)" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} />
                <YAxis domain={[50, 100]} stroke="#94a3b8" fontSize={10} />
                <Tooltip contentStyle={{ background: 'rgba(15, 23, 42, 0.95)', border: 'none', borderRadius: '12px', color: '#fff' }} />
                <Area type="monotone" dataKey="bpm" name="Heart Rate (BPM)" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#colorBpm)" />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>
    </Card>
  );
};

export default VitalsChart;
