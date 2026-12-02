import React, { useState } from 'react';
import { useApp } from '../hooks/useApp';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import VitalsChart from '../components/reports/VitalsChart';
import ReportExporter from '../components/reports/ReportExporter';
import StreakProgressWidget from '../components/dashboard/StreakProgressWidget';
import { Heart, Activity } from 'lucide-react';

const ReportsPage = () => {
  const { logVital } = useApp();

  const [vitalType, setVitalType] = useState('bloodPressure'); // bloodPressure, bloodGlucose, heartRate
  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');
  const [glucoseFasting, setGlucoseFasting] = useState('');
  const [glucosePostMeal, setGlucosePostMeal] = useState('');
  const [heartRateVal, setHeartRateVal] = useState('');

  const [error, setError] = useState('');

  const vitalTypes = [
    { label: 'Blood Pressure (mmHg)', value: 'bloodPressure' },
    { label: 'Blood Glucose (mg/dL)', value: 'bloodGlucose' },
    { label: 'Heart Rate (BPM)', value: 'heartRate' }
  ];

  const handleLogVitalSubmit = (e) => {
    e.preventDefault();
    setError('');

    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit' });

    if (vitalType === 'bloodPressure') {
      const sysVal = parseInt(systolic);
      const diaVal = parseInt(diastolic);
      if (isNaN(sysVal) || isNaN(diaVal)) {
        setError('Please enter valid numeric systolic and diastolic values.');
        return;
      }
      logVital('bloodPressure', { date: dateStr, systolic: sysVal, diastolic: diaVal });
      setSystolic('');
      setDiastolic('');
    } else if (vitalType === 'bloodGlucose') {
      const fastVal = parseInt(glucoseFasting);
      const postVal = parseInt(glucosePostMeal);
      if (isNaN(fastVal) || isNaN(postVal)) {
        setError('Please enter valid glucose levels.');
        return;
      }
      logVital('bloodGlucose', { date: dateStr, fasting: fastVal, postMeal: postVal });
      setGlucoseFasting('');
      setGlucosePostMeal('');
    } else if (vitalType === 'heartRate') {
      const hrVal = parseInt(heartRateVal);
      if (isNaN(hrVal)) {
        setError('Please enter a valid heart rate BPM value.');
        return;
      }
      logVital('heartRate', { date: dateStr, bpm: hrVal });
      setHeartRateVal('');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-200">
          Vitals & Health Reports
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Monitor your biometric markers, medication streaks, and export consolidated summaries
        </p>
      </div>

      <StreakProgressWidget />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {/* Graph rendering wrapper */}
        <div className="lg:col-span-2">
          <VitalsChart />
        </div>

        {/* Form to log new entries */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <Card
            title="Log New Biometrics"
            subtitle="Update your daily measurement logs"
            className="border-slate-200/40 dark:border-slate-800/40"
          >
            <form onSubmit={handleLogVitalSubmit} className="space-y-4">
              <Input
                label="Biometric Metric"
                name="vitalType"
                type="select"
                options={vitalTypes}
                value={vitalType}
                onChange={(e) => {
                  setVitalType(e.target.value);
                  setError('');
                }}
              />

              {vitalType === 'bloodPressure' && (
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Systolic (Top)"
                    placeholder="e.g. 120"
                    value={systolic}
                    onChange={(e) => setSystolic(e.target.value)}
                    required={true}
                  />
                  <Input
                    label="Diastolic (Bottom)"
                    placeholder="e.g. 80"
                    value={diastolic}
                    onChange={(e) => setDiastolic(e.target.value)}
                    required={true}
                  />
                </div>
              )}

              {vitalType === 'bloodGlucose' && (
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Fasting Level"
                    placeholder="e.g. 95"
                    value={glucoseFasting}
                    onChange={(e) => setGlucoseFasting(e.target.value)}
                    required={true}
                  />
                  <Input
                    label="Post-Meal Level"
                    placeholder="e.g. 135"
                    value={glucosePostMeal}
                    onChange={(e) => setGlucosePostMeal(e.target.value)}
                    required={true}
                  />
                </div>
              )}

              {vitalType === 'heartRate' && (
                <Input
                  label="Heart Beats (BPM)"
                  placeholder="e.g. 72"
                  value={heartRateVal}
                  onChange={(e) => setHeartRateVal(e.target.value)}
                  required={true}
                />
              )}

              {error && (
                <p className="text-xs text-rose-500 font-semibold">{error}</p>
              )}

              <Button type="submit" variant="primary" className="w-full">
                Log Vital Measurement
              </Button>
            </form>
          </Card>

          {/* Export card wrapper */}
          <ReportExporter />
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
