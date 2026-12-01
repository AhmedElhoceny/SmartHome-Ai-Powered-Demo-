/* =========================================================
   SmartHome 3D — Sensor Simulation (Phase 4)

   Simulates per-block sensor readings — temperature (°C),
   humidity (%) and people count — and streams periodic
   updates to subscribers. Values react to the Living-room AC
   and to occupancy, mimicking a real sensor feed. The mock
   source is isolated here so it can later be swapped for a
   real API / WebSocket / MQTT stream.
   ========================================================= */

import { ZONES, SENSOR_DEFAULTS, THERMAL_PARAMETERS, BIM_ELEMENTS, PLUMBING_ZONES, MAIN_VALVE } from "./layout.js";

const TICK_MS = 2000; // update cadence
const AMBIENT = THERMAL_PARAMETERS.baseAmbient; // baseline outside/ambient temperature (26.5 °C)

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
            const d = SENSOR_DEFAULTS[z.id] || { temperature: 26, humidity: 45, people: 0, co2: 420 };
            this.readings[z.id] = { ...d };
        });

        // Plumbing network state (BIM + IoT Moisture Sensors + Valve)
        this.plumbing = {
            valve: { code: MAIN_VALVE.code, name: MAIN_VALVE.name, open: true, bmsTriggered: false },
            zones: {
                zone01: { id: "zone01", code: "Zone 01", name: "منطقة الحوض (Sink)", sensorCode: "MST-01", pipeCode: "CW-SINK-01", moisture: 18, leak: false, waterFlow: 0 },
                zone02: { id: "zone02", code: "Zone 02", name: "منطقة القاعدة (Toilet)", sensorCode: "MST-02", pipeCode: "CW-WC-01", moisture: 16, leak: false, waterFlow: 0 },
                zone03: { id: "zone03", code: "Zone 03", name: "منطقة المطبخ (Kitchen)", sensorCode: "MST-03", pipeCode: "CW-KIT-01", moisture: 15, leak: false, waterFlow: 0 },
            }
        };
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
            co2: this.readings[z.id].co2 || 420,
            heatWatts: this.readings[z.id].people * THERMAL_PARAMETERS.wattsPerPerson,
        }));
    }

    get(zoneId) {
        return this.readings[zoneId];
    }

    /* Studio aggregate summary for IoT / BIM / AI integration */
    getStudioSummary() {
        const totalPeople = Object.values(this.readings).reduce((sum, r) => sum + r.people, 0);
        const heatWatts = totalPeople * THERMAL_PARAMETERS.wattsPerPerson;
        const predictedTemp = Math.round((AMBIENT + totalPeople * THERMAL_PARAMETERS.tempRisePerPerson) * 10) / 10;
        const studioCO2 = Math.round(420 + totalPeople * 130);
        return {
            totalPeople,
            heatWatts,
            predictedTemp,
            co2: studioCO2,
            isSurge: totalPeople >= THERMAL_PARAMETERS.surgePeopleThreshold,
        };
    }

    /* ---------- Manual occupancy control ---------- */
    setPeople(zoneId, count) {
        const r = this.readings[zoneId];
        if (!r) return;
        r.people = clamp(Math.round(count), 0, 12);
        this._emit();
    }

    /* Set whole-studio occupancy scenario (e.g. 2 normal vs 6 surge) */
    setStudioOccupancy(count) {
        const total = clamp(Math.round(count), 0, 16);
        if (total === 6) {
            // Scenario: 2 original + 4 visitors = 6 people (4 in living, 2 in dining)
            this.readings["living"].people = 4;
            this.readings["dining"].people = 2;
            this.readings["kitchen"].people = 0;
            this.readings["bathroom"].people = 0;
        } else if (total === 2) {
            // Scenario: Base state (2 in living)
            this.readings["living"].people = 2;
            this.readings["dining"].people = 0;
            this.readings["kitchen"].people = 0;
            this.readings["bathroom"].people = 0;
        } else {
            this.readings["living"].people = total;
            this.readings["dining"].people = 0;
            this.readings["kitchen"].people = 0;
            this.readings["bathroom"].people = 0;
        }
        this._emit();
    }

    /* ---------- Plumbing Network & Leak Detection Methods ---------- */
    getPlumbingStatus() {
        return {
            valve: { ...this.plumbing.valve },
            zones: Object.values(this.plumbing.zones).map((pz) => ({
                ...pz,
                status: pz.leak ? (pz.moisture > 60 ? "CRITICAL LEAK" : "LEAK DETECTED") : "Normal",
            })),
        };
    }

    triggerPipeBreak(zoneId = "zone01") {
        const pz = this.plumbing.zones[zoneId];
        if (!pz) return;
        pz.leak = true;
        pz.waterFlow = 0; // Notice: water usage is 0, yet moisture rises!
        this._emit();
    }

    resetPlumbing() {
        this.plumbing.valve.open = true;
        this.plumbing.valve.bmsTriggered = false;
        Object.values(this.plumbing.zones).forEach((pz) => {
            pz.leak = false;
            pz.moisture = 16 + Math.round(Math.random() * 3);
            pz.waterFlow = 0;
        });
        this._emit();
    }

    setValve(open, byBms = false) {
        this.plumbing.valve.open = !!open;
        if (byBms) this.plumbing.valve.bmsTriggered = true;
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
        const totalPeople = Object.values(this.readings).reduce((sum, r) => sum + r.people, 0);
        const ac = this.acManager ? this.acManager.getUnit("living") : null;
        const cooling = ac && ac.state.on;

        ZONES.forEach((z) => {
            const r = this.readings[z.id];

            // Temperature equilibrium model based on metabolic heat load:
            // Heat Load = N_people * 120 W, equilibrium rise = N_people * 0.65 °C
            const metabolicHeat = r.people * THERMAL_PARAMETERS.tempRisePerPerson;
            const targetEquilibrium = AMBIENT + metabolicHeat;

            if (cooling) {
                // AC pulls temperature toward setpoint; high occupancy adds thermal resistance
                const effectiveTarget = ac.state.target + (r.people > 3 ? 0.6 : 0);
                r.temperature += (effectiveTarget - r.temperature) * 0.16;
            } else {
                r.temperature += (targetEquilibrium - r.temperature) * 0.08;
            }
            r.temperature += rand(-0.08, 0.08);
            r.temperature = Math.round(clamp(r.temperature, 16, 40) * 10) / 10;

            // Humidity: rises with occupancy, drops slightly when cooling.
            const baseHum = z.id === "bathroom" ? 52 : 44;
            const pplFactor = z.id === "bathroom" ? 4.5 : 1.6;
            let humTarget = baseHum + r.people * pplFactor - (cooling ? 5 : 0);
            r.humidity += (humTarget - r.humidity) * 0.12 + rand(-0.5, 0.5);
            r.humidity = Math.round(clamp(r.humidity, 30, 85));

            // CO2 sensor in ppm (baseline 420 ppm outdoors, +130 ppm per occupant)
            const co2Target = 420 + r.people * 130 + (totalPeople > r.people ? (totalPeople - r.people) * 35 : 0);
            if (!r.co2) r.co2 = 420;
            r.co2 += (co2Target - r.co2) * 0.15 + rand(-4, 4);
            r.co2 = Math.round(clamp(r.co2, 400, 2400));
        });

        // Plumbing network simulation step
        Object.values(this.plumbing.zones).forEach((pz) => {
            if (pz.leak) {
                if (this.plumbing.valve.open) {
                    // Pipe is cracked under pressure: moisture in wall climbs rapidly
                    pz.moisture += 4.5 + rand(-0.3, 0.5);
                    pz.moisture = clamp(Math.round(pz.moisture), 15, 96);
                } else {
                    // BMS shut off valve: leak stopped, moisture begins very slow natural drying
                    pz.moisture -= 0.3;
                    pz.moisture = clamp(Math.round(pz.moisture), 35, 96);
                }
            } else {
                // Normal baseline moisture in concrete/drywall (15-20%)
                pz.moisture += rand(-0.2, 0.2);
                pz.moisture = clamp(Math.round(pz.moisture), 14, 24);
            }
        });

        this._emit();
    }
}
