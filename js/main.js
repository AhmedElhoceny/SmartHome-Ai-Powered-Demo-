/* =========================================================
   SmartHome 3D — Application Entry Point (Phase 1)

   Responsibilities in this phase:
     - Create the Three.js scene, camera and renderer
     - Handle window resizing
     - Add orbit controls for reactive navigation
     - Add base lighting + a reference grid so the scene
       is visible and ready for the floor plan (Phase 2)
   ========================================================= */

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CONFIG } from "./config.js";
import { buildRoom } from "./room.js";
import { buildFurniture } from "./furniture.js";
import { ACManager } from "./ac.js";
import { LightManager } from "./lights.js";
import { SensorManager } from "./sensors.js";
import { ZoneManager } from "./zones.js";
import { PeopleManager } from "./people.js";
import { buildControlPanel, showAlertModal, fetchAndShowDataReport } from "./ui.js";
import { DataCollector } from "./collector.js";

class SmartHomeApp {
    constructor(canvas) {
        this.canvas = canvas;
        this.clock = new THREE.Clock();

        this._initRenderer();
        this._initScene();
        this._initCamera();
        this._initControls();
        this._initLights();
        this._buildFloorPlan();
        this._bindEvents();

        this._setStatus("Ready", true);
        this._animate();
    }

    /* ---------- Renderer ---------- */
    _initRenderer() {
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
        });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setSize(this._width(), this._height(), false);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    /* ---------- Scene ---------- */
    _initScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(CONFIG.scene.background);
        this.scene.fog = new THREE.Fog(
            CONFIG.scene.fog.color,
            CONFIG.scene.fog.near,
            CONFIG.scene.fog.far
        );
    }

    /* ---------- Camera ---------- */
    _initCamera() {
        const c = CONFIG.camera;
        this.camera = new THREE.PerspectiveCamera(
            c.fov,
            this._aspect(),
            c.near,
            c.far
        );
        this.camera.position.set(c.position.x, c.position.y, c.position.z);
        this.camera.lookAt(c.target.x, c.target.y, c.target.z);
    }

    /* ---------- Orbit controls ---------- */
    _initControls() {
        const cfg = CONFIG.controls;
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = cfg.enableDamping;
        this.controls.dampingFactor = cfg.dampingFactor;
        this.controls.minDistance = cfg.minDistance;
        this.controls.maxDistance = cfg.maxDistance;
        this.controls.maxPolarAngle = cfg.maxPolarAngle;
        this.controls.target.set(
            CONFIG.camera.target.x,
            CONFIG.camera.target.y,
            CONFIG.camera.target.z
        );
        this.controls.update();
    }

    /* ---------- Lights ---------- */
    _initLights() {
        const l = CONFIG.lights;

        const ambient = new THREE.AmbientLight(l.ambientColor, l.ambientIntensity);
        this.scene.add(ambient);

        const dir = new THREE.DirectionalLight(l.dirColor, l.dirIntensity);
        dir.position.set(l.dirPosition.x, l.dirPosition.y, l.dirPosition.z);
        dir.castShadow = true;
        dir.shadow.mapSize.set(2048, 2048);
        dir.shadow.camera.near = 1;
        dir.shadow.camera.far = 80;
        dir.shadow.camera.left = -25;
        dir.shadow.camera.right = 25;
        dir.shadow.camera.top = 25;
        dir.shadow.camera.bottom = -25;
        this.scene.add(dir);
    }

    /* ---------- Floor plan (room shell + furniture) ---------- */
    _buildFloorPlan() {
        // Faint ground grid extending beyond the room for context.
        const g = CONFIG.grid;
        this.grid = new THREE.GridHelper(g.size, g.divisions, g.color1, g.color2);
        this.grid.position.y = -0.02;
        this.scene.add(this.grid);

        this.room = buildRoom();
        this.scene.add(this.room);

        this.furniture = buildFurniture();
        this.scene.add(this.furniture);

        // Interactive partition overlays + temperature heatmap.
        this.zones = new ZoneManager();
        this.scene.add(this.zones.group);

        // Air conditioning units + control panel.
        this.ac = new ACManager();
        this.scene.add(this.ac.group);

        // Per-zone ceiling lighting.
        this.lights = new LightManager();
        this.scene.add(this.lights.group);

        // Sensor simulation (temperature, humidity, people) for every block.
        this.sensors = new SensorManager(this.ac);

        // Background 1-minute data collector.
        this.collector = new DataCollector(this.sensors, this.ac, this.lights);

        // 3D occupant figures per block.
        this.people = new PeopleManager();
        this.scene.add(this.people.group);

        buildControlPanel(this.ac, this.lights, this.sensors, this.collector);

        const topbarDataBtn = document.getElementById("data-report-btn");
        if (topbarDataBtn) {
            topbarDataBtn.addEventListener("click", () => fetchAndShowDataReport());
        }

        // Feed sensor readings into the heatmap + tooltip.
        this._readings = {};
        this.sensors.subscribe((readings) => {
            readings.forEach((r) => (this._readings[r.zoneId] = r));
            this.zones.updateReadings(readings);
            this.people.update(readings);
            this._refreshTooltip();
        });
        this.sensors.start();

        this._initInteraction();
        this._startActionPolling();
    }

    /* ---------- AI action polling ---------- */
    _startActionPolling() {
        // Keep the queue-based approach as a secondary mechanism.
        setInterval(async () => {
            try {
                const res     = await fetch("/api/actions");
                if (!res.ok) return;
                const actions = await res.json();
                actions.forEach((a) => this._applyAction(a));
            } catch { /* server may not be ready */ }
        }, 3000);
    }

    /* Map a recommendation-format action { zone, action, value } to the scene. */
    applyRecommendation(a) {
        const zone = (a.zone || "").toLowerCase();
        switch (a.action) {
            case "turn_on_ac":
                this._applyAction({ type: "ac_power", zone, on: true }); break;
            case "turn_off_ac":
                this._applyAction({ type: "ac_power", zone, on: false }); break;
            case "set_ac_temp":
                if (a.value != null)
                    this._applyAction({ type: "ac_temperature", zone, target: a.value }); break;
            case "turn_on_lights":
                this._applyAction({ type: "light_power", fixture: zone, on: true }); break;
            case "turn_off_lights":
                this._applyAction({ type: "light_power", fixture: zone, on: false }); break;
        }
    }

    _applyAction(a) {
        const zone    = (a.zone    || "").toLowerCase();
        const fixture = (a.fixture || "").toLowerCase();
        if (a.type === "ac_power") {
            if (a.on && this.ac.hasFault(zone)) {
                showAlertModal(
                    "AC Problem Detected",
                    `The AI tried to turn on the Air Conditioning in <strong>${zone}</strong>, but it is reporting a fault and cannot be started. Please resolve the issue before turning it on.`
                );
                return;
            }
            this.ac.setPower(zone, a.on);
            const card = document.querySelector(`.zone-card[data-zone="${zone}"]`);
            if (card) {
                const cb  = card.querySelector(".ac-power");
                const st  = card.querySelector(".ac-status");
                if (cb) cb.checked = a.on;
                if (st) {
                    st.textContent = a.on ? "Cooling" : "Off";
                    st.classList.toggle("on", a.on);
                    st.classList.toggle("off", !a.on);
                }
            }
        } else if (a.type === "ac_temperature") {
            this.ac.setTarget(zone, a.target);
            const card = document.querySelector(`.zone-card[data-zone="${zone}"]`);
            if (card) {
                const sl = card.querySelector(".ac-target");
                const tv = card.querySelector(".temp-value");
                if (sl) sl.value = a.target;
                if (tv) tv.textContent = `${a.target}°C`;
            }
        } else if (a.type === "light_power") {
            this.lights.setPower(fixture, a.on);
            const row = document.querySelector(`.light-row[data-light="${fixture}"]`);
            if (row) {
                const cb   = row.querySelector(".light-power");
                const st   = row.querySelector(".light-status");
                const bulb = row.querySelector(".bulb-icon");
                if (cb)   cb.checked = a.on;
                if (st)   { st.textContent = a.on ? "On" : "Off"; st.classList.toggle("on", a.on); st.classList.toggle("off", !a.on); }
                if (bulb) bulb.classList.toggle("lit", a.on);
            }
        }
    }

    /* ---------- Zone interaction (raycasting) ---------- */
    _initInteraction() {
        this.raycaster = new THREE.Raycaster();
        this.pointer = new THREE.Vector2();
        this.hoveredZoneId = null;
        this.selectedZoneId = null;
        this._lastPointer = { x: 0, y: 0 };

        const canvas = this.renderer.domElement;
        canvas.addEventListener("pointermove", (e) => this._onPointerMove(e));
        canvas.addEventListener("pointerleave", () => this._clearHover());
        canvas.addEventListener("click", (e) => this._onClick(e));

        const toggle = document.getElementById("heatmap-toggle");
        if (toggle) {
            toggle.addEventListener("change", () =>
                this.zones.setHeatmap(toggle.checked)
            );
        }
    }

    _pickZone(e) {
        const rect = this.canvas.getBoundingClientRect();
        this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        this.raycaster.setFromCamera(this.pointer, this.camera);
        const hits = this.raycaster.intersectObjects(this.zones.getMeshes(), false);
        return hits.length ? hits[0].object.userData.zoneId : null;
    }

    _onPointerMove(e) {
        this._lastPointer = { x: e.clientX, y: e.clientY };
        const id = this._pickZone(e);
        if (id !== this.hoveredZoneId) {
            this.hoveredZoneId = id;
            this.zones.setHover(id);
            this.canvas.style.cursor = id ? "pointer" : "default";
        }
        this._refreshTooltip();
    }

    _clearHover() {
        this.hoveredZoneId = null;
        this.zones.setHover(null);
        this.canvas.style.cursor = "default";
        this._refreshTooltip();
    }

    _onClick(e) {
        const id = this._pickZone(e);
        this.selectedZoneId = id;
        this.zones.setSelected(id);
        // Highlight the matching control card.
        document.querySelectorAll(".zone-card").forEach((c) => {
            const on = c.dataset.zone === id;
            c.classList.toggle("selected", on);
            if (on) c.scrollIntoView({ behavior: "smooth", block: "nearest" });
        });
    }

    _refreshTooltip() {
        const tip = document.getElementById("zone-tooltip");
        if (!tip) return;
        const id = this.hoveredZoneId;
        const r = id ? this._readings[id] : null;
        if (!id || !r) {
            tip.hidden = true;
            return;
        }
        tip.innerHTML = `
            <div class="tt-name">${r.name}</div>
            <div class="tt-row"><span>Temp</span><b>${r.temperature.toFixed(1)}°C</b></div>
            <div class="tt-row"><span>Humidity</span><b>${Math.round(r.humidity)}%</b></div>
            <div class="tt-row"><span>People</span><b>${r.people}</b></div>`;
        tip.style.left = `${this._lastPointer.x + 14}px`;
        tip.style.top = `${this._lastPointer.y + 14}px`;
        tip.hidden = false;
    }

    /* ---------- Events ---------- */
    _bindEvents() {
        this._onResize = this._onResize.bind(this);
        window.addEventListener("resize", this._onResize);
    }

    _onResize() {
        this.camera.aspect = this._aspect();
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this._width(), this._height(), false);
    }

    /* ---------- Render loop ---------- */
    _animate() {
        this.renderer.setAnimationLoop(() => {
            const delta = this.clock.getDelta();
            this.controls.update();
            if (this.ac) this.ac.update(delta);
            this.renderer.render(this.scene, this.camera);
        });
    }

    /* ---------- UI status helper ---------- */
    _setStatus(text, ready = false) {
        const pill = document.getElementById("status-pill");
        if (!pill) return;
        pill.textContent = text;
        pill.classList.toggle("ready", ready);
    }

    /* ---------- Size utilities ---------- */
    _width() {
        return this.canvas.clientWidth || this.canvas.parentElement.clientWidth;
    }
    _height() {
        return this.canvas.clientHeight || this.canvas.parentElement.clientHeight;
    }
    _aspect() {
        return this._width() / this._height();
    }
}

/* ---------- Bootstrap ---------- */
window.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("scene-canvas");
    try {
        // Expose for debugging in the browser console.
        window.smartHome = new SmartHomeApp(canvas);
    } catch (err) {
        console.error("Failed to initialize SmartHome 3D:", err);
        const pill = document.getElementById("status-pill");
        if (pill) {
            pill.textContent = "WebGL error";
            pill.style.color = "#f87171";
        }
    }
});
