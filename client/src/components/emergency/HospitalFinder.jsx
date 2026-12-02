import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import { getCurrentPosition } from '../../services/locationService';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { MapPin, Phone, Clock, ExternalLink } from 'lucide-react';

const HospitalFinder = () => {
  const [hospitals, setHospitals] = useState([]);
  const [coords, setCoords] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHospitals = async () => {
      setLoading(true);
      try {
        let loc = null;
        try {
          loc = await getCurrentPosition();
          setCoords(loc);
        } catch {
          loc = null;
        }
        const list = await apiService.getNearestHospitals(loc?.latitude, loc?.longitude);
        setHospitals(list);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHospitals();
  }, []);

  const mapsSearchUrl = coords
    ? `https://www.google.com/maps/search/hospital+emergency/@${coords.latitude},${coords.longitude},14z`
    : 'https://www.google.com/maps/search/hospital+emergency+near+me';

  return (
    <Card
      title="Emergency Triage Directory"
      subtitle={
        coords
          ? `Using live GPS (${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}) • Sample directory below`
          : 'Sample hospital directory (enable GPS for live Maps lookup)'
      }
      headerAction={
        <a href={mapsSearchUrl} target="_blank" rel="noreferrer">
          <Button variant="outline" size="sm" icon={ExternalLink}>
            Nearby on Maps
          </Button>
        </a>
      }
      className="border-slate-200/40 dark:border-slate-800/40"
    >
      {loading ? (
        <div className="py-16 text-center text-xs text-slate-400 animate-pulse">
          Locating triage facilities...
        </div>
      ) : (
        <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
          {hospitals.map((h) => (
            <div
              key={h.id}
              className="p-4 rounded-2xl border border-slate-100 dark:border-slate-900 bg-slate-50/40 dark:bg-slate-900/10 space-y-3 hover:border-slate-200 dark:hover:border-slate-850 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 leading-tight">
                    {h.name}
                  </h4>
                  <div className="flex items-center gap-1.5 mt-1 text-slate-450 dark:text-slate-500 text-xs">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{h.address} • {h.distance}</span>
                  </div>
                </div>

                <Badge
                  variant={h.status.includes('Normal') ? 'success' : h.status.includes('High') ? 'warning' : 'danger'}
                  size="sm"
                >
                  {h.status}
                </Badge>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-900 pt-2.5 text-xs text-slate-500 dark:text-slate-455 font-medium">
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4 text-emerald-500" />
                  Wait: <span className="font-bold text-slate-800 dark:text-slate-200">{h.waitTime}</span>
                </span>

                <a href={`tel:${h.phone}`}>
                  <Button variant="outline" size="sm" icon={Phone} className="py-1.5 text-[10px]">
                    Call ER
                  </Button>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

export default HospitalFinder;
