import React, { useState, useRef } from 'react';
import { Scan, Upload, AlertCircle } from 'lucide-react';
import Button from '../common/Button';
import Card from '../common/Card';
import { aiService } from '../../services/aiService';
import { apiService } from '../../services/api';

const CameraSimulator = ({ onScanCompleted }) => {
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef(null);

  const sampleFiles = [
    { title: 'Pediatric Slip (Demo)', name: 'rx_pediatric_Davies.pdf' },
    { title: 'Hypertension Slip (Demo)', name: 'dr_lee_kidney_spironolactone.png' },
    { title: 'Orthopedic Receipt (Demo)', name: 'doctor_sarah_spines.jpg' },
  ];

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleRealFileScan = async (file) => {
    setSelectedFile(file.name);
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await apiService.scanPrescriptionPhoto(file);
      onScanCompleted({
        fileName: res.data?.fileName || file.name,
        extractedData: res.data?.extractedData,
      });
    } catch (err) {
      const msg =
        err.code === 'GEMINI_NOT_CONFIGURED'
          ? 'GEMINI_API_KEY is not configured in server/.env. Add your key for real prescription OCR, or use a Demo sample button above.'
          : err.message || 'Unable to scan prescription image.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleRealFileScan(e.dataTransfer.files[0]);
    }
  };

  const selectSample = (fileName) => {
    setSelectedFile(fileName);
    setErrorMsg('');
    triggerDemoScan(fileName);
  };

  const triggerDemoScan = async (fileName) => {
    setLoading(true);
    try {
      const extracted = await aiService.analyzePrescriptionImage(fileName);
      onScanCompleted({ fileName, extractedData: extracted });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card
      title="AI OCR Document Scanner"
      subtitle="Upload real prescription photos (Gemini Vision) or run a sample demo"
      className="border-slate-200/40 dark:border-slate-800/40 flex flex-col justify-between"
    >
      <div className="space-y-4 flex-1">
        <div>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-2">
            Demo sample files (offline simulation):
          </span>
          <div className="flex flex-wrap gap-2">
            {sampleFiles.map((file) => (
              <button
                key={file.name}
                type="button"
                onClick={() => selectSample(file.name)}
                disabled={loading}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/50 hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-slate-900 text-xs font-semibold hover:border-slate-300 dark:hover:border-slate-700 transition-colors disabled:opacity-50"
              >
                {file.title}
              </button>
            ))}
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleRealFileScan(f);
          }}
          className="hidden"
        />

        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`relative h-64 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center text-center p-6 transition-all overflow-hidden ${
            dragActive
              ? 'border-emerald-500 bg-emerald-500/5'
              : 'border-slate-250 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-900/10 hover:border-slate-350 dark:hover:border-slate-750'
          }`}
        >
          {loading ? (
            <>
              <div className="absolute inset-4 border border-emerald-500/20 rounded-xl grid grid-cols-3 grid-rows-3 pointer-events-none">
                {[...Array(9)].map((_, i) => (
                  <div key={i} className="border-[0.5px] border-emerald-500/5" />
                ))}
              </div>
              <div className="absolute left-0 right-0 h-1 bg-emerald-400 dark:bg-emerald-400 shadow-[0_0_15px_#34d399,0_0_25px_#10b981] animate-laser-scan pointer-events-none z-10" />
              <div className="space-y-3 z-20">
                <div className="p-3.5 bg-emerald-500/10 rounded-2xl w-fit mx-auto text-emerald-500">
                  <Scan className="w-8 h-8 animate-pulse" />
                </div>
                <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">
                  Analyzing document structure...
                </h4>
                <p className="text-xs text-slate-400 dark:text-slate-550">
                  Performing OCR on {selectedFile}
                </p>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-slate-100 dark:bg-slate-900 rounded-full w-fit mx-auto text-slate-400 dark:text-slate-550">
                <Upload className="w-8 h-8" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Drag & drop a prescription image here
                </p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5">
                  Supports JPG, PNG, WEBP (processed by Gemini Vision when configured)
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
              >
                Choose Local Image
              </Button>
            </div>
          )}
        </div>

        {errorMsg && (
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-400">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-100/50 dark:bg-slate-900/30 border border-slate-200/50 dark:border-slate-850 text-xs text-slate-500 dark:text-slate-400">
          <AlertCircle className="w-4 h-4 shrink-0 text-slate-400 mt-0.5" />
          <span>Upload images with clear lighting and straight alignments for optimal OCR extraction.</span>
        </div>
      </div>
    </Card>
  );
};

export default CameraSimulator;
