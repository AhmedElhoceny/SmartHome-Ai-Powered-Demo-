/* =========================================================
   SmartHome 3D — Lighting Control (Phase 3+)

   Builds a ceiling light fixture per zone with a warm point
   light, and exposes on/off actions. The fixture disc glows
   when on and dims when off; the point light illuminates the
   surrounding partition.
   ========================================================= */

import * as THREE from "three";
import { LIGHTING_DESIGN, ZONES, COLORS } from "./layout.js";

function zoneName(id) {
    const z = ZONES.find((z) => z.id === id);
    return z ? z.name : id;
}

export class LightManager {
    constructor() {
        this.group = new THREE.Group();
        this.group.name = "ZoneLighting";
        this.units = [];
        this._build();
    }

    _build() {
        const D = LIGHTING_DESIGN;
        D.fixtures.forEach((cfg) => this._buildFixture(D, cfg));
        this._buildSensors(D);
    }

    /* A square light fixture and (for zones) a light. */
    _buildFixture(D, cfg) {
        const root = new THREE.Group();
        root.position.set(cfg.x, D.ceilingY, cfg.z);

        // Square fixture plate.
        const fixtureMat = new THREE.MeshStandardMaterial({
            color: D.colors.fixture,
            emissive: D.colors.fixture,
            emissiveIntensity: 0.9,
            roughness: 0.4,
        });
        const fixture = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.34), fixtureMat);
        root.add(fixture);
        this.group.add(root);

        // Warm point light illuminating the area below the fixture.
        const light = new THREE.PointLight(COLORS.lightWarm, 1.1, 9, 2);
        light.position.set(0, -0.1, 0);
        root.add(light);

        const record = {
            id: cfg.id,
            code: cfg.code || "",
            zoneId: cfg.zoneId, // present only for zone-linked fixtures
            name: cfg.label || (cfg.zoneId ? zoneName(cfg.zoneId) : cfg.id),
            fixtureMat,
            light,
            baseColor: D.colors.fixture,
            state: { on: true, level: 100 }, // power level percentage (100% -> 50% -> 0%)
        };
        this.units.push(record);
        this._applyVisual(record);
    }

    /* Pink lighting-sensor markers. */
    _buildSensors(D) {
        D.sensors.forEach((s) => {
            const mat = new THREE.MeshStandardMaterial({
                color: D.colors.sensor,
                emissive: D.colors.sensor,
                emissiveIntensity: 0.6,
                roughness: 0.5,
            });
            const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.16), mat);
            m.position.set(s.x, D.ceilingY - 0.02, s.z);
            this.group.add(m);
        });
    }

    getUnit(id) {
        return this.units.find((u) => u.id === id || u.zoneId === id);
    }

    getUnits() {
        return this.units;
    }

    setPower(id, on) {
        const u = this.getUnit(id);
        if (!u) return;
        u.state.on = !!on;
        this._applyVisual(u);
    }

    setLevel(id, percent) {
        const u = this.getUnit(id);
        if (!u) return;
        u.state.level = Math.max(0, Math.min(100, Math.round(percent)));
        this._applyVisual(u);
    }

    _applyVisual(u) {
        const on = u.state.on;
        const factor = on ? (u.state.level / 100) : 0;
        u.light.intensity = 1.1 * factor;
        u.fixtureMat.emissive.setHex(on ? u.baseColor : COLORS.lightOff);
        u.fixtureMat.emissiveIntensity = on ? (0.9 * factor) : 0.1;
    }
}
