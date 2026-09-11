/* =========================================================
   SmartHome 3D — Control Panel UI (Phase 4)

   Data-driven side panel with one card per zone. Each card
   shows live sensor readings (temperature, humidity, people)
   for that block, a Lights control, and — only where an AC
   unit exists (Living) — an Air-Conditioning control.
   ========================================================= */

import { ZONES } from "./layout.js";

/* Inline SVG icons (inherit currentColor). */
const ICONS = {
    ai: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/></svg>`,
    chat: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
    report: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
            <line x1="10" y1="9" x2="8" y2="9"/></svg>`,
    log: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/></svg>`,
    ac: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/>
            <line x1="5" y1="5" x2="19" y2="19"/><line x1="19" y1="5" x2="5" y2="19"/></svg>`,
    bulb: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 18h6"/><path d="M10 22h4"/>
            <path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1v.2h6v-.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z"/></svg>`,
    home: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 10l9-7 9 7"/><path d="M5 9v11h14V9"/></svg>`,
    temp: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 14.76V5a2 2 0 0 0-4 0v9.76a4 4 0 1 0 4 0z"/></svg>`,
    drop: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2.5S6 9 6 14a6 6 0 0 0 12 0c0-5-6-11.5-6-11.5z"/></svg>`,
    people: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
};

function hex(color) {
    return `#${color.toString(16).padStart(6, "0")}`;
}

const ACTION_LABELS = {
    turn_on_ac:      { label: 'Turn ON AC',           color: '#38bdf8' },
    turn_off_ac:     { label: 'Turn OFF AC',          color: '#f87171' },
    set_ac_temp:     { label: 'Set AC Temperature',   color: '#a78bfa' },
    turn_on_lights:  { label: 'Turn ON Lights',       color: '#fbbf24' },
    turn_off_lights: { label: 'Turn OFF Lights',      color: '#6b7280' },
    no_action:       { label: 'No action needed',     color: '#34d399' },
};

function switchHtml(cls, checked) {
    return `<label class="switch">
        <input type="checkbox" class="${cls}" ${checked ? "checked" : ""} />
        <span class="slider-track"></span>
    </label>`;
}

function sensorGridHtml() {
    return `
        <div class="sensor-grid">
            <div class="sensor temp">
                <span class="s-icon">${ICONS.temp}</span>
                <span class="s-val" data-metric="temp">--</span><span class="s-unit">°C</span>
                <label class="s-label">Temp</label>
            </div>
            <div class="sensor hum">
                <span class="s-icon">${ICONS.drop}</span>
                <span class="s-val" data-metric="hum">--</span><span class="s-unit">%</span>
                <label class="s-label">Humidity</label>
            </div>
            <div class="sensor ppl">
                <span class="s-icon">${ICONS.people}</span>
                <div class="ppl-stepper">
                    <button type="button" class="ppl-btn ppl-dec" aria-label="Fewer people">−</button>
                    <span class="s-val" data-metric="people">--</span>
                    <button type="button" class="ppl-btn ppl-inc" aria-label="More people">+</button>
                </div>
                <label class="s-label">People</label>
            </div>
        </div>`;
}

function acBlockHtml(ac) {
    return `
        <div class="control-block">
            <div class="control-head">
                <span class="ctrl-icon ac-icon">${ICONS.ac}</span>
                <span class="ctrl-name">Air Conditioning</span>
                ${switchHtml("ac-power", ac.state.on)}
            </div>
            <div class="temp-row">
                <span class="temp-label">Target</span>
                <span class="temp-value">${ac.state.target}°C</span>
            </div>
            <input type="range" class="ac-target" min="16" max="30" step="1"
                   value="${ac.state.target}" />
            <div class="pill ac-status ${ac.state.fault ? "fault" : (ac.state.on ? "on" : "off")}">
                ${ac.state.fault ? "Fault" : (ac.state.on ? "Cooling" : "Off")}
            </div>
            <button type="button" class="ac-fault-btn ${ac.state.fault ? "active" : ""}">
                ${ac.state.fault ? "Clear Simulated Fault" : "Simulate AC Issue"}
            </button>
        </div>`;
}

function lightRowHtml(unit) {
    return `
        <div class="light-row" data-light="${unit.id}">
            <span class="ctrl-icon bulb-icon ${unit.state.on ? "lit" : ""}">${ICONS.bulb}</span>
            <span class="light-name">${unit.name}</span>
            <span class="pill light-status ${unit.state.on ? "on" : "off"}">${unit.state.on ? "On" : "Off"}</span>
            ${switchHtml("light-power", unit.state.on)}
        </div>`;
}

/* A dedicated card with an individual toggle for every ceiling light. */
function buildLightingSection(panel, lightManager) {
    const units = lightManager.getUnits();
    if (!units.length) return;

    const card = document.createElement("section");
    card.className = "zone-card lighting-card";
    card.innerHTML = `
        <div class="zone-card-head">
            <span class="ctrl-icon bulb-icon lit">${ICONS.bulb}</span>
            <span class="zone-name">Lighting</span>
        </div>
        ${units.map(lightRowHtml).join("")}
    `;

    units.forEach((unit) => {
        const row = card.querySelector(`.light-row[data-light="${unit.id}"]`);
        const power = row.querySelector(".light-power");
        const status = row.querySelector(".light-status");
        const bulb = row.querySelector(".bulb-icon");
        power.addEventListener("change", () => {
            lightManager.setPower(unit.id, power.checked);
            status.textContent = power.checked ? "On" : "Off";
            status.classList.toggle("on", power.checked);
            status.classList.toggle("off", !power.checked);
            bulb.classList.toggle("lit", power.checked);
        });
    });

    panel.appendChild(card);
}

/* A card for the 1-minute background data logger. */
function buildLoggerSection(panel, collector) {
    if (!collector) return;

    const card = document.createElement('section');
    card.className = 'zone-card logger-card';
    card.innerHTML = `
        <div class="zone-card-head">
            <span class="ctrl-icon log-icon">${ICONS.log}</span>
            <span class="zone-name">Data Logger</span>
            <span class="ac-badge" style="margin-left:auto">JSONL</span>
        </div>
        <div class="logger-status">
            <span class="logger-mode-pill idle">Idle</span>
            <span class="logger-count"></span>
        </div>
        <div class="logger-last-ts"></div>
        <div class="logger-actions">
            <button type="button" class="logger-btn start-btn">Start Logging</button>
        </div>
    `;

    const modePill = card.querySelector('.logger-mode-pill');
    const countEl  = card.querySelector('.logger-count');
    const lastTsEl = card.querySelector('.logger-last-ts');
    const startBtn = card.querySelector('.start-btn');

    collector.onStatus(({ mode, count, lastTs }) => {
        const running = mode !== 'idle';
        modePill.textContent = running ? 'Active' : 'Idle';
        modePill.className   = `logger-mode-pill ${mode}`;
        countEl.textContent  = count ? `${count} record${count !== 1 ? 's' : ''}` : '';
        lastTsEl.textContent = lastTs ? `Last: ${new Date(lastTs).toLocaleTimeString()}` : '';
        startBtn.textContent = running ? 'Stop Logging' : 'Start Logging';
        startBtn.classList.toggle('running', running);
    });

    startBtn.addEventListener('click', () => {
        if (collector.isRunning) {
            collector.stop();
        } else {
            collector.start();
        }
    });

    panel.appendChild(card);
}

/* A card that polls /api/recommendations and displays the latest AI actions. */
function buildAdvisorSection(panel) {
    const card = document.createElement('section');
    card.className = 'zone-card advisor-card';
    card.innerHTML = `
        <div class="zone-card-head">
            <span class="ctrl-icon ai-icon">${ICONS.ai}</span>
            <span class="zone-name">AI Advisor</span>
            <span class="ac-badge advisor-badge" data-model>--</span>
        </div>
        <div class="advisor-ts">Waiting for first analysis…</div>
        <div class="advisor-actions"></div>
    `;

    const tsEl      = card.querySelector('.advisor-ts');
    const actionsEl = card.querySelector('.advisor-actions');
    const modelBadge = card.querySelector('[data-model]');

    function render(data) {
        if (!data || !data.actions || !data.actions.length) return;
        if (data.model && modelBadge) modelBadge.textContent = data.model;
        const ts = data.ts ? new Date(data.ts).toLocaleTimeString() : '?';
        tsEl.textContent = `Last analysis: ${ts}`;
        actionsEl.innerHTML = data.actions.map((a) => {
            const meta = ACTION_LABELS[a.action] || { label: a.action, color: '#9aa7b4' };
            const zone = (a.zone || '').charAt(0).toUpperCase() + (a.zone || '').slice(1);
            const val  = (a.action === 'set_ac_temp' && a.value != null) ? ` \u2192 ${a.value}\u00b0C` : '';
            return `
                <div class="advisor-row">
                    <span class="advisor-dot" style="background:${meta.color}"></span>
                    <div class="advisor-body">
                        <span class="advisor-zone">${zone}</span>
                        <span class="advisor-label">${meta.label}${val}</span>
                        ${a.reason ? `<span class="advisor-reason">${a.reason}</span>` : ''}
                    </div>
                </div>`;
        }).join('');
    }

    let lastAppliedTs = null;

    async function poll() {
        try {
            const res  = await fetch('/api/recommendations');
            if (res.ok) {
                const data = await res.json();
                if (data && data.ts) {
                    render(data);
                    // Apply actions when a newer analysis arrives.
                    if (data.ts !== lastAppliedTs && typeof window.smartHome !== 'undefined') {
                        lastAppliedTs = data.ts;
                        (data.actions || []).forEach(a => window.smartHome.applyRecommendation(a));
                    }
                }
            }
        } catch { /* server not ready yet */ }
    }

    poll();
    setInterval(poll, 5000);
    panel.appendChild(card);
}

function showReportModal(text, ts) {
    const existing = document.getElementById('report-modal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'report-modal';
    modal.className = 'report-overlay';
    const timeStr = ts ? new Date(ts).toLocaleString() : 'N/A';
    modal.innerHTML = `
        <div class="report-card">
            <div class="report-card-head">
                <span class="report-title">${ICONS.report} Status Report</span>
                <span class="report-time">${timeStr}</span>
                <button class="report-close" aria-label="Close">&times;</button>
            </div>
            <pre class="report-body">${text || 'No report available yet.\n\nStart logging and wait for the AI agent to run its first analysis.'}</pre>
        </div>`;

    modal.querySelector('.report-close').addEventListener('click', () => modal.remove());
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
    document.body.appendChild(modal);
}

async function fetchAndShowReport() {
    try {
        const res  = await fetch('/api/report');
        const data = res.ok ? await res.json() : {};
        showReportModal(data.text, data.ts);
    } catch {
        showReportModal(null, null);
    }
}

/* Small warning popup, e.g. for a simulated AC fault. */
export function showAlertModal(title, message) {
    const existing = document.getElementById('alert-modal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'alert-modal';
    modal.className = 'report-overlay alert-overlay';
    modal.innerHTML = `
        <div class="report-card alert-card">
            <div class="report-card-head">
                <span class="report-title alert-title">⚠ ${title}</span>
                <button class="report-close" aria-label="Close">&times;</button>
            </div>
            <div class="alert-body">${message}</div>
        </div>`;

    modal.querySelector('.report-close').addEventListener('click', () => modal.remove());
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
    document.body.appendChild(modal);
}

/* Chat card — send orders, Gemini responds and executes tools. */
function buildChatSection(panel) {
    const card = document.createElement('section');
    card.className = 'zone-card chat-card';
    card.innerHTML = `
        <div class="zone-card-head">
            <span class="ctrl-icon chat-icon">${ICONS.chat}</span>
            <span class="zone-name">Smart Assistant</span>
            <span class="ac-badge" style="margin-left:auto;color:#34d399;border-color:#059669;background:rgba(52,211,153,0.1)">Gemini</span>
        </div>
        <div class="chat-messages"></div>
        <div class="chat-input-row">
            <input type="text" class="chat-input" placeholder="Type a command…" />
            <button type="button" class="chat-send">Send</button>
        </div>
    `;

    const msgsEl = card.querySelector('.chat-messages');
    const inputEl = card.querySelector('.chat-input');
    const sendBtn = card.querySelector('.chat-send');
    let lastCount = 0;

    function addBubble(role, text) {
        const d = document.createElement('div');
        d.className = `chat-msg chat-msg--${role}`;
        d.textContent = text;
        msgsEl.appendChild(d);
        msgsEl.scrollTop = msgsEl.scrollHeight;
    }

    async function poll() {
        try {
            const res  = await fetch('/api/chat');
            if (!res.ok) return;
            const data = await res.json();
            const msgs = data.messages || [];
            if (msgs.length > lastCount) {
                msgsEl.querySelector('.chat-msg--thinking')?.remove();
                msgs.slice(lastCount).forEach(m => addBubble(m.role, m.content));
                lastCount = msgs.length;
            }
        } catch { /* server not ready */ }
    }

    async function send() {
        const text = inputEl.value.trim();
        if (!text) return;
        inputEl.value = '';
        sendBtn.disabled = true;
        try {
            await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content: text }),
            });
            addBubble('thinking', '...');
            lastCount++;  // reserve slot for user msg (server echoes it back)
        } catch { /* ignore */ }
        sendBtn.disabled = false;
        inputEl.focus();
    }

    sendBtn.addEventListener('click', send);
    inputEl.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
    setInterval(poll, 2000);
    poll();
    panel.appendChild(card);
}

export function buildControlPanel(acManager, lightManager, sensorManager, collector) {
    const panel = document.getElementById("panel");
    if (!panel) return;

    panel.innerHTML = "";

    // Header
    const header = document.createElement("div");
    header.className = "panel-header";
    header.innerHTML = `
        <div class="panel-title">${ICONS.home}<h2>Zone Controls</h2>
            <button class="report-btn" title="Generate status report">${ICONS.report}</button>
        </div>
        <p>Live sensors &middot; climate &middot; lighting</p>`;
    panel.appendChild(header);

    header.querySelector('.report-btn').addEventListener('click', fetchAndShowReport);

    ZONES.forEach((zone) => {
        const ac = acManager.getUnit(zone.id); // undefined for non-AC zones
        const light = lightManager.getUnit(zone.id);
        if (!light) return;

        const card = document.createElement("section");
        card.className = "zone-card";
        card.dataset.zone = zone.id;

        card.innerHTML = `
            <div class="zone-card-head">
                <span class="zone-swatch" style="background:${hex(zone.color)}"></span>
                <span class="zone-name">${zone.name}</span>
                ${ac ? '<span class="ac-badge">AC</span>' : ""}
            </div>
            ${sensorGridHtml()}
            ${ac ? acBlockHtml(ac) : ""}
        `;

        /* --- AC controls (only present in the Living card) --- */
        if (ac) {
            const acPower = card.querySelector(".ac-power");
            const acStatus = card.querySelector(".ac-status");
            const faultBtn = card.querySelector(".ac-fault-btn");

            function refreshAcStatus() {
                const state = acManager.getUnit(zone.id).state;
                acPower.checked = state.on;
                acStatus.textContent = state.fault ? "Fault" : (state.on ? "Cooling" : "Off");
                acStatus.classList.toggle("fault", state.fault);
                acStatus.classList.toggle("on", !state.fault && state.on);
                acStatus.classList.toggle("off", !state.fault && !state.on);
                faultBtn.textContent = state.fault ? "Clear Simulated Fault" : "Simulate AC Issue";
                faultBtn.classList.toggle("active", state.fault);
            }

            acPower.addEventListener("change", () => {
                if (acPower.checked && acManager.hasFault(zone.id)) {
                    acPower.checked = false;
                    showAlertModal(
                        "AC Problem Detected",
                        `The Air Conditioning unit in <strong>${zone.name}</strong> cannot be started because it is reporting a fault. Please resolve the issue before turning it on.`
                    );
                    return;
                }
                acManager.setPower(zone.id, acPower.checked);
                refreshAcStatus();
            });

            faultBtn.addEventListener("click", () => {
                acManager.setFault(zone.id, !acManager.hasFault(zone.id));
                refreshAcStatus();
            });

            const acTarget = card.querySelector(".ac-target");
            const tempValue = card.querySelector(".temp-value");
            acTarget.addEventListener("input", () => {
                const val = Number(acTarget.value);
                acManager.setTarget(zone.id, val);
                tempValue.textContent = `${val}°C`;
            });
        }

        /* --- People occupancy stepper --- */
        if (sensorManager) {
            const pplVal = card.querySelector('[data-metric="people"]');
            const pplDec = card.querySelector(".ppl-dec");
            const pplInc = card.querySelector(".ppl-inc");
            pplDec.addEventListener("click", () => {
                const n = Math.max(0, (Number(pplVal.textContent) || 0) - 1);
                sensorManager.setPeople(zone.id, n);
            });
            pplInc.addEventListener("click", () => {
                const n = (Number(pplVal.textContent) || 0) + 1;
                sensorManager.setPeople(zone.id, n);
            });
        }

        panel.appendChild(card);
    });

    /* --- Lighting: one toggle per ceiling light --- */
    buildLightingSection(panel, lightManager);

    /* --- Background data logger --- */
    buildLoggerSection(panel, collector);

    /* --- AI Advisor (polls /api/recommendations every 5 s) --- */
    buildAdvisorSection(panel);

    /* --- Smart Assistant chatbot --- */
    buildChatSection(panel);

    /* --- Live sensor updates --- */
    if (sensorManager) {
        sensorManager.subscribe((readings) => {
            readings.forEach((r) => {
                const card = panel.querySelector(`.zone-card[data-zone="${r.zoneId}"]`);
                if (!card) return;
                const t = card.querySelector('[data-metric="temp"]');
                const h = card.querySelector('[data-metric="hum"]');
                const p = card.querySelector('[data-metric="people"]');
                if (t) t.textContent = r.temperature.toFixed(1);
                if (h) h.textContent = Math.round(r.humidity);
                if (p) p.textContent = r.people;
            });
        });
    }
}
