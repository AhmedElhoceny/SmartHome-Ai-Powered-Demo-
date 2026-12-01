/* =========================================================
   SmartHome 3D — Interactive Zones & Heatmap (Phase 5)

   Builds a clickable floor overlay per partition. The overlay
   doubles as a temperature heatmap (blue = cool, red = warm)
   and supports hover / selection highlighting. Meshes are
   exposed for raycasting from the app.
   ========================================================= */

import * as THREE from "three";
import { ZONES } from "./layout.js";

const HEAT_MIN = 20; // °C -> coolest (blue)
const HEAT_MAX = 30; // °C -> warmest (red)
const FLOOR_GRAY = 0x8a8f98; // uniform gray for every block floor

export class ZoneManager {
    constructor() {
        this.group = new THREE.Group();
        this.group.name = "Zones";
        this.zones = [];
        this.heatmapEnabled = true;
        this._build();
    }

    _build() {
        ZONES.forEach((z) => {
            const geo = new THREE.PlaneGeometry(z.rect.w, z.rect.d);
            const mat = new THREE.MeshBasicMaterial({
                color: FLOOR_GRAY,
                transparent: true,
                opacity: 0.28,
                depthWrite: false,
            });
            const mesh = new THREE.Mesh(geo, mat);
            mesh.rotation.x = -Math.PI / 2;
            mesh.position.set(z.rect.x, 0.02, z.rect.z);
            mesh.name = `Zone:${z.id}`;
            mesh.userData = { zoneId: z.id, baseColor: FLOOR_GRAY };
            this.group.add(mesh);

            this.zones.push({
                id: z.id,
                name: z.name,
                mesh,
                mat,
                baseColor: FLOOR_GRAY,
                temp: null,
                hovered: false,
                selected: false,
            });
        });
    }

    /* ---------- Raycast targets ---------- */
    getMeshes() {
        return this.zones.map((z) => z.mesh);
    }

    getZone(id) {
        return this.zones.find((z) => z.id === id);
    }

    /* ---------- Heatmap ---------- */
    setHeatmap(on) {
        this.heatmapEnabled = !!on;
        this._refresh();
    }

    updateReadings(readings) {
        readings.forEach((r) => {
            const z = this.getZone(r.zoneId);
            if (z) z.temp = r.temperature;
        });
        this._refresh();
    }

    _tempColor(temp) {
        const t = Math.max(HEAT_MIN, Math.min(HEAT_MAX, temp));
        // Hue 240 (blue) when cool -> 0 (red) when warm.
        const hue = 240 * (1 - (t - HEAT_MIN) / (HEAT_MAX - HEAT_MIN));
        const c = new THREE.Color();
        c.setHSL(hue / 360, 0.75, 0.5);
        return c;
    }

    _refresh() {
        this.zones.forEach((z) => {
            const active = z.hovered || z.selected;
            if (this.heatmapEnabled && z.temp != null) {
                z.mat.color.copy(this._tempColor(z.temp));
                z.mat.opacity = active ? 0.45 : 0.28;
            } else {
                z.mat.color.setHex(FLOOR_GRAY);
                z.mat.opacity = active ? 0.40 : 0.20;
            }
        });
    }

    /* ---------- Highlighting ---------- */
    setHover(id) {
        let changed = false;
        this.zones.forEach((z) => {
            const h = z.id === id;
            if (z.hovered !== h) {
                z.hovered = h;
                changed = true;
            }
        });
        if (changed) this._refresh();
        return changed;
    }

    setSelected(id) {
        this.zones.forEach((z) => (z.selected = z.id === id));
        this._refresh();
    }
}
