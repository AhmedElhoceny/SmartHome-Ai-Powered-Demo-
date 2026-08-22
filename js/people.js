/* =========================================================
   SmartHome 3D — People / Occupancy Figures

   Renders a simple 3D person (capsule body + sphere head)
   for every occupant in a block. The count is driven by the
   sensor feed, which is now user-controllable from the panel.
   Figures are laid out in a tidy grid inside each zone rect.
   ========================================================= */

import * as THREE from "three";
import { ZONES } from "./layout.js";

const SKIN = 0xf1c27d;
const BODY_COLORS = [0x4f83cc, 0xe07a5f, 0x81b29a, 0xf2cc8f, 0x9d7fce, 0xe29578];
const SPACING = 0.95; // meters between figures
const MARGIN = 0.8; // keep figures away from walls
const MAX_PEOPLE = 12;

export class PeopleManager {
    constructor() {
        this.group = new THREE.Group();
        this.group.name = "People";
        this.zones = {};

        ZONES.forEach((z) => {
            const g = new THREE.Group();
            g.name = `People:${z.id}`;
            this.group.add(g);
            this.zones[z.id] = { rect: z.rect, group: g, count: -1 };
        });
    }

    /* ---------- Figure factory ---------- */
    _makePerson(color) {
        const person = new THREE.Group();
        const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.75 });
        const skinMat = new THREE.MeshStandardMaterial({ color: SKIN, roughness: 0.6 });

        const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.55, 4, 12), bodyMat);
        body.position.y = 0.62;
        body.castShadow = true;

        const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 16), skinMat);
        head.position.y = 1.15;
        head.castShadow = true;

        person.add(body, head);
        return person;
    }

    /* ---------- Grid layout inside a zone rect ---------- */
    _layout(rect, count) {
        if (count === 0) return [];
        const cols = Math.max(1, Math.min(count, Math.floor((rect.w - MARGIN) / SPACING)));
        const rows = Math.ceil(count / cols);
        const out = [];
        for (let i = 0; i < count; i++) {
            const r = Math.floor(i / cols);
            const c = i % cols;
            const rowCount = Math.min(cols, count - r * cols);
            const x = rect.x + (c - (rowCount - 1) / 2) * SPACING;
            const z = rect.z + (r - (rows - 1) / 2) * SPACING;
            out.push({ x, z });
        }
        return out;
    }

    /* ---------- Set the number of figures in a zone ---------- */
    setCount(zoneId, count) {
        const z = this.zones[zoneId];
        if (!z) return;
        count = Math.max(0, Math.min(MAX_PEOPLE, Math.round(count)));
        if (count === z.count) return;

        // Clear existing figures.
        while (z.group.children.length) {
            const c = z.group.children.pop();
            c.traverse((o) => {
                if (o.geometry) o.geometry.dispose();
                if (o.material) o.material.dispose();
            });
        }

        // Rebuild.
        this._layout(z.rect, count).forEach((p, i) => {
            const person = this._makePerson(BODY_COLORS[i % BODY_COLORS.length]);
            person.position.set(p.x, 0, p.z);
            person.rotation.y = Math.random() * Math.PI * 2;
            z.group.add(person);
        });

        z.count = count;
    }

    /* ---------- Sync all zones from a sensor snapshot ---------- */
    update(readings) {
        readings.forEach((r) => this.setCount(r.zoneId, r.people));
    }
}
