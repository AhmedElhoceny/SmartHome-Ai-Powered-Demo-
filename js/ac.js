/* =========================================================
   SmartHome 3D — Air Conditioning (Phase 3)

   Builds a wall-mounted split AC unit per zone, manages each
   unit's state (on/off + target temperature) and renders the
   visual feedback: status LED, cooling glow light and animated
   "cold air" particles falling from the vent.
   ========================================================= */

import * as THREE from "three";
import { AC_UNITS, ZONES, COLORS } from "./layout.js";

const DEFAULT_TARGET = 22; // °C
const PARTICLE_COUNT = 6;

function zoneName(id) {
    const z = ZONES.find((z) => z.id === id);
    return z ? z.name : id;
}

export class ACManager {
    constructor() {
        this.group = new THREE.Group();
        this.group.name = "AirConditioning";
        this.units = [];
        this._build();
    }

    /* ---------- Build all units ---------- */
    _build() {
        AC_UNITS.forEach((cfg) => {
            const unit = this._buildUnit();
            unit.root.position.set(cfg.pos.x, cfg.pos.y, cfg.pos.z);
            unit.root.rotation.y = cfg.facing;
            this.group.add(unit.root);

            const record = {
                zoneId: cfg.zoneId,
                name: zoneName(cfg.zoneId),
                root: unit.root,
                led: unit.led,
                ledMat: unit.led.material,
                bodyMat: unit.bodyMat,
                light: unit.light,
                particles: unit.particles,
                state: { on: true, target: DEFAULT_TARGET, fault: false },
            };
            this.units.push(record);
            this._applyVisual(record);
        });
    }

    /* ---------- One split-unit mesh (vent faces +Z) ---------- */
    _buildUnit() {
        const root = new THREE.Group();

        // Body
        const bodyMat = new THREE.MeshStandardMaterial({
            color: COLORS.acBody,
            roughness: 0.5,
            metalness: 0.1,
        });
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.3, 0.22), bodyMat);
        body.castShadow = true;
        root.add(body);

        // Front vent slot
        const vent = new THREE.Mesh(
            new THREE.BoxGeometry(0.86, 0.08, 0.03),
            new THREE.MeshStandardMaterial({ color: COLORS.acVent, roughness: 0.6 })
        );
        vent.position.set(0, -0.08, 0.11);
        root.add(vent);

        // Status LED
        const ledMat = new THREE.MeshStandardMaterial({
            color: COLORS.ledOn,
            emissive: COLORS.ledOn,
            emissiveIntensity: 1.2,
        });
        const led = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 16), ledMat);
        led.position.set(0.4, 0.06, 0.12);
        root.add(led);

        // Cooling glow light (no shadows, cheap)
        const light = new THREE.PointLight(COLORS.ledOn, 0, 6, 2);
        light.position.set(0, -0.4, 0.3);
        root.add(light);

        // Airflow particles — horizontal discs that fall from the vent
        const particles = [];
        const pGroup = new THREE.Group();
        pGroup.position.set(0, -0.2, 0.12);
        for (let i = 0; i < PARTICLE_COUNT; i++) {
            const p = new THREE.Mesh(
                new THREE.PlaneGeometry(0.34, 0.34),
                new THREE.MeshBasicMaterial({
                    color: COLORS.airflow,
                    transparent: true,
                    opacity: 0,
                    depthWrite: false,
                    side: THREE.DoubleSide,
                })
            );
            p.rotation.x = -Math.PI / 2;
            p.userData.phase = i / PARTICLE_COUNT;
            pGroup.add(p);
            particles.push(p);
        }
        root.add(pGroup);

        return { root, led, ledMat, bodyMat, light, particles };
    }

    /* ---------- State API ---------- */
    getUnit(zoneId) {
        return this.units.find((u) => u.zoneId === zoneId);
    }

    setPower(zoneId, on) {
        const u = this.getUnit(zoneId);
        if (!u) return false;
        if (on && u.state.fault) return false; // refuse to start while faulted
        u.state.on = !!on;
        this._applyVisual(u);
        return true;
    }

    setTarget(zoneId, temp) {
        const u = this.getUnit(zoneId);
        if (!u) return;
        u.state.target = temp;
    }

    /* ---------- Fault simulation ---------- */
    setFault(zoneId, fault) {
        const u = this.getUnit(zoneId);
        if (!u) return;
        u.state.fault = !!fault;
        if (u.state.fault && u.state.on) {
            u.state.on = false;
            this._applyVisual(u);
        }
    }

    hasFault(zoneId) {
        const u = this.getUnit(zoneId);
        return !!(u && u.state.fault);
    }

    /* ---------- Apply on/off visuals ---------- */
    _applyVisual(u) {
        const on = u.state.on;
        u.ledMat.color.setHex(on ? COLORS.ledOn : COLORS.ledOff);
        u.ledMat.emissive.setHex(on ? COLORS.ledOn : COLORS.ledOff);
        u.ledMat.emissiveIntensity = on ? 1.2 : 0.15;
        u.light.intensity = on ? 0.6 : 0;
        if (!on) {
            u.particles.forEach((p) => (p.material.opacity = 0));
        }
    }

    /* ---------- Per-frame animation ---------- */
    update(delta) {
        for (const u of this.units) {
            if (!u.state.on) continue;
            for (const p of u.particles) {
                p.userData.phase += delta * 0.55;
                if (p.userData.phase > 1) p.userData.phase -= 1;
                const t = p.userData.phase;
                p.position.y = -0.1 - t * 1.3; // fall down
                p.position.z = 0.05 + t * 0.55; // drift into the room
                const s = 0.6 + t * 1.1;
                p.scale.set(s, s, s);
                p.material.opacity = (1 - t) * 0.35;
            }
            // Gentle LED pulse while running.
            const pulse = 1.0 + Math.sin(performance.now() * 0.004) * 0.25;
            u.ledMat.emissiveIntensity = pulse;
        }
    }
}
