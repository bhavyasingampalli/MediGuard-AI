import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../hooks/useApp';
import { apiService } from '../../services/api';
import Card from '../common/Card';
import Button from '../common/Button';
import Badge from '../common/Badge';
import Input from '../common/Input';
import {
  Camera,
  Upload,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';

const PillVerification = ({ initialMedicineName = '', initialMedicineId = '' }) => {
  const { medicines, user, confirmMedicineStatus, addNotification } = useApp();

  const [selectedMedId, setSelectedMedId] = useState(initialMedicineId);
  const [expectedName, setExpectedName] = useState(initialMedicineName);
  const [expectedDosage, setExpectedDosage] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedTaken, setConfirmedTaken] = useState(false);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (initialMedicineId) {
      setSelectedMedId(initialMedicineId);
      const found = medicines.find((m) => m.id === initialMedicineId);
      if (found) {
        setExpectedName(found.name);
        setExpectedDosage(found.dosage || '');
      }
    } else if (initialMedicineName) {
      setExpectedName(initialMedicineName);
    }
  }, [initialMedicineId, initialMedicineName, medicines]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const startCamera = async () => {
    setCameraError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera API is not available in this browser. Please upload a photo instead.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 50);
    } catch (err) {
      setCameraError('Camera permission denied or unavailable. You can still upload a photo file.');
    }
  };

  const captureFromCamera = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `pill-capture-${Date.now()}.jpg`, { type: 'image/jpeg' });
        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(blob));
        setResult(null);
        setConfirmedTaken(false);
        stopCamera();
      },
      'image/jpeg',
      0.9
    );
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setResult(null);
    setConfirmedTaken(false);
    setErrorMsg('');
  };

  const handleMedSelect = (e) => {
    const id = e.target.value;
    setSelectedMedId(id);
    const found = medicines.find((m) => m.id === id);
    if (found) {
      setExpectedName(found.name);
      setExpectedDosage(found.dosage || '');
    }
  };

  const handleVerify = async () => {
    if (!selectedFile) {
      setErrorMsg('Please capture or upload a photo of your medicine bottle/strip first.');
      return;
    }
    if (!expectedName.trim()) {
      setErrorMsg('Please select or enter the expected medicine name.');
      return;
    }

    setVerifying(true);
    setErrorMsg('');
    setResult(null);

    try {
      const res = await apiService.verifyMedicinePhoto({
        file: selectedFile,
        expectedMedicineName: expectedName.trim(),
        expectedDosage: expectedDosage.trim(),
        userId: user?.id || user?._id || 'anonymous',
      });
      setResult(res.data);
      addNotification(
        res.data?.isCorrect ? 'success' : 'danger',
        `Photo Verification: ${res.data?.matchStatus} (${res.data?.confidenceScore}% confidence)`
      );
    } catch (err) {
      const msg =
        err.code === 'GEMINI_NOT_CONFIGURED'
          ? 'GEMINI_API_KEY is not configured in server/.env. Add your key and restart the backend for AI Vision verification.'
          : err.message || 'Verification failed.';
      setErrorMsg(msg);
    } finally {
      setVerifying(false);
    }
  };

  const handleConfirmTaken = () => {
    const targetMed =
      medicines.find((m) => m.id === selectedMedId) ||
      medicines.find((m) => m.name.toLowerCase() === expectedName.trim().toLowerCase());
    if (targetMed) {
      confirmMedicineStatus(targetMed.id, 'TAKEN', {
        verifiedByPhoto: true,
        slotTime: targetMed.time,
        notes: `Verified via AI photo (${result?.confidenceScore || 0}% confidence)`,
      });
    }
    setConfirmedTaken(true);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      <Card
        title="Medicine Photo Capture & Upload"
        subtitle="Verify pill bottle, blister pack, or label against your expected dose using Gemini Vision"
        className="border-slate-200/40 dark:border-slate-800/40 space-y-4"
      >
        <div className="space-y-4">
          {medicines.length > 0 && (
            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1.5">
                Select Scheduled Medication (Optional)
              </label>
              <select
                value={selectedMedId}
                onChange={handleMedSelect}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold"
              >
                <option value="">-- Choose from active regimen --</option>
                {medicines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.dosage}) — {m.time}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Expected Medicine Name"
              placeholder="e.g. Metformin"
              value={expectedName}
              onChange={(e) => setExpectedName(e.target.value)}
              required={true}
            />
            <Input
              label="Expected Dosage (Optional)"
              placeholder="e.g. 500mg"
              value={expectedDosage}
              onChange={(e) => setExpectedDosage(e.target.value)}
            />
          </div>

          {/* Camera / Image Preview Box */}
          <div className="relative min-h-60 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-900/30 flex flex-col items-center justify-center overflow-hidden p-4 text-center">
            {cameraActive ? (
              <div className="w-full space-y-3">
                <video ref={videoRef} autoPlay playsInline className="w-full max-h-64 rounded-xl bg-black object-cover" />
                <div className="flex items-center justify-center gap-2">
                  <Button type="button" variant="primary" size="sm" icon={Camera} onClick={captureFromCamera}>
                    Capture Snapshot
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={stopCamera}>
                    Cancel Camera
                  </Button>
                </div>
              </div>
            ) : previewUrl ? (
              <div className="w-full space-y-3">
                <img src={previewUrl} alt="Medicine preview" className="max-h-64 mx-auto rounded-xl object-contain" />
                <p className="text-[11px] font-mono text-slate-400">{selectedFile?.name}</p>
              </div>
            ) : (
              <div className="space-y-3 py-6">
                <Camera className="w-10 h-10 text-slate-400 mx-auto" />
                <p className="text-xs text-slate-500">
                  Use your device camera or upload a clear photo of the medicine label
                </p>
              </div>
            )}
          </div>

          {cameraError && <p className="text-xs text-amber-600 font-semibold">{cameraError}</p>}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" icon={Camera} onClick={startCamera}>
              Open Camera
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              icon={Upload}
              onClick={() => fileInputRef.current?.click()}
            >
              Upload Photo
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              icon={ShieldCheck}
              loading={verifying}
              disabled={!selectedFile || !expectedName.trim()}
              onClick={handleVerify}
              className="ml-auto"
            >
              Verify with AI
            </Button>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-400 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>
      </Card>

      {/* Verification Output */}
      <Card
        title="AI Verification Verdict"
        subtitle="Label OCR & drug match analysis"
        className="border-slate-200/40 dark:border-slate-800/40"
      >
        {!result ? (
          <div className="py-16 text-center text-xs text-slate-400 space-y-2">
            <RefreshCw className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700" />
            <p>Capture or upload a medicine photo and click "Verify with AI".</p>
          </div>
        ) : (
          <div className="space-y-4 text-xs">
            <div
              className={`p-4 rounded-2xl border flex items-start justify-between gap-3 ${
                result.matchStatus === 'CORRECT_MEDICINE'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                  : result.matchStatus === 'WRONG_MEDICINE'
                  ? 'bg-rose-500/10 border-rose-500/30 text-rose-800 dark:text-rose-300'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-300'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {result.matchStatus === 'CORRECT_MEDICINE' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                ) : result.matchStatus === 'WRONG_MEDICINE' ? (
                  <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                )}
                <div>
                  <h4 className="font-extrabold text-sm">{result.matchStatus.replace('_', ' ')}</h4>
                  <p className="mt-1 leading-relaxed">{result.matchReason}</p>
                </div>
              </div>
              <Badge variant={result.isCorrect ? 'success' : 'danger'}>
                {result.confidenceScore}%
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800">
              <div>
                <span className="text-slate-400 block">Expected</span>
                <span className="font-bold text-slate-800 dark:text-slate-100">
                  {result.comparison?.expected?.name} {result.comparison?.expected?.dosage}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Detected on Label</span>
                <span className="font-bold text-slate-800 dark:text-slate-100">
                  {result.comparison?.extracted?.name} {result.comparison?.extracted?.dosage}
                </span>
              </div>
            </div>

            {result.comparison?.extracted?.activeIngredients?.length > 0 && (
              <div>
                <span className="font-bold text-slate-500 block mb-1">Active Ingredients</span>
                <p>{result.comparison.extracted.activeIngredients.join(', ')}</p>
              </div>
            )}

            {result.comparison?.extracted?.expiryDate && (
              <div>
                <span className="font-bold text-slate-500 block mb-1">Expiry Date</span>
                <p>{result.comparison.extracted.expiryDate}</p>
              </div>
            )}

            {result.isCorrect && (selectedMedId || medicines.some((m) => m.name.toLowerCase() === expectedName.trim().toLowerCase())) && (
              <Button
                type="button"
                variant="primary"
                icon={CheckCircle2}
                disabled={confirmedTaken}
                onClick={handleConfirmTaken}
                className="w-full font-bold"
              >
                {confirmedTaken ? 'Dose Confirmed as Taken (Photo Verified)' : 'Confirm Medicine Taken'}
              </Button>
            )}
          </div>
        )}
      </Card>
    </div>
  );
};

export default PillVerification;

