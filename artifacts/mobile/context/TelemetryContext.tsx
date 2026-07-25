import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface TelemetryData {
  speed: number;          // km/h
  rpm: number;            // 0–8000
  gear: number;           // -1=R, 0=N, 1–6
  boost: number;          // PSI 0–30
  engineTemp: number;     // °C 60–130
  fuelLevel: number;      // % 0–100
  throttle: number;       // % 0–100
  brake: number;          // % 0–100
  gLateral: number;       // –3 to +3 G
  gLongitudinal: number;  // –3 to +3 G
  lapTimeMs: number;      // ms
  connected: boolean;
}

export interface TelemetrySettings {
  serverIP: string;
  serverPort: string;
  units: 'kmh' | 'mph';
  demoMode: boolean;
}

interface TelemetryContextValue {
  data: TelemetryData;
  settings: TelemetrySettings;
  updateSettings: (patch: Partial<TelemetrySettings>) => void;
}

// ─── Context ─────────────────────────────────────────────────────────────────

const TelemetryContext = createContext<TelemetryContextValue | null>(null);

export function useTelemetry() {
  const ctx = useContext(TelemetryContext);
  if (!ctx) throw new Error('useTelemetry must be inside TelemetryProvider');
  return ctx;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getGear(speed: number): number {
  if (speed < 5) return 0;
  if (speed < 42) return 1;
  if (speed < 85) return 2;
  if (speed < 130) return 3;
  if (speed < 175) return 4;
  if (speed < 230) return 5;
  return 6;
}

const GEAR_BANDS: [number, number][] = [
  [0, 42], [42, 85], [85, 130], [130, 175], [175, 230], [230, 300],
];

function computeRPM(speed: number, gear: number): number {
  if (gear === 0) return 800 + Math.random() * 80;
  const band = GEAR_BANDS[gear - 1] ?? [0, 300];
  const bandRange = band[1] - band[0];
  const pos = Math.max(0, Math.min(1, (speed - band[0]) / bandRange));
  return 2000 + pos * 5800;
}

// Driving simulation: 35-second lap cycle
function getDrivingTargets(t: number) {
  const lap = t % 35;
  let speed = 0;
  let throttle = 0;
  let brake = 0;
  let gLat = 0;
  let gLong = 0;

  if (lap < 3) {
    // Slow hairpin
    speed = 55 + Math.sin(lap * 1.2) * 12;
    throttle = 20;
    brake = 8;
    gLat = Math.sin(lap * 2.1) * 2.3;
    gLong = 0.1;
  } else if (lap < 14) {
    // Hard acceleration – long straight
    const p = (lap - 3) / 11;
    speed = 55 + p * 215;
    throttle = 88 + Math.sin(lap * 5) * 7;
    brake = 0;
    gLat = Math.sin(lap * 0.9) * 0.3;
    gLong = 0.55 + p * 0.3;
  } else if (lap < 18) {
    // Hard braking
    const p = (lap - 14) / 4;
    speed = 270 - p * 210;
    throttle = 5;
    brake = 85 + p * 10;
    gLat = Math.sin(lap * 0.6) * 0.5;
    gLong = -(1.5 + p * 1.2);
  } else if (lap < 24) {
    // Corner exit sequence
    const p = (lap - 18) / 6;
    speed = 60 + p * 90;
    throttle = 30 + p * 45;
    brake = Math.max(0, 12 - p * 15);
    gLat = Math.sin(lap * 0.85 + 1) * 2.4;
    gLong = 0.2 + p * 0.4;
  } else if (lap < 30) {
    // Chicane – medium speed
    const p = (lap - 24) / 6;
    speed = 140 + Math.sin(p * Math.PI * 2) * 55;
    throttle = 55 + Math.sin(p * Math.PI * 2) * 28;
    brake = Math.max(0, Math.sin(p * Math.PI * 2 + Math.PI) * 28);
    gLat = Math.sin(lap * 1.1) * 1.9;
    gLong = Math.sin(p * Math.PI * 2) * 0.5;
  } else {
    // Deceleration into hairpin
    const p = (lap - 30) / 5;
    speed = 185 - p * 130;
    throttle = 25 - p * 18;
    brake = p * 48;
    gLat = Math.sin(lap * 0.7) * 1.6;
    gLong = -p * 0.85;
  }

  return { speed, throttle, brake, gLat, gLong };
}

const SETTINGS_KEY = '@drivehub_settings';

const DEFAULT_SETTINGS: TelemetrySettings = {
  serverIP: '192.168.1.100',
  serverPort: '20777',
  units: 'kmh',
  demoMode: true,
};

const DEFAULT_DATA: TelemetryData = {
  speed: 0,
  rpm: 800,
  gear: 0,
  boost: 0,
  engineTemp: 60,
  fuelLevel: 100,
  throttle: 0,
  brake: 0,
  gLateral: 0,
  gLongitudinal: 0,
  lapTimeMs: 0,
  connected: true,
};

// ─── Provider ─────────────────────────────────────────────────────────────────

export function TelemetryProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<TelemetrySettings>(DEFAULT_SETTINGS);
  const [data, setData] = useState<TelemetryData>(DEFAULT_DATA);

  const simTime = useRef(0);
  const simState = useRef({ ...DEFAULT_DATA });

  // Load persisted settings
  useEffect(() => {
    AsyncStorage.getItem(SETTINGS_KEY).then((raw) => {
      if (raw) {
        try {
          setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(raw) });
        } catch {
          // ignore parse error
        }
      }
    });
  }, []);

  const updateSettings = (patch: Partial<TelemetrySettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      return next;
    });
  };

  // Simulation loop at 10 Hz
  useEffect(() => {
    if (!settings.demoMode) return;

    const interval = setInterval(() => {
      simTime.current += 0.1;
      const T = simTime.current;
      const s = simState.current;
      const { speed, throttle, brake, gLat, gLong } = getDrivingTargets(T);

      // Low-pass filter toward targets
      const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

      s.speed = lerp(s.speed, speed, 0.08);
      s.throttle = lerp(s.throttle, throttle, 0.18);
      s.brake = lerp(s.brake, brake, 0.22);
      s.gLateral = lerp(s.gLateral, gLat, 0.12);
      s.gLongitudinal = lerp(s.gLongitudinal, gLong, 0.12);

      s.gear = getGear(s.speed);
      s.rpm = lerp(s.rpm, computeRPM(s.speed, s.gear), 0.15);

      // Boost: tied to throttle + RPM
      const targetBoost =
        s.throttle > 30 && s.rpm > 3000
          ? (s.throttle / 100) * Math.min(1, (s.rpm - 3000) / 4000) * 28
          : 0;
      s.boost = lerp(s.boost, targetBoost, 0.1);

      // Engine temp: ramps up to ~93°C
      const targetTemp =
        60 + Math.min(33, T * 0.6) + (s.rpm > 6500 ? 2.5 : 0);
      s.engineTemp = lerp(s.engineTemp, targetTemp, 0.004);

      // Fuel: depletes with throttle usage
      s.fuelLevel = Math.max(0, s.fuelLevel - (s.throttle / 100) * 0.004);

      // Lap timer
      s.lapTimeMs += 100;

      setData({ ...s });
    }, 100);

    return () => clearInterval(interval);
  }, [settings.demoMode]);

  return (
    <TelemetryContext.Provider value={{ data, settings, updateSettings }}>
      {children}
    </TelemetryContext.Provider>
  );
}
