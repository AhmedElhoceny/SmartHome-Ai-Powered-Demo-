/* =========================================================
   SmartHome 3D — Sensor Simulation (Phase 4)

   Simulates per-block sensor readings — temperature (°C),
   humidity (%) and people count — and streams periodic
   updates to subscribers. Values react to the Living-room AC
   and to occupancy, mimicking a real sensor feed. The mock
   source is isolated here so it can later be swapped for a
   real API / WebSocket / MQTT stream.
   ========================================================= */

import { ZONES, SENSOR_DEFAULTS } from "./layout.js";

const TICK_MS = 2000; // update cadence
const AMBIENT = 26.5; // outside/idle temperature the room drifts toward

function rand(min, max) {
    return min + Math.random() * (max - min);
}
function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
}

export class SensorManager {
    /**
     * @param {ACManager} acManager  used to read AC influence per zone
     */
    constructor(acManager) {
        this.acManager = acManager;
        this.subscribers = [];
        this.timer = null;

        // Seed readings from defaults.
        this.readings = {};
        ZONES.forEach((z) => {
            const d = SENSOR_DEFAULTS[z.id] || { temperature: 26, humidity: 45, people: 0 };
            this.readings[z.id] = { ...d };
        });
    }

    /* ---------- Subscription ---------- */
    subscribe(cb) {
        this.subscribers.push(cb);
        cb(this.getAll()); // push current state immediately
        return () => {
            this.subscribers = this.subscribers.filter((s) => s !== cb);
        };
    }

    _emit() {
        const snapshot = this.getAll();
        this.subscribers.forEach((cb) => cb(snapshot));
    }

    /* ---------- Public accessors ---------- */
    getAll() {
        return ZONES.map((z) => ({
            zoneId: z.id,
            name: z.name,
            temperature: this.readings[z.id].temperature,
            humidity: this.readings[z.id].humidity,
            people: this.readings[z.id].people,
        }));
    }

    get(zoneId) {
        return this.readings[zoneId];
    }

    /* ---------- Manual occupancy control ---------- */
    setPeople(zoneId, count) {
        const r = this.readings[zoneId];
        if (!r) return;
        r.people = clamp(Math.round(count), 0, 12);
        this._emit();
    }

    /* ---------- Lifecycle ---------- */
    start() {
        if (this.timer) return;
        this._tick(); // immediate first sample
        this.timer = setInterval(() => this._tick(), TICK_MS);
    }

    stop() {
        if (this.timer) clearInterval(this.timer);
        this.timer = null;
    }

    /* ---------- Simulation step ---------- */
    _tick() {
        ZONES.forEach((z) => {
            const r = this.readings[z.id];
            const ac = this.acManager ? this.acManager.getUnit(z.id) : null;
            const cooling = ac && ac.state.on;

            // Occupancy is user-controlled (see setPeople); left unchanged here.

            // Temperature: pulled toward the AC target when cooling,
            // otherwise drifts toward ambient. Occupancy adds heat.
            if (cooling) {
                r.temperature += (ac.state.target - r.temperature) * 0.18;
            } else {
                r.temperature += (AMBIENT - r.temperature) * 0.05;
            }
            r.temperature += r.people * 0.03 + rand(-0.15, 0.15);
            r.temperature = Math.round(clamp(r.temperature, 15, 35) * 10) / 10;

            // Humidity: rises with occupancy, drops slightly when cooling.
            let humTarget = 44 + r.people * 1.6 - (cooling ? 5 : 0);
            r.humidity += (humTarget - r.humidity) * 0.12 + rand(-0.6, 0.6);
            r.humidity = Math.round(clamp(r.humidity, 30, 70));
        });

        this._emit();
    }
}
