import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  Lightbulb,
  MapPin,
  Menu,
  Moon,
  RotateCcw,
  Search,
  Sun,
  Sunrise,
  Sunset,
  X,
} from 'lucide-react';
import { CAMPUS_LOCATIONS, CampusLocation, ZONES, ZoneId } from './data/locations';
import { CampusScene, ProjectedLabel } from './scene/CampusScene';

function formatThaiTime(hourFloat: number): { clock: string; period: string; isNight: boolean } {
  const h = Math.floor(hourFloat);
  const m = Math.round((hourFloat - h) * 60) % 60;
  const clock = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} น.`;
  if (hourFloat < 7.5) return { clock, period: 'เช้าตรู่', isNight: true };
  if (hourFloat < 11.5) return { clock, period: 'ช่วงเช้า', isNight: false };
  if (hourFloat < 16.0) return { clock, period: 'กลางวัน', isNight: false };
  if (hourFloat < 18.5) return { clock, period: 'ยามเย็น', isNight: true };
  return { clock, period: 'กลางคืน', isNight: true };
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<CampusScene | null>(null);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeZone, setActiveZone] = useState<ZoneId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [hour, setHour] = useState(13.5);
  const [showLabels, setShowLabels] = useState(true);
  const [leftOpen, setLeftOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [webglError, setWebglError] = useState(false);

  const selectedIdRef = useRef<string | null>(null);
  selectedIdRef.current = selectedId;

  const showLabelsRef = useRef(true);
  showLabelsRef.current = showLabels;

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    try {
      const campus = new CampusScene(mount, {
        onSelectLocation: (locId) => {
          setSelectedId(locId);
        },
        onProjectLabels: (projected: ProjectedLabel[]) => {
          const visibleGlobal = showLabelsRef.current;
          const activeId = selectedIdRef.current;

          for (let i = 0; i < projected.length; i++) {
            const p = projected[i];
            const el = labelRefs.current[p.id];
            if (!el) continue;

            if (!visibleGlobal || !p.visible) {
              el.style.opacity = '0';
              el.style.pointerEvents = 'none';
              continue;
            }

            const isSelected = p.id === activeId;
            const scale = isSelected ? 1.06 : Math.max(0.84, Math.min(1, 56 / Math.max(p.distance, 24)));
            el.style.opacity = '1';
            el.style.pointerEvents = 'auto';
            el.style.zIndex = isSelected ? '30' : String(Math.max(10, Math.round(100 - p.distance)));
            el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(-50%, -100%) scale(${scale.toFixed(3)})`;
          }
        },
        onContextLost: () => setWebglError(true),
      });

      sceneRef.current = campus;
      return () => {
        campus.dispose();
        sceneRef.current = null;
      };
    } catch {
      setWebglError(true);
    }
  }, []);

  useEffect(() => {
    sceneRef.current?.setTimeOfDay(hour);
  }, [hour]);

  const filteredLocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CAMPUS_LOCATIONS.filter((loc) => {
      if (activeZone !== 'all' && loc.zone !== activeZone) return false;
      if (!q) return true;
      return (
        loc.name.toLowerCase().includes(q) ||
        loc.category.toLowerCase().includes(q) ||
        loc.description.toLowerCase().includes(q)
      );
    });
  }, [activeZone, searchQuery]);

  const selectedLocation: CampusLocation | null = useMemo(
    () => CAMPUS_LOCATIONS.find((l) => l.id === selectedId) ?? null,
    [selectedId]
  );

  const selectedZoneMeta = useMemo(
    () => (selectedLocation ? ZONES.find((z) => z.id === selectedLocation.zone) : null),
    [selectedLocation]
  );

  const timeInfo = useMemo(() => formatThaiTime(hour), [hour]);
  const isNightUI = hour >= 18.0 || hour <= 6.5;
  const lightsActive = hour >= 17.2 || hour <= 7.0;

  const handleSelectLocation = (id: string) => {
    setSelectedId(id);
    sceneRef.current?.focusLocation(id);
  };

  const handleResetOverview = () => {
    setSelectedId(null);
    sceneRef.current?.resetOverview();
  };

  const handleStepLocation = (dir: -1 | 1) => {
    if (!selectedLocation) return;
    const idx = CAMPUS_LOCATIONS.findIndex((l) => l.id === selectedLocation.id);
    const nextIdx = (idx + dir + CAMPUS_LOCATIONS.length) % CAMPUS_LOCATIONS.length;
    handleSelectLocation(CAMPUS_LOCATIONS[nextIdx].id);
  };

  const panelSurface = isNightUI
    ? 'bg-slate-900/92 text-slate-100 border-slate-700/80 dark-panel'
    : 'bg-white/92 text-slate-800 border-slate-200/90';

  const mutedText = isNightUI ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className="relative w-screen h-screen overflow-hidden">
      {/* Full-Viewport 3D WebGL Canvas */}
      <div ref={canvasMountRef} className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing" />

      {/* WebGL Fallback if Unavailable */}
      {webglError && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-sky-50 p-6 text-center">
          <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
            <h2 className="font-display text-lg font-bold text-slate-900">
              ไม่สามารถเปิดการแสดงผล 3 มิติ (WebGL) ได้
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              กรุณาเปิดใช้งาน Hardware Acceleration ในเบราว์เซอร์แล้วรีเฟรชหน้าเว็บอีกครั้ง
            </p>
          </div>
        </div>
      )}

      {/* Floating 3D Thai Building Labels Layer */}
      <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
        {CAMPUS_LOCATIONS.map((loc) => {
          const zone = ZONES.find((z) => z.id === loc.zone)!;
          const isSelected = selectedId === loc.id;
          return (
            <button
              key={loc.id}
              ref={(el) => {
                labelRefs.current[loc.id] = el;
              }}
              type="button"
              onClick={() => handleSelectLocation(loc.id)}
              style={{ opacity: 0, willChange: 'transform, opacity' }}
              className={`group absolute left-0 top-0 flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-medium shadow-md transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-emerald-500 ${
                isSelected
                  ? 'border-emerald-500 bg-emerald-600 text-white shadow-emerald-900/25'
                  : isNightUI
                    ? 'border-slate-600 bg-slate-900/92 text-slate-100 hover:border-amber-400 hover:bg-slate-800'
                    : 'border-slate-200 bg-white/95 text-slate-800 hover:border-emerald-500 hover:bg-emerald-50'
              }`}
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: isSelected ? '#ffffff' : zone.color }}
              />
              <span className="font-display">{loc.name}</span>
            </button>
          );
        })}
      </div>

      {/* Top Header Bar */}
      <header className="pointer-events-none fixed left-4 right-4 top-3 z-30 flex items-center justify-between gap-3">
        <div
          className={`pointer-events-auto flex items-center gap-3 rounded-xl border px-3.5 py-2 shadow-sm transition-colors ${panelSurface}`}
        >
          <button
            type="button"
            onClick={() => setLeftOpen((v) => !v)}
            className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
              isNightUI
                ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
            aria-label={leftOpen ? 'ซ่อนเมนูสถานที่' : 'แสดงเมนูสถานที่'}
            title={leftOpen ? 'ซ่อนเมนูสถานที่' : 'แสดงเมนูสถานที่'}
          >
            {leftOpen ? <ChevronLeft className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          <div className="min-w-0">
            <h1 className="font-display truncate text-sm font-bold sm:text-base">
              วิทยาลัยเกษตรและเทคโนโลยีพะเยา
            </h1>
            <p className={`hidden text-xs sm:block ${mutedText}`}>
              แผนที่ศูนย์เรียนรู้ 3 มิติ · {CAMPUS_LOCATIONS.length} จุดเรียนรู้
            </p>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowLabels((v) => !v)}
            className={`flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-xs font-medium shadow-sm transition-colors ${panelSurface} ${
              isNightUI ? 'hover:bg-slate-800' : 'hover:bg-slate-50'
            }`}
          >
            {showLabels ? <Eye className="h-4 w-4 text-emerald-500" /> : <EyeOff className="h-4 w-4" />}
            <span className="hidden sm:inline">{showLabels ? 'ซ่อนป้ายชื่อ' : 'แสดงป้ายชื่อ'}</span>
          </button>

          <button
            type="button"
            onClick={handleResetOverview}
            className="flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl bg-emerald-600 px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>มุมมองรวม</span>
          </button>
        </div>
      </header>

      {/* Left Sidebar Menu (เมนูด้านซ้ายสำหรับเลือกกดไปดูแต่ละอาคาร) */}
      <aside
        className={`fixed bottom-4 left-4 top-20 z-20 flex w-72 flex-col rounded-2xl border shadow-lg transition-transform duration-200 ${panelSurface} ${
          leftOpen ? 'translate-x-0' : '-translate-x-[calc(100%+2rem)] pointer-events-none'
        }`}
      >
        <div className="border-b border-inherit p-3">
          <div className="relative">
            <Search className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${mutedText}`} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาอาคาร หรือฐานเรียนรู้..."
              className={`w-full rounded-lg border py-2 pl-9 pr-8 text-xs outline-none transition-colors ${
                isNightUI
                  ? 'border-slate-700 bg-slate-800 text-slate-100 placeholder:text-slate-400 focus:border-emerald-500'
                  : 'border-slate-200 bg-slate-50 text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white'
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className={`absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 ${mutedText}`}
                aria-label="ล้างคำค้นหา"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Zone Filter Tabs */}
          <div className="mt-2.5 grid grid-cols-5 gap-1">
            <button
              type="button"
              onClick={() => setActiveZone('all')}
              className={`rounded-md py-1.5 text-[11px] font-medium transition-colors ${
                activeZone === 'all'
                  ? 'bg-emerald-600 text-white'
                  : isNightUI
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              ทั้งหมด
            </button>
            {ZONES.map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => setActiveZone(z.id)}
                className={`truncate rounded-md px-1 py-1.5 text-[11px] font-medium transition-colors ${
                  activeZone === z.id
                    ? 'bg-emerald-600 text-white'
                    : isNightUI
                      ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {z.label}
              </button>
            ))}
          </div>
        </div>

        {/* Location List */}
        <div className="custom-scroll flex-1 space-y-1 overflow-y-auto p-2.5">
          {filteredLocations.length === 0 ? (
            <div className={`py-8 text-center text-xs ${mutedText}`}>ไม่พบสถานที่ที่ค้นหา</div>
          ) : (
            filteredLocations.map((loc) => {
              const zone = ZONES.find((z) => z.id === loc.zone)!;
              const isSelected = selectedId === loc.id;
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => handleSelectLocation(loc.id)}
                  className={`flex w-full items-start gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors ${
                    isSelected
                      ? isNightUI
                        ? 'border-emerald-500/70 bg-emerald-950/60 text-white'
                        : 'border-emerald-500/60 bg-emerald-50 text-emerald-950'
                      : isNightUI
                        ? 'border-transparent hover:bg-slate-800/80'
                        : 'border-transparent hover:bg-slate-100/80'
                  }`}
                >
                  <span
                    className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: zone.color }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-display truncate text-[13px] font-semibold">{loc.name}</div>
                    <div className={`truncate text-[11px] ${mutedText}`}>
                      {zone.label} · {loc.category}
                    </div>
                  </div>
                  <MapPin
                    className={`mt-1 h-3.5 w-3.5 shrink-0 ${
                      isSelected ? 'text-emerald-500' : 'opacity-30'
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Right Day / Night Time Control (แถบปรับเวลา กลางวัน/กลางคืน ด้านขวา) */}
      <aside
        className={`fixed right-4 top-20 z-20 w-56 rounded-2xl border p-3.5 shadow-lg transition-colors ${panelSurface}`}
      >
        <div className="flex items-center justify-between">
          <span className="font-display text-xs font-semibold">ช่วงเวลาจำลอง</span>
          <span className="tabular-nums text-xs font-bold text-emerald-600 dark:text-emerald-400">
            {timeInfo.clock}
          </span>
        </div>

        <div className="mt-2 flex items-center gap-2 text-xs">
          {lightsActive ? (
            <Moon className="h-4 w-4 text-amber-400" />
          ) : (
            <Sun className="h-4 w-4 text-amber-500" />
          )}
          <span className="font-medium">{timeInfo.period}</span>
        </div>

        <div className="mt-3">
          <input
            type="range"
            min={5.5}
            max={23}
            step={0.25}
            value={hour}
            onChange={(e) => setHour(parseFloat(e.target.value))}
            aria-label="ปรับเวลา กลางวัน กลางคืน"
            className="time-slider w-full"
          />
          <div className={`mt-1 flex justify-between text-[10px] ${mutedText}`}>
            <span>05:30</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>23:00</span>
          </div>
        </div>

        {/* Quick Time Presets */}
        <div className="mt-3 grid grid-cols-4 gap-1">
          {[
            { label: 'เช้า', val: 7.0, icon: Sunrise },
            { label: 'กลางวัน', val: 13.5, icon: Sun },
            { label: 'เย็น', val: 17.75, icon: Sunset },
            { label: 'กลางคืน', val: 21.0, icon: Moon },
          ].map((preset) => {
            const Icon = preset.icon;
            const active = Math.abs(hour - preset.val) < 0.8;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => setHour(preset.val)}
                className={`flex flex-col items-center gap-0.5 rounded-lg py-1.5 text-[10px] font-medium transition-colors ${
                  active
                    ? 'bg-emerald-600 text-white'
                    : isNightUI
                      ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>

        {/* Building & Street Lamp Status */}
        <div
          className={`mt-3 flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-[11px] ${
            lightsActive
              ? isNightUI
                ? 'border-amber-500/40 bg-amber-950/50 text-amber-200'
                : 'border-amber-300 bg-amber-50 text-amber-900'
              : isNightUI
                ? 'border-slate-700 bg-slate-800/70 text-slate-300'
                : 'border-slate-200 bg-slate-50 text-slate-600'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <Lightbulb className={`h-3.5 w-3.5 ${lightsActive ? 'text-amber-400' : ''}`} />
            ไฟอาคารและไฟถนน
          </span>
          <span className="font-semibold">{lightsActive ? 'เปิดสว่าง' : 'ปิด'}</span>
        </div>
      </aside>

      {/* Bottom Selected Location Detail Card OR Subtle Navigation Hint */}
      {selectedLocation && selectedZoneMeta ? (
        <div className="pointer-events-none fixed bottom-4 left-4 right-4 z-20 flex justify-center">
          <div
            className={`pointer-events-auto w-full max-w-lg rounded-2xl border p-4 shadow-xl transition-colors ${panelSurface}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className={`flex items-center gap-1.5 text-xs ${mutedText}`}>
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: selectedZoneMeta.color }}
                  />
                  <span>{selectedZoneMeta.label}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedLocation.category}</span>
                </div>
                <h2 className="font-display mt-0.5 text-base font-bold sm:text-lg">
                  {selectedLocation.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={handleResetOverview}
                className={`rounded-lg p-1.5 transition-colors ${
                  isNightUI ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'
                }`}
                aria-label="ปิดรายละเอียดและกลับมุมมองรวม"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className={`mt-2 text-xs leading-relaxed sm:text-sm ${isNightUI ? 'text-slate-300' : 'text-slate-600'}`}>
              {selectedLocation.description}
            </p>

            <div className={`mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] ${mutedText}`}>
              {selectedLocation.highlights.map((item, idx) => (
                <span key={item} className="inline-flex items-center gap-2">
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <span>{item}</span>
                </span>
              ))}
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-inherit pt-2.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleStepLocation(-1)}
                  className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    isNightUI
                      ? 'border-slate-700 bg-slate-800 hover:bg-slate-700'
                      : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                  }`}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  ก่อนหน้า
                </button>
                <button
                  type="button"
                  onClick={() => handleStepLocation(1)}
                  className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    isNightUI
                      ? 'border-slate-700 bg-slate-800 hover:bg-slate-700'
                      : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                  }`}
                >
                  ถัดไป
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleResetOverview}
                className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
              >
                <Compass className="h-3.5 w-3.5" />
                ภาพรวมโรงเรียน
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="pointer-events-none fixed bottom-4 left-4 right-4 z-10 flex justify-center">
          <div
            className={`rounded-xl border px-3.5 py-1.5 text-center text-[11px] shadow-sm ${panelSurface}`}
          >
            ลากเพื่อหมุน 360° · เลื่อนล้อเมาส์เพื่อซูม · คลิกขวาเพื่อเลื่อนมุมมอง · คลิกที่ป้ายชื่อหรืออาคารเพื่อซูมเข้าชม
          </div>
        </div>
      )}
    </div>
  );
}
