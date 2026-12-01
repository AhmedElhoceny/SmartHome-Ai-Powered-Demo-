/* =========================================================
   SmartHome 3D — Background Data Collector

   Samples all zone sensors, AC, and light states every
   60 seconds and POSTs each snapshot to the local dev
   server (POST /api/log), which appends it as a JSON line
   to smarthome-data.jsonl on disk.

   JSONL record schema:
   { ts, zones: [{ id, name, temp, humidity, people, light, ac? }], fixtures: [...] }
   ========================================================= */

const INTERVAL_MS = 60_000; // 1 minute
const LOG_ENDPOINT = '/api/log';

export class DataCollector {
    constructor(sensorManager, acManager, lightManager) {
        this._sensors  = sensorManager;
        this._ac       = acManager;
        this._lights   = lightManager;
        this._timer    = null;
        this._count    = 0;
        this._lastTs   = null;
        this._mode     = 'idle'; // 'idle' | 'active'
        this._statusCb = null;
    }

    /* Register a callback invoked after every status change.
       Receives { mode, count, lastTs }. */
    onStatus(cb) {
        this._statusCb = cb;
    }

    get isRunning() {
        return this._timer !== null;
    }

    start() {
        if (this._timer) return;
        this._mode = 'active';
        this._collect();  // immediate first sample
        this._timer = setInterval(() => this._collect(), INTERVAL_MS);
        this._notify();
    }

    stop() {
        if (this._timer) clearInterval(this._timer);
        this._timer = null;
        this._mode  = 'idle';
        this._notify();
    }

    triggerNow() {
        return this._collect();
    }

    /* ---------- Private ---------- */

    _notify() {
        if (this._statusCb) {
            this._statusCb({ mode: this._mode, count: this._count, lastTs: this._lastTs });
        }
    }

    async _collect() {
        const ts       = new Date().toISOString();
        const readings = this._sensors.getAll();
        const allUnits = this._lights.getUnits();
        const summary  = this._sensors.getStudioSummary ? this._sensors.getStudioSummary() : null;
        const plumbing = this._sensors.getPlumbingStatus ? this._sensors.getPlumbingStatus() : null;

        const record = {
            ts,
            studio: summary,
            plumbing,
            zones: readings.map((r) => {
                const ac    = this._ac.getUnit(r.zoneId);
                const lUnit = this._lights.getUnit(r.zoneId);
                const entry = {
                    id:        r.zoneId,
                    name:      r.name,
                    temp:      r.temperature,
                    humidity:  r.humidity,
                    people:    r.people,
                    co2:       r.co2 || 420,
                    heatWatts: r.heatWatts || 0,
                    light:     lUnit ? lUnit.state.on : null,
                };
                if (ac) entry.ac = { on: ac.state.on, target: ac.state.target };
                return entry;
            }),
            fixtures: allUnits.map((u) => ({
                id: u.id,
                code: u.code || "",
                label: u.name,
                on: u.state.on,
                level: u.state.level ?? 100,
            })),
        };

        try {
            const res = await fetch(LOG_ENDPOINT, {
                method:  'POST',
                headers: { 'Content-Type': 'application/json' },
                body:    JSON.stringify(record),
            });
            if (res.ok) {
                this._count++;
                this._lastTs = ts;
            } else {
                console.warn('DataCollector: server returned', res.status);
            }
        } catch (err) {
            console.error('DataCollector: POST failed', err);
        }

        this._notify();
    }
}
