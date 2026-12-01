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
            <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
    download: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
    refresh: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`,
    copy: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
    table: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/></svg>`,
    chart: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
    code: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
    people: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    air: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2"/></svg>`,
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
            <div class="sensor co2">
                <span class="s-icon">${ICONS.air}</span>
                <span class="s-val" data-metric="co2">--</span><span class="s-unit">ppm</span>
                <label class="s-label">CO₂</label>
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
    const codeTag = unit.code ? `<span class="light-code">${unit.code}</span>` : "";
    const level = unit.state.level ?? 100;
    const levelBadge = `<span class="pill light-level ${level <= 50 ? 'dimmed' : 'full'}" data-level-for="${unit.id}">${level}%</span>`;
    return `
        <div class="light-row" data-light="${unit.id}">
            <span class="ctrl-icon bulb-icon ${unit.state.on ? "lit" : ""}">${ICONS.bulb}</span>
            <span class="light-name">${codeTag}${unit.name}</span>
            ${levelBadge}
            <span class="pill light-status ${unit.state.on ? "on" : "off"}">${unit.state.on ? "On" : "Off"}</span>
            ${switchHtml("light-power", unit.state.on)}
        </div>`;
}

/* A dedicated card with individual toggles, health monitoring and dimming simulations. */
function buildLightingSection(panel, lightManager, collector) {
    const units = lightManager.getUnits();
    if (!units.length) return;

    const card = document.createElement("section");
    card.className = "zone-card lighting-card";
    card.innerHTML = `
        <div class="zone-card-head">
            <span class="ctrl-icon bulb-icon lit">${ICONS.bulb}</span>
            <span class="zone-name">Lighting & Health Monitoring</span>
            <span class="ac-badge" style="color:#fbbf24;border-color:rgba(251,191,36,0.3);background:rgba(251,191,36,0.1)">AI Monitored</span>
        </div>
        ${units.map(lightRowHtml).join("")}
        <div class="scenario-btn-group" style="margin-top:10px">
            <button type="button" class="scenario-btn" id="btn-dim-living" style="background:rgba(245,158,11,0.18);border-color:rgba(245,158,11,0.45);color:#fde68a">
                📉 هبوط شدة الإنارة (50%)
            </button>
            <button type="button" class="scenario-btn reset-plumbing-btn" id="btn-restore-lighting">
                ✨ استعادة الكفاءة (100%)
            </button>
        </div>
        <div class="lighting-alert-box" id="lighting-alert-box">
            AI Lighting Monitor: All fixtures operating at 100% nominal efficiency.
        </div>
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

    const dimBtn = card.querySelector("#btn-dim-living");
    const restoreBtn = card.querySelector("#btn-restore-lighting");
    const alertBox = card.querySelector("#lighting-alert-box");

    dimBtn.addEventListener("click", () => {
        // Target: LT-01 Living Sofa (طاولة الركنة)
        const targetId = "living";
        lightManager.setLevel(targetId, 50);

        const lvlBadge = card.querySelector(`[data-level-for="${targetId}"]`);
        if (lvlBadge) {
            lvlBadge.textContent = "50%";
            lvlBadge.className = "pill light-level dimmed";
        }

        const msg = "⚠️ تنبيه الـ AI: انخفضت شدة إضاءة طاولة الركنة (LT-01) في غرفة المعيشة من 100% إلى 50%. يرجى فحص وحدة الإضاءة وتجهيز لمبة بديلة.";
        if (alertBox) {
            alertBox.innerHTML = `<strong>⚠️ AI Lighting Alert:</strong> LT-01 (Living Sofa) power dropped to 50%! Maintenance inspection recommended.`;
        }

        // Post to AI Advisor
        fetch("/api/recommendations", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                ts: new Date().toISOString(),
                model: "AI Lighting Health Monitor",
                actions: [{
                    zone: "living",
                    action: "no_action",
                    value: 50,
                    reason: `⚠️ AI Alert: Fixture LT-01 (Living Sofa) power degraded from 100% to 50%. Bulb degradation or circuit voltage drop detected. Maintenance recommended.`,
                }]
            })
        }).catch(() => {});

        // Post chat message as AI response
        fetch("/api/chat/response", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content: msg }),
        }).catch(() => {});

        showAlertModal(
            "⚠️ تنبيه كفاءة الإنارة - تدخل نظام الـ AI",
            `اكتشف الذكاء الاصطناعي هبوطاً في كفاءة وحدة الإضاءة:<br><br>
            <strong>الفراغ:</strong> غرفة المعيشة (Living Room)<br>
            <strong>الوحدة:</strong> طاولة الركنة (LT-01 - Living Sofa)<br>
            <strong>الحالة:</strong> انخفضت شدة الإضاءة من <strong>100%</strong> إلى <strong>50%</strong>.<br>
            <strong>التوصية:</strong> فحص الدائرة الكهربائية أو استبدال اللمبة لضعف كفاءتها.`
        );

        if (collector) collector.triggerNow();
    });

    restoreBtn.addEventListener("click", () => {
        units.forEach((u) => {
            lightManager.setLevel(u.id, 100);
            const badge = card.querySelector(`[data-level-for="${u.id}"]`);
            if (badge) {
                badge.textContent = "100%";
                badge.className = "pill light-level full";
            }
        });
        if (alertBox) {
            alertBox.textContent = "AI Lighting Monitor: All fixtures restored to 100% nominal efficiency.";
        }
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
            <button type="button" class="logger-btn view-data-btn" title="Display all data from smarthome-data.jsonl as a report">
                ${ICONS.table} Data Report
            </button>
        </div>
    `;

    const modePill = card.querySelector('.logger-mode-pill');
    const countEl  = card.querySelector('.logger-count');
    const lastTsEl = card.querySelector('.logger-last-ts');
    const startBtn = card.querySelector('.start-btn');
    const reportBtn = card.querySelector('.view-data-btn');

    reportBtn.addEventListener('click', () => fetchAndShowDataReport());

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

/* =========================================================
   Historical Data Report (smarthome-data.jsonl)
   ========================================================= */

function copyToClipboard(text, btn, successLabel = 'Copied!') {
    const originalHtml = btn.innerHTML;
    const restore = () => {
        setTimeout(() => {
            btn.innerHTML = originalHtml;
            btn.style.color = '';
        }, 1800);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
            btn.innerHTML = `✓ ${successLabel}`;
            btn.style.color = '#34d399';
            restore();
        }).catch(() => {
            fallbackCopy(text, btn, originalHtml, successLabel);
        });
    } else {
        fallbackCopy(text, btn, originalHtml, successLabel);
    }
}

function fallbackCopy(text, btn, originalHtml, successLabel) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
        document.execCommand('copy');
        btn.innerHTML = `✓ ${successLabel}`;
        btn.style.color = '#34d399';
    } catch {
        btn.innerHTML = 'Error copying';
    }
    ta.remove();
    setTimeout(() => {
        btn.innerHTML = originalHtml;
        btn.style.color = '';
    }, 1800);
}

function downloadCsv(records) {
    if (!records || !records.length) return;
    const headers = [
        "Index", "Timestamp", "Total_People", "Heat_Watts", "Is_Surge", "CO2_ppm",
        "Living_AC_On", "Living_AC_Target",
        "Living_Temp", "Living_Humidity", "Living_People", "Living_Light",
        "Dining_Temp", "Dining_Humidity", "Dining_People", "Dining_Light",
        "Kitchen_Temp", "Kitchen_Humidity", "Kitchen_People", "Kitchen_Light",
        "Bathroom_Temp", "Bathroom_Humidity", "Bathroom_People", "Bathroom_Light",
        "Plumbing_Valve_Open", "Plumbing_Leak_Status"
    ];
    const rows = records.map((rec, i) => {
        const studio = rec.studio || {};
        const zMap = {};
        (rec.zones || []).forEach(z => { zMap[z.id] = z; });
        const living = zMap['living'] || {};
        const dining = zMap['dining'] || {};
        const kitchen = zMap['kitchen'] || {};
        const bathroom = zMap['bathroom'] || {};
        const ac = living.ac || {};
        const plumbing = rec.plumbing || {};
        const valve = plumbing.valve || {};
        const pz = plumbing.zones || [];
        const hasLeak = pz.some(p => p.leak || p.moisture > 25);
        const totalPeople = studio.totalPeople != null
            ? studio.totalPeople
            : ((living.people || 0) + (dining.people || 0) + (kitchen.people || 0) + (bathroom.people || 0));

        return [
            i + 1,
            `"${rec.ts || ''}"`,
            totalPeople,
            studio.heatWatts != null ? studio.heatWatts : totalPeople * 120,
            (studio.isSurge || totalPeople >= 5) ? 'YES' : 'NO',
            studio.co2 || '',
            ac.on ? 'ON' : 'OFF',
            ac.target != null ? ac.target : '',
            living.temp != null ? living.temp : '',
            living.humidity != null ? living.humidity : '',
            living.people != null ? living.people : 0,
            living.light ? 'ON' : 'OFF',
            dining.temp != null ? dining.temp : '',
            dining.humidity != null ? dining.humidity : '',
            dining.people != null ? dining.people : 0,
            dining.light ? 'ON' : 'OFF',
            kitchen.temp != null ? kitchen.temp : '',
            kitchen.humidity != null ? kitchen.humidity : '',
            kitchen.people != null ? kitchen.people : 0,
            kitchen.light ? 'ON' : 'OFF',
            bathroom.temp != null ? bathroom.temp : '',
            bathroom.humidity != null ? bathroom.humidity : '',
            bathroom.people != null ? bathroom.people : 0,
            bathroom.light ? 'ON' : 'OFF',
            valve.open != null ? (valve.open ? 'OPEN' : 'CLOSED') : '',
            hasLeak ? 'LEAK_DETECTED' : 'NORMAL'
        ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smarthome-data-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

function downloadJsonl(records, rawText) {
    if (!records || !records.length) return;
    const content = (rawText && rawText.trim()) ? rawText.trim() + '\n' : records.map(r => JSON.stringify(r)).join('\n') + '\n';
    const blob = new Blob([content], { type: 'application/x-jsonlines;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'smarthome-data.jsonl';
    a.click();
    URL.revokeObjectURL(url);
}

function analyzeLogRecords(records) {
    if (!records || !records.length) {
        return { count: 0, empty: true, zoneStats: {} };
    }
    const count = records.length;
    const firstTs = records[0].ts;
    const lastTs = records[records.length - 1].ts;

    let totalOccupantsSum = 0;
    let peakOccupants = 0;
    let peakHeatWatts = 0;
    let surgeCount = 0;
    let acOnCount = 0;
    let leakCount = 0;
    let co2Sum = 0;
    let co2Count = 0;

    const acTargets = {};
    const zoneStats = {
        living:   { id: 'living',   name: 'Living',   color: '#f97316', tempSum: 0, minTemp: 999, maxTemp: -999, humSum: 0, peakPeople: 0, lightsOn: 0, count: 0 },
        dining:   { id: 'dining',   name: 'Dining',   color: '#ef4444', tempSum: 0, minTemp: 999, maxTemp: -999, humSum: 0, peakPeople: 0, lightsOn: 0, count: 0 },
        kitchen:  { id: 'kitchen',  name: 'Kitchen',  color: '#3b82f6', tempSum: 0, minTemp: 999, maxTemp: -999, humSum: 0, peakPeople: 0, lightsOn: 0, count: 0 },
        bathroom: { id: 'bathroom', name: 'Bathroom', color: '#10b981', tempSum: 0, minTemp: 999, maxTemp: -999, humSum: 0, peakPeople: 0, lightsOn: 0, count: 0 },
    };

    const leakIncidents = [];

    records.forEach((rec, idx) => {
        const studio = rec.studio || {};
        const zones = rec.zones || [];
        const totalPeople = studio.totalPeople != null ? studio.totalPeople : zones.reduce((s, z) => s + (z.people || 0), 0);
        const heatWatts = studio.heatWatts != null ? studio.heatWatts : totalPeople * 120;
        const isSurge = studio.isSurge || totalPeople >= 5;

        totalOccupantsSum += totalPeople;
        if (totalPeople > peakOccupants) peakOccupants = totalPeople;
        if (heatWatts > peakHeatWatts) peakHeatWatts = heatWatts;
        if (isSurge) surgeCount++;

        const co2Val = studio.co2 || (zones[0] && zones[0].co2);
        if (co2Val) {
            co2Sum += co2Val;
            co2Count++;
        }

        const livingZone = zones.find(z => z.id === 'living');
        const ac = livingZone ? livingZone.ac : null;
        if (ac && ac.on) {
            acOnCount++;
            const tgt = ac.target || 22;
            acTargets[tgt] = (acTargets[tgt] || 0) + 1;
        }

        zones.forEach(z => {
            const st = zoneStats[z.id];
            if (st && z.temp != null) {
                st.count++;
                st.tempSum += z.temp;
                if (z.temp < st.minTemp) st.minTemp = z.temp;
                if (z.temp > st.maxTemp) st.maxTemp = z.temp;
                st.humSum += (z.humidity || 0);
                if ((z.people || 0) > st.peakPeople) st.peakPeople = z.people;
                if (z.light) st.lightsOn++;
            }
        });

        const plumbing = rec.plumbing;
        let recHasLeak = false;
        let leakZoneDesc = [];
        if (plumbing && plumbing.zones) {
            plumbing.zones.forEach(pz => {
                if (pz.leak || (pz.moisture != null && pz.moisture > 25)) {
                    recHasLeak = true;
                    leakZoneDesc.push(`${pz.name || pz.code} (${pz.moisture}%)`);
                }
            });
        }
        if (recHasLeak) {
            leakCount++;
            leakIncidents.push({
                index: idx + 1,
                ts: rec.ts,
                details: leakZoneDesc.join(', ') || 'High moisture anomaly detected',
                valveOpen: plumbing.valve ? plumbing.valve.open : false,
                valveName: plumbing.valve ? plumbing.valve.name : 'Main Automated Water Shutoff Valve (VLV-01)'
            });
        }
    });

    Object.values(zoneStats).forEach(st => {
        if (st.count > 0) {
            st.avgTemp = (st.tempSum / st.count).toFixed(1);
            st.minTemp = st.minTemp === 999 ? 'N/A' : st.minTemp.toFixed(1);
            st.maxTemp = st.maxTemp === -999 ? 'N/A' : st.maxTemp.toFixed(1);
            st.avgHumidity = Math.round(st.humSum / st.count);
            st.lightPct = Math.round((st.lightsOn / st.count) * 100);
        } else {
            st.avgTemp = 'N/A';
            st.minTemp = 'N/A';
            st.maxTemp = 'N/A';
            st.avgHumidity = 'N/A';
            st.lightPct = 0;
        }
    });

    return {
        count,
        firstTs,
        lastTs,
        avgOccupancy: (totalOccupantsSum / count).toFixed(1),
        peakOccupants,
        peakHeatWatts,
        surgeCount,
        acOnCount,
        acOnPct: Math.round((acOnCount / count) * 100),
        acTargets,
        leakCount,
        leakIncidents,
        avgCo2: co2Count ? Math.round(co2Sum / co2Count) : 490,
        zoneStats
    };
}

function showDataReportModal(records = [], rawText = '', error = null) {
    const existing = document.getElementById('data-report-modal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'data-report-modal';
    modal.className = 'data-report-overlay';

    const stats = analyzeLogRecords(records);
    let currentTab = 'summary';
    let searchQuery = '';
    let filterCategory = 'all';
    let currentPage = 1;
    let pageSize = 25;
    const expandedIndices = new Set();

    const timeRangeStr = stats.count > 0 && stats.firstTs && stats.lastTs
        ? `${new Date(stats.firstTs).toLocaleDateString()} — ${new Date(stats.lastTs).toLocaleDateString()}`
        : 'No records';

    modal.innerHTML = `
        <div class="data-report-card">
            <div class="data-report-head">
                <div class="dr-title-group">
                    <div class="dr-main-title">${ICONS.table} SmartHome Data Log Report</div>
                    <div class="dr-subtitle">
                        <span>Source:</span>
                        <span class="dr-file-tag">smarthome-data.jsonl</span>
                        <span>&bull;</span>
                        <span>${stats.count} snapshot${stats.count !== 1 ? 's' : ''}</span>
                        <span>&bull;</span>
                        <span>${timeRangeStr}</span>
                    </div>
                </div>
                <div class="dr-head-actions">
                    <button type="button" class="dr-btn refresh-btn" title="Reload latest data from server">${ICONS.refresh} Refresh</button>
                    <button type="button" class="dr-btn export-csv-btn" title="Export report data as CSV file">${ICONS.download} Export CSV</button>
                    <button type="button" class="dr-btn export-jsonl-btn" title="Download raw smarthome-data.jsonl">${ICONS.download} Export JSONL</button>
                    <button type="button" class="dr-close-btn" aria-label="Close modal">&times;</button>
                </div>
            </div>

            <div class="data-report-tabs">
                <button type="button" class="dr-tab-btn active" data-tab="summary">${ICONS.chart} Summary & Analytics</button>
                <button type="button" class="dr-tab-btn" data-tab="table">${ICONS.table} Snapshot Records Table (${stats.count})</button>
                <button type="button" class="dr-tab-btn" data-tab="raw">${ICONS.code} Raw JSONL Data</button>
            </div>

            <div class="data-report-body" id="dr-tab-content"></div>
        </div>
    `;

    const contentEl = modal.querySelector('#dr-tab-content');
    const tabButtons = modal.querySelectorAll('.dr-tab-btn');

    function closeReport() {
        modal.remove();
        document.removeEventListener('keydown', handleEsc);
    }

    function handleEsc(e) {
        if (e.key === 'Escape') closeReport();
    }

    document.addEventListener('keydown', handleEsc);
    modal.querySelector('.dr-close-btn').addEventListener('click', closeReport);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeReport();
    });

    modal.querySelector('.refresh-btn').addEventListener('click', () => {
        modal.remove();
        fetchAndShowDataReport();
    });

    modal.querySelector('.export-csv-btn').addEventListener('click', () => downloadCsv(records));
    modal.querySelector('.export-jsonl-btn').addEventListener('click', () => downloadJsonl(records, rawText));

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            tabButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentTab = btn.dataset.tab;
            renderTab();
        });
    });

    function renderTab() {
        if (error) {
            contentEl.innerHTML = `
                <div class="dr-section" style="border-color:#f87171;background:rgba(239,68,68,0.1);text-align:center;padding:24px;">
                    <div style="font-size:1.4rem;color:#f87171;font-weight:700;margin-bottom:8px;">⚠ Error Loading Data</div>
                    <div style="color:var(--text-100);font-size:0.85rem;line-height:1.5;">${error}</div>
                    <p style="color:var(--text-300);font-size:0.75rem;margin-top:12px;">Make sure server.py is running and smarthome-data.jsonl exists.</p>
                </div>`;
            return;
        }

        if (stats.count === 0) {
            contentEl.innerHTML = `
                <div class="dr-section" style="text-align:center;padding:36px;">
                    <div style="font-size:2rem;margin-bottom:10px;">📊</div>
                    <div style="font-size:1.1rem;font-weight:700;color:var(--text-100);margin-bottom:8px;">No Data Logged Yet</div>
                    <p style="color:var(--text-300);font-size:0.82rem;max-width:440px;margin:0 auto 16px;line-height:1.5;">
                        The <code>smarthome-data.jsonl</code> file is currently empty or has not been initialized.
                        Click <b>Start Logging</b> in the side panel's Data Logger card to begin sampling!
                    </p>
                </div>`;
            return;
        }

        if (currentTab === 'summary') {
            renderSummaryTab();
        } else if (currentTab === 'table') {
            renderTableTab();
        } else if (currentTab === 'raw') {
            renderRawTab();
        }
    }

    function renderSummaryTab() {
        const zs = stats.zoneStats;
        const acKeys = Object.keys(stats.acTargets).sort((a,b) => Number(a) - Number(b));
        const acChips = acKeys.length > 0
            ? acKeys.map(t => `<span class="dr-badge ac-on" style="margin-right:6px;">${t}°C: ${stats.acTargets[t]} logs</span>`).join('')
            : '<span style="color:var(--text-300)">None</span>';

        let leakTableHtml = '';
        if (stats.leakIncidents.length > 0) {
            leakTableHtml = `
                <div class="dr-section" style="border-color:rgba(239,68,68,0.4);background:rgba(239,68,68,0.06);">
                    <div class="dr-section-title" style="color:#f87171;">
                        <span>⚠ Plumbing Safety & Leak Intervention History (${stats.leakIncidents.length} Event${stats.leakIncidents.length !== 1 ? 's' : ''})</span>
                    </div>
                    <div class="dr-table-wrap">
                        <table class="dr-table">
                            <thead>
                                <tr>
                                    <th>Snapshot #</th>
                                    <th>Timestamp</th>
                                    <th>Sensor / Leak Finding</th>
                                    <th>Valve Action</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${stats.leakIncidents.map(inc => `
                                    <tr>
                                        <td><b>#${inc.index}</b></td>
                                        <td>${new Date(inc.ts).toLocaleString()}</td>
                                        <td><span style="color:#fca5a5;font-weight:600;">${inc.details}</span></td>
                                        <td>${inc.valveOpen ? '<span class="dr-badge normal">Valve Open</span>' : '<span class="dr-badge leak">VLV-01 Shutoff</span>'}</td>
                                        <td><span class="dr-badge leak">BMS TRIGGERED</span></td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
        } else {
            leakTableHtml = `
                <div class="dr-section">
                    <div class="dr-section-title">
                        <span>💧 Plumbing Safety Status</span>
                    </div>
                    <p style="color:#34d399;font-size:0.8rem;display:flex;align-items:center;gap:6px;">
                        <span class="dr-badge normal">✓ All Clear</span>
                        No plumbing leaks or moisture threshold violations detected in logged history.
                    </p>
                </div>
            `;
        }

        contentEl.innerHTML = `
            <!-- KPI Metrics Grid -->
            <div class="dr-metric-grid">
                <div class="dr-kpi-card info">
                    <div class="dr-kpi-label"><span>${ICONS.table}</span> Total Snapshots</div>
                    <div class="dr-kpi-val">${stats.count}</div>
                    <div class="dr-kpi-sub">Continuous data logs recorded</div>
                </div>

                <div class="dr-kpi-card">
                    <div class="dr-kpi-label"><span>👥</span> Average Occupancy</div>
                    <div class="dr-kpi-val">${stats.avgOccupancy} <span style="font-size:0.8rem;color:var(--text-300)">people</span></div>
                    <div class="dr-kpi-sub">Peak recorded: <b>${stats.peakOccupants} occupants</b></div>
                </div>

                <div class="dr-kpi-card warn">
                    <div class="dr-kpi-label"><span>⚡</span> Peak Thermal Load</div>
                    <div class="dr-kpi-val">${stats.peakHeatWatts} <span style="font-size:0.8rem;color:var(--text-300)">W</span></div>
                    <div class="dr-kpi-sub">${stats.surgeCount} high-occupancy surges (120W/person)</div>
                </div>

                <div class="dr-kpi-card info">
                    <div class="dr-kpi-label"><span>❄</span> AC Utilization Rate</div>
                    <div class="dr-kpi-val">${stats.acOnPct}%</div>
                    <div class="dr-kpi-sub">${stats.acOnCount} of ${stats.count} snapshots active</div>
                </div>

                <div class="dr-kpi-card">
                    <div class="dr-kpi-label"><span>🌡</span> Living Room Average</div>
                    <div class="dr-kpi-val">${zs.living.avgTemp}°C</div>
                    <div class="dr-kpi-sub">Range: ${zs.living.minTemp}°C &ndash; ${zs.living.maxTemp}°C</div>
                </div>

                <div class="dr-kpi-card purple">
                    <div class="dr-kpi-label"><span>☁</span> Avg Studio CO2</div>
                    <div class="dr-kpi-val">${stats.avgCo2} <span style="font-size:0.8rem;color:var(--text-300)">ppm</span></div>
                    <div class="dr-kpi-sub">Target indoor baseline: 400-800 ppm</div>
                </div>

                <div class="dr-kpi-card ${stats.leakCount > 0 ? 'danger' : 'normal'}">
                    <div class="dr-kpi-label"><span>💧</span> Plumbing Interventions</div>
                    <div class="dr-kpi-val" style="color:${stats.leakCount > 0 ? '#f87171' : '#34d399'}">${stats.leakCount}</div>
                    <div class="dr-kpi-sub">${stats.leakCount > 0 ? 'Automated shutoffs executed' : 'Zero safety leaks recorded'}</div>
                </div>

                <div class="dr-kpi-card">
                    <div class="dr-kpi-label"><span>💡</span> Ceiling Lighting Active</div>
                    <div class="dr-kpi-val">${zs.living.lightPct}%</div>
                    <div class="dr-kpi-sub">Average across studio zones</div>
                </div>
            </div>

            <!-- Zone Climate Matrix Table -->
            <div class="dr-section">
                <div class="dr-section-title">
                    <span>${ICONS.home} Zone Climate, Humidity & Occupancy Matrix</span>
                </div>
                <div class="dr-table-wrap">
                    <table class="dr-table">
                        <thead>
                            <tr>
                                <th>Zone</th>
                                <th>Avg Temperature</th>
                                <th>Temp Range (Min &ndash; Max)</th>
                                <th>Avg Humidity</th>
                                <th>Peak People</th>
                                <th>Lighting Active %</th>
                                <th>HVAC Equipment</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${Object.values(zs).map(z => `
                                <tr>
                                    <td>
                                        <div style="display:flex;align-items:center;gap:7px;">
                                            <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${z.color};"></span>
                                            <b>${z.name}</b>
                                        </div>
                                    </td>
                                    <td><b>${z.avgTemp}°C</b></td>
                                    <td>${z.minTemp}°C &ndash; ${z.maxTemp}°C</td>
                                    <td>${z.avgHumidity}% RH</td>
                                    <td>${z.peakPeople} occupants</td>
                                    <td>${z.lightPct}%</td>
                                    <td>${z.id === 'living' ? '<span class="dr-badge ac-on">Split AC-01</span>' : '<span style="color:var(--text-300)">&ndash;</span>'}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- BMS HVAC & Energy Section -->
            <div class="dr-section">
                <div class="dr-section-title">
                    <span>${ICONS.ac} HVAC Automation & Thermal Load Equation</span>
                </div>
                <div style="font-size:0.78rem;color:var(--text-200);line-height:1.5;">
                    <p style="margin-bottom:8px;">
                        The SmartHome AI controller continuously monitors total studio occupancy and applies the thermal load formula:
                        <code style="background:var(--bg-800);padding:2px 6px;border-radius:4px;color:var(--accent);">Q_heat = People &times; 120 W</code>.
                        During surge occupancy (&ge; 5 persons), predictive cooling shifts setpoint to 21°C before temperature overshoot occurs.
                    </p>
                    <div style="display:flex;align-items:center;gap:8px;margin-top:6px;">
                        <span style="color:var(--text-300);font-weight:600;">AC Setpoints Recorded in History:</span>
                        <div style="display:flex;align-items:center;gap:6px;">${acChips}</div>
                    </div>
                </div>
            </div>

            <!-- Plumbing Safety Incident History -->
            ${leakTableHtml}
        `;
    }

    function renderTableTab() {
        // Filter records
        const filtered = records.map((rec, i) => ({ ...rec, _index: i + 1 })).filter(rec => {
            const studio = rec.studio || {};
            const zones = rec.zones || [];
            const totalPeople = studio.totalPeople != null ? studio.totalPeople : zones.reduce((s, z) => s + (z.people || 0), 0);
            const livingZone = zones.find(z => z.id === 'living');
            const ac = livingZone ? livingZone.ac : null;
            const plumbing = rec.plumbing;
            const pz = plumbing && plumbing.zones ? plumbing.zones : [];
            const hasLeak = pz.some(p => p.leak || (p.moisture != null && p.moisture > 25));

            if (filterCategory === 'occupied' && totalPeople <= 0) return false;
            if (filterCategory === 'surge' && totalPeople < 5 && !studio.isSurge) return false;
            if (filterCategory === 'ac' && (!ac || !ac.on)) return false;
            if (filterCategory === 'leak' && !hasLeak) return false;

            if (searchQuery) {
                const q = searchQuery.toLowerCase();
                const tsStr = (rec.ts || '').toLowerCase();
                const zStr = zones.map(z => `${z.name} ${z.temp}`).join(' ').toLowerCase();
                if (!tsStr.includes(q) && !zStr.includes(q)) return false;
            }
            return true;
        });

        // Pagination
        const totalItems = filtered.length;
        const totalPages = pageSize === 'all' ? 1 : Math.max(1, Math.ceil(totalItems / pageSize));
        if (currentPage > totalPages) currentPage = totalPages;
        if (currentPage < 1) currentPage = 1;

        const startIndex = pageSize === 'all' ? 0 : (currentPage - 1) * pageSize;
        const endIndex = pageSize === 'all' ? totalItems : Math.min(startIndex + pageSize, totalItems);
        const currentSlice = filtered.slice(startIndex, endIndex);

        contentEl.innerHTML = `
            <div class="dr-toolbar">
                <div class="dr-search-box">
                    <span style="color:var(--text-300);">${ICONS.report}</span>
                    <input type="text" id="dr-search-input" placeholder="Search by date, temp, zone…" value="${searchQuery}" />
                </div>

                <div class="dr-filter-chips">
                    <button type="button" class="dr-chip ${filterCategory === 'all' ? 'active' : ''}" data-cat="all">All (${records.length})</button>
                    <button type="button" class="dr-chip ${filterCategory === 'occupied' ? 'active' : ''}" data-cat="occupied">Occupied</button>
                    <button type="button" class="dr-chip ${filterCategory === 'surge' ? 'active' : ''}" data-cat="surge">Surges (&ge;5 ppl)</button>
                    <button type="button" class="dr-chip ${filterCategory === 'ac' ? 'active' : ''}" data-cat="ac">AC Running</button>
                    <button type="button" class="dr-chip ${filterCategory === 'leak' ? 'active' : ''}" data-cat="leak">Leak Alerts (${stats.leakCount})</button>
                </div>

                <div style="margin-left:auto;display:flex;align-items:center;gap:8px;font-size:0.74rem;color:var(--text-300);">
                    <span>Page size:</span>
                    <select id="dr-pagesize-select" style="background:var(--bg-800);border:1px solid var(--border);border-radius:6px;color:var(--text-100);padding:4px 8px;font-size:0.74rem;">
                        <option value="15" ${pageSize == 15 ? 'selected' : ''}>15</option>
                        <option value="25" ${pageSize == 25 ? 'selected' : ''}>25</option>
                        <option value="50" ${pageSize == 50 ? 'selected' : ''}>50</option>
                        <option value="100" ${pageSize == 100 ? 'selected' : ''}>100</option>
                        <option value="all" ${pageSize === 'all' ? 'selected' : ''}>All</option>
                    </select>
                </div>
            </div>

            <div class="dr-table-wrap">
                <table class="dr-table">
                    <thead>
                        <tr>
                            <th style="width:50px;">#</th>
                            <th>Timestamp</th>
                            <th>Occupancy</th>
                            <th>Heat Load</th>
                            <th>Living AC</th>
                            <th>Zone Temperatures</th>
                            <th>Plumbing Status</th>
                            <th style="width:80px;text-align:center;">Action</th>
                        </tr>
                    </thead>
                    <tbody id="dr-table-tbody"></tbody>
                </table>
            </div>

            <div class="dr-pagination">
                <div>Showing <b>${totalItems ? startIndex + 1 : 0} &ndash; ${endIndex}</b> of <b>${totalItems}</b> records</div>
                <div class="dr-page-controls">
                    <button type="button" class="dr-btn prev-page-btn" ${currentPage <= 1 ? 'disabled' : ''}>&larr; Prev</button>
                    <span style="padding:0 6px;">Page <b>${currentPage}</b> of <b>${totalPages}</b></span>
                    <button type="button" class="dr-btn next-page-btn" ${currentPage >= totalPages ? 'disabled' : ''}>Next &rarr;</button>
                </div>
            </div>
        `;

        const tbody = contentEl.querySelector('#dr-table-tbody');
        if (currentSlice.length === 0) {
            tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:24px;color:var(--text-300);">No matching snapshots found for filter criteria.</td></tr>`;
        } else {
            currentSlice.forEach(rec => {
                const studio = rec.studio || {};
                const zones = rec.zones || [];
                const totalPeople = studio.totalPeople != null ? studio.totalPeople : zones.reduce((s, z) => s + (z.people || 0), 0);
                const heatWatts = studio.heatWatts != null ? studio.heatWatts : totalPeople * 120;
                const isSurge = studio.isSurge || totalPeople >= 5;
                const livingZone = zones.find(z => z.id === 'living');
                const ac = livingZone ? livingZone.ac : null;
                const plumbing = rec.plumbing;
                const pz = plumbing && plumbing.zones ? plumbing.zones : [];
                const hasLeak = pz.some(p => p.leak || (p.moisture != null && p.moisture > 25));
                const isExpanded = expandedIndices.has(rec._index);

                const zTempsHtml = zones.map(z => `
                    <span style="display:inline-block;margin-right:6px;white-space:nowrap;">
                        <span style="color:var(--text-300);">${(z.name || z.id).slice(0, 3)}:</span>
                        <b>${z.temp != null ? z.temp.toFixed(1) : '-'}°</b>
                    </span>
                `).join('');

                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><b>#${rec._index}</b></td>
                    <td style="white-space:nowrap;color:var(--text-200);">${new Date(rec.ts).toLocaleString()}</td>
                    <td>
                        ${isSurge
                            ? `<span class="dr-badge surge">👥 ${totalPeople} Surge</span>`
                            : (totalPeople > 0 ? `<span class="dr-badge normal">👥 ${totalPeople}</span>` : `<span class="dr-badge ac-off">0 Empty</span>`)}
                    </td>
                    <td><b>${heatWatts} W</b></td>
                    <td>
                        ${ac && ac.on
                            ? `<span class="dr-badge ac-on">ON (${ac.target || 22}°C)</span>`
                            : `<span class="dr-badge ac-off">OFF</span>`}
                    </td>
                    <td>${zTempsHtml}</td>
                    <td>
                        ${hasLeak
                            ? `<span class="dr-badge leak">⚠ LEAK DETECTED</span>`
                            : (plumbing ? `<span class="dr-badge normal">✓ Normal</span>` : `<span style="color:var(--text-300)">&ndash;</span>`)}
                    </td>
                    <td style="text-align:center;">
                        <button type="button" class="dr-btn toggle-detail" data-idx="${rec._index}" style="padding:3px 8px;font-size:0.7rem;">
                            ${isExpanded ? 'Hide' : '👁 Detail'}
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);

                if (isExpanded) {
                    const expandTr = document.createElement('tr');
                    expandTr.className = 'dr-expand-tr';
                    expandTr.innerHTML = `
                        <td colspan="8" style="background:var(--bg-900);padding:12px 16px;">
                            <div class="dr-detail-box">
                                <div style="display:flex;justify-content:space-between;align-items:center;">
                                    <span style="font-weight:700;color:var(--accent);">Snapshot #${rec._index} Detailed Inspection &middot; ${rec.ts}</span>
                                    <button type="button" class="dr-btn copy-single-json" style="padding:2px 8px;font-size:0.7rem;">${ICONS.copy} Copy JSON</button>
                                </div>
                                <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(210px, 1fr));gap:8px;margin-top:6px;">
                                    ${zones.map(z => `
                                        <div style="background:var(--bg-900);border:1px solid var(--border);border-radius:6px;padding:8px;">
                                            <div style="font-weight:700;color:var(--text-100);margin-bottom:4px;">${z.name || z.id}</div>
                                            <div style="color:var(--text-300);font-size:0.7rem;">Temp: <b>${z.temp}°C</b> | Hum: <b>${z.humidity}%</b></div>
                                            <div style="color:var(--text-300);font-size:0.7rem;">Occupants: <b>${z.people}</b> | Lights: <b>${z.light ? 'ON' : 'OFF'}</b></div>
                                            ${z.ac ? `<div style="color:#38bdf8;font-size:0.7rem;margin-top:2px;">AC: ${z.ac.on ? 'ON (' + z.ac.target + '°C)' : 'OFF'}</div>` : ''}
                                        </div>
                                    `).join('')}
                                </div>
                                ${rec.plumbing ? `
                                    <div style="background:var(--bg-900);border:1px solid var(--border);border-radius:6px;padding:8px;margin-top:4px;">
                                        <div style="font-weight:700;color:#38bdf8;margin-bottom:4px;">Plumbing Subsystem: ${rec.plumbing.valve ? (rec.plumbing.valve.open ? 'Valve Open' : 'VLV-01 Shutoff') : ''}</div>
                                        <div style="display:flex;gap:12px;flex-wrap:wrap;color:var(--text-300);font-size:0.7rem;">
                                            ${(rec.plumbing.zones || []).map(pz => `
                                                <span>${pz.name || pz.code}: <b>${pz.moisture}%</b> ${pz.leak ? '<span class="dr-badge leak">LEAK</span>' : ''}</span>
                                            `).join(' | ')}
                                        </div>
                                    </div>
                                ` : ''}
                            </div>
                        </td>
                    `;
                    expandTr.querySelector('.copy-single-json').addEventListener('click', (e) => {
                        copyToClipboard(JSON.stringify(rec, null, 2), e.currentTarget, 'Copied Snapshot!');
                    });
                    tbody.appendChild(expandTr);
                }
            });
        }

        // Attach events
        const searchInput = contentEl.querySelector('#dr-search-input');
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value;
            currentPage = 1;
            renderTableTab();
        });

        contentEl.querySelectorAll('.dr-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                filterCategory = chip.dataset.cat;
                currentPage = 1;
                renderTableTab();
            });
        });

        contentEl.querySelector('#dr-pagesize-select').addEventListener('change', (e) => {
            pageSize = e.target.value === 'all' ? 'all' : parseInt(e.target.value, 10);
            currentPage = 1;
            renderTableTab();
        });

        const prevBtn = contentEl.querySelector('.prev-page-btn');
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (currentPage > 1) {
                    currentPage--;
                    renderTableTab();
                }
            });
        }

        const nextBtn = contentEl.querySelector('.next-page-btn');
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                if (currentPage < totalPages) {
                    currentPage++;
                    renderTableTab();
                }
            });
        }

        contentEl.querySelectorAll('.toggle-detail').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.dataset.idx, 10);
                if (expandedIndices.has(idx)) {
                    expandedIndices.delete(idx);
                } else {
                    expandedIndices.add(idx);
                }
                renderTableTab();
            });
        });
    }

    function renderRawTab() {
        const fullJsonl = (rawText && rawText.trim()) ? rawText.trim() : records.map(r => JSON.stringify(r)).join('\n');
        contentEl.innerHTML = `
            <div class="dr-toolbar">
                <span style="font-size:0.78rem;font-weight:700;color:var(--text-100);">Raw JSONL Stream (${records.length} records)</span>
                <div style="margin-left:auto;display:flex;align-items:center;gap:8px;">
                    <button type="button" class="dr-btn copy-jsonl-btn">${ICONS.copy} Copy JSONL</button>
                    <button type="button" class="dr-btn copy-array-btn">${ICONS.copy} Copy as JSON Array</button>
                    <button type="button" class="dr-btn download-jsonl-btn primary">${ICONS.download} Download .jsonl</button>
                </div>
            </div>
            <pre class="dr-code-box" id="dr-raw-code-box">${fullJsonl}</pre>
        `;

        contentEl.querySelector('.copy-jsonl-btn').addEventListener('click', (e) => {
            copyToClipboard(fullJsonl, e.currentTarget, 'Copied JSONL!');
        });

        contentEl.querySelector('.copy-array-btn').addEventListener('click', (e) => {
            copyToClipboard(JSON.stringify(records, null, 2), e.currentTarget, 'Copied JSON Array!');
        });

        contentEl.querySelector('.download-jsonl-btn').addEventListener('click', () => {
            downloadJsonl(records, rawText);
        });
    }

    // Initial render
    renderTab();
    document.body.appendChild(modal);
}

export async function fetchAndShowDataReport() {
    let loadingModal = document.getElementById('data-report-loading-modal');
    if (!loadingModal) {
        loadingModal = document.createElement('div');
        loadingModal.id = 'data-report-loading-modal';
        loadingModal.className = 'data-report-overlay';
        loadingModal.innerHTML = `
            <div class="report-card alert-card" style="text-align:center;padding:24px;">
                <div style="font-size:1.8rem;margin-bottom:10px;">📊</div>
                <div style="font-weight:700;color:var(--accent);margin-bottom:6px;">Generating Data Report…</div>
                <div style="font-size:0.75rem;color:var(--text-300);">Reading smarthome-data.jsonl records</div>
            </div>`;
        document.body.appendChild(loadingModal);
    }

    try {
        let records = [];
        let rawText = '';
        const res = await fetch('/api/log-data');
        if (res.ok) {
            const data = await res.json();
            records = data.records || [];
            rawText = records.map(r => JSON.stringify(r)).join('\n');
        } else {
            const staticRes = await fetch('/smarthome-data.jsonl');
            if (staticRes.ok) {
                rawText = await staticRes.text();
                records = rawText.split('\n')
                    .map(l => l.trim())
                    .filter(Boolean)
                    .map(l => { try { return JSON.parse(l); } catch { return null; } })
                    .filter(Boolean);
            }
        }
        loadingModal.remove();
        showDataReportModal(records, rawText);
    } catch (err) {
        try {
            const staticRes = await fetch('/smarthome-data.jsonl');
            if (staticRes.ok) {
                const rawText = await staticRes.text();
                const records = rawText.split('\n')
                    .map(l => l.trim())
                    .filter(Boolean)
                    .map(l => { try { return JSON.parse(l); } catch { return null; } })
                    .filter(Boolean);
                loadingModal.remove();
                showDataReportModal(records, rawText);
                return;
            }
        } catch {}
        loadingModal.remove();
        showDataReportModal([], '', err.message);
    }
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

/* =========================================================
   BMS & AI Thermal Automation Controller (Phase 1)
   Calculates metabolic heat load = N_people * 120 W.
   Executes Predictive Cooling when occupancy surges to 6 persons.
   Executes Energy Optimization when occupancy drops to 2 persons.
   ========================================================= */

function evaluateBmsThermalRules(sensorManager, acManager, collector, userTriggered = false) {
    if (!sensorManager || !acManager) return;
    const summary = sensorManager.getStudioSummary ? sensorManager.getStudioSummary() : null;
    if (!summary) return;

    const livingUnit = acManager.getUnit("living");
    if (!livingUnit) return;

    const feedbackEl = document.getElementById("bms-feedback");

    // Case 1: Occupancy surge (>= 5 occupants, e.g. 6 persons = 720W Heat Load)
    if (summary.totalPeople >= 5) {
        let changed = false;
        if (!livingUnit.state.on) {
            acManager.setPower("living", true);
            changed = true;
        }
        if (livingUnit.state.target > 21) {
            acManager.setTarget("living", 21);
            changed = true;
        }

        // Refresh AC controls in Living card UI
        const livingCard = document.querySelector('.zone-card[data-zone="living"]');
        if (livingCard) {
            const cb = livingCard.querySelector(".ac-power");
            const st = livingCard.querySelector(".ac-status");
            const slider = livingCard.querySelector(".ac-target");
            const valEl = livingCard.querySelector(".temp-value");
            if (cb) cb.checked = true;
            if (st) {
                st.textContent = "Cooling";
                st.className = "pill ac-status on";
            }
            if (slider) slider.value = 21;
            if (valEl) valEl.textContent = "21°C";
        }

        if (feedbackEl) {
            feedbackEl.innerHTML = `<strong>⚡ Predictive Cooling:</strong> ${summary.totalPeople} Occupants (${summary.heatWatts}W Heat Load). AC-01 started @ 21°C. CO₂: ${summary.co2} ppm.`;
        }

        // Post notification to server so AI Advisor card displays it
        fetch("/api/recommendations", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                ts: new Date().toISOString(),
                model: "BMS-Predictive-AI (IoT + BIM)",
                actions: [{
                    zone: "living",
                    action: "turn_on_ac",
                    value: 21,
                    reason: `Predictive Cooling: ${summary.totalPeople} occupants (${summary.heatWatts}W load via OCC-01). AC-01 started @ 21°C to prevent heat spike.`,
                }]
            })
        }).catch(() => {});

        if (collector && userTriggered) {
            collector.triggerNow();
        }
    }
    // Case 2: Energy Optimization when occupants leave (<= 2 persons)
    else if (summary.totalPeople <= 2 && userTriggered) {
        if (livingUnit.state.on && livingUnit.state.target < 24) {
            acManager.setTarget("living", 24);

            const livingCard = document.querySelector('.zone-card[data-zone="living"]');
            if (livingCard) {
                const slider = livingCard.querySelector(".ac-target");
                const valEl = livingCard.querySelector(".temp-value");
                if (slider) slider.value = 24;
                if (valEl) valEl.textContent = "24°C";
            }

            if (feedbackEl) {
                feedbackEl.innerHTML = `<strong>🌿 Energy Saving:</strong> Occupancy reduced to ${summary.totalPeople} persons (${summary.heatWatts}W). Setpoint relaxed to 24°C.`;
            }

            fetch("/api/recommendations", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ts: new Date().toISOString(),
                    model: "BMS-Optimization (IoT + BIM)",
                    actions: [{
                        zone: "living",
                        action: "set_ac_temp",
                        value: 24,
                        reason: `Energy Optimization: Occupancy reduced to ${summary.totalPeople} persons. Setpoint adjusted to 24°C to conserve energy.`,
                    }]
                })
            }).catch(() => {});

            if (collector) {
                collector.triggerNow();
            }
        }
    }
}

/* Dedicated card showing live thermal load equations & quick scenario buttons */
function buildOccupancyScenarioSection(panel, sensorManager, acManager, collector) {
    const card = document.createElement("section");
    card.className = "zone-card bms-scenario-card";
    card.innerHTML = `
        <div class="zone-card-head">
            <span class="ctrl-icon" style="color:#f59e0b">${ICONS.people}</span>
            <span class="zone-name">BMS / AI Thermal Load</span>
            <span class="ac-badge" style="color:#f59e0b;border-color:rgba(245,158,11,0.3);background:rgba(245,158,11,0.1)">IoT + BIM</span>
        </div>
        <div class="bms-formula-box">
            <div class="formula-line">
                <span class="formula-label">OCC-01 Total People:</span>
                <span class="formula-val" id="bms-total-people">2 persons</span>
            </div>
            <div class="formula-line">
                <span class="formula-label">Heat Load (120W/p):</span>
                <span class="formula-val" id="bms-heat-load">240 W</span>
            </div>
            <div class="formula-line">
                <span class="formula-label">CO2-01 Level:</span>
                <span class="formula-val" id="bms-co2">680 ppm</span>
            </div>
            <div class="formula-line">
                <span class="formula-label">Predicted Eq. Temp:</span>
                <span class="formula-val" id="bms-pred-temp">27.8 °C</span>
            </div>
        </div>
        <div class="scenario-btn-group">
            <button type="button" class="scenario-btn surge-btn" id="btn-surge-6">
                👥 زيادة الزوار (6 أشخاص)
            </button>
            <button type="button" class="scenario-btn normal-btn" id="btn-normal-2">
                👤 الوضع الطبيعي (شخصان)
            </button>
        </div>
        <div class="bms-action-feedback" id="bms-feedback">
            BMS Automated Control Active · Q_person = 120W
        </div>
    `;

    panel.appendChild(card);

    const surgeBtn = card.querySelector("#btn-surge-6");
    const normalBtn = card.querySelector("#btn-normal-2");

    surgeBtn.addEventListener("click", () => {
        sensorManager.setStudioOccupancy(6);
        evaluateBmsThermalRules(sensorManager, acManager, collector, true);
    });

    normalBtn.addEventListener("click", () => {
        sensorManager.setStudioOccupancy(2);
        evaluateBmsThermalRules(sensorManager, acManager, collector, true);
    });
}

/* =========================================================
   BIM Plumbing & Water Leak Detection Scenario (Phase 2 & 3)
   Monitors Zone 01 (Sink), Zone 02 (Toilet), Zone 03 (Kitchen).
   BMS automatically closes VLV-01 when leak is detected.
   AI detects anomaly (moisture rising with zero water flow).
   BIM maps the exact affected pipe (CW-SINK-01).
   ========================================================= */

function evaluatePlumbingBmsAi(sensorManager, collector) {
    if (!sensorManager) return;
    const plumbingStatus = sensorManager.getPlumbingStatus();
    const zone01 = plumbingStatus.zones.find(z => z.id === "zone01");
    if (!zone01) return;

    const feedbackEl = document.getElementById("plumbing-feedback");
    const valveBadge = document.getElementById("bms-valve-badge");

    if (zone01.leak) {
        if (zone01.moisture > 50 && plumbingStatus.valve.open) {
            sensorManager.setValve(false, true);

            if (valveBadge) {
                valveBadge.textContent = "VLV-01: CLOSED BY BMS 🛑";
                valveBadge.style.color = "#ef4444";
                valveBadge.style.borderColor = "rgba(239,68,68,0.5)";
                valveBadge.style.background = "rgba(239,68,68,0.2)";
            }

            if (feedbackEl) {
                feedbackEl.innerHTML = `<strong>🚨 BMS Intervention:</strong> Moisture in Zone 01 reached ${zone01.moisture}%. Valve VLV-01 closed automatically. AI analyzing pattern...`;
            }

            fetch("/api/recommendations", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ts: new Date().toISOString(),
                    model: "BIM + IoT + BMS + AI Pipeline",
                    actions: [{
                        zone: "bathroom",
                        action: "no_action",
                        value: null,
                        reason: `🚨 Leak in Zone 01 (Sink). MST-01 moisture at ${zone01.moisture}% (Zero water usage). BIM identified CW-SINK-01 pipe burst in North Wall. BMS closed VLV-01 to prevent flooding.`,
                    }]
                })
            }).catch(() => {});

            showAlertModal(
                "🚨 تسريب مياه - تدخل فوري لنظام الـ BMS والـ AI",
                `رصد حساس <strong>MST-01</strong> في <strong>Zone 01 (منطقة الحوض)</strong> ارتفاعاً حرجاً في رطوبة الحائط (${zone01.moisture}%) بدون وجود استهلاك مياه.<br><br>
                <strong>استجابة الـ BMS:</strong> تم إغلاق صمام المياه الرئيسي <strong>VLV-01</strong> تلقائياً لمنع الغرق.<br>
                <strong>تشخيص الـ AI:</strong> نمط تسريب مستمر ناتج عن كسر داخلي.<br>
                <strong>تحديد الـ BIM:</strong> الماسورة المتضررة هي <strong>CW-SINK-01 (تغذية الحوض)</strong> داخل الحائط الشمالي خلف الحوض.`
            );

            if (collector) collector.triggerNow();
        }
    }
}

function buildPlumbingSection(panel, sensorManager, collector) {
    const card = document.createElement("section");
    card.className = "zone-card bms-plumbing-card";
    card.innerHTML = `
        <div class="zone-card-head">
            <span class="ctrl-icon" style="color:#38bdf8">${ICONS.drop}</span>
            <span class="zone-name">BIM Plumbing & Water Leak</span>
            <span class="ac-badge" id="bms-valve-badge" style="color:#38bdf8;border-color:rgba(56,189,248,0.3);background:rgba(56,189,248,0.1)">VLV-01: OPEN</span>
        </div>
        <div class="plumbing-grid">
            <div class="plumbing-zone-row" id="p-row-zone01">
                <div class="pz-info">
                    <span class="pz-tag">Zone 01 (Sink Area)</span>
                    <span class="pz-pipe">Pipe: CW-SINK-01 · MST-01</span>
                </div>
                <div class="pz-status">
                    <span class="pz-moisture" id="mst-val-zone01">18%</span>
                    <span class="pill pz-badge normal" id="pz-badge-zone01">Normal</span>
                </div>
            </div>
            <div class="plumbing-zone-row" id="p-row-zone02">
                <div class="pz-info">
                    <span class="pz-tag">Zone 02 (Toilet Area)</span>
                    <span class="pz-pipe">Pipe: CW-WC-01 · MST-02</span>
                </div>
                <div class="pz-status">
                    <span class="pz-moisture" id="mst-val-zone02">16%</span>
                    <span class="pill pz-badge normal" id="pz-badge-zone02">Normal</span>
                </div>
            </div>
            <div class="plumbing-zone-row" id="p-row-zone03">
                <div class="pz-info">
                    <span class="pz-tag">Zone 03 (Kitchen Area)</span>
                    <span class="pz-pipe">Pipe: CW-KIT-01 · MST-03</span>
                </div>
                <div class="pz-status">
                    <span class="pz-moisture" id="mst-val-zone03">15%</span>
                    <span class="pill pz-badge normal" id="pz-badge-zone03">Normal</span>
                </div>
            </div>
        </div>
        <div class="scenario-btn-group">
            <button type="button" class="scenario-btn leak-btn" id="btn-leak-pipe">
                🚨 محاكاة كسر ماسورة الحوض (Zone 01)
            </button>
            <button type="button" class="scenario-btn reset-plumbing-btn" id="btn-reset-plumbing">
                ✅ إصلاح وإعادة الضبط
            </button>
        </div>
        <div class="bms-action-feedback" id="plumbing-feedback">
            IoT Moisture Sensors Active · BMS Valve VLV-01 Ready
        </div>
    `;

    panel.appendChild(card);

    const leakBtn = card.querySelector("#btn-leak-pipe");
    const resetBtn = card.querySelector("#btn-reset-plumbing");

    leakBtn.addEventListener("click", () => {
        sensorManager.triggerPipeBreak("zone01");
        const feedbackEl = document.getElementById("plumbing-feedback");
        if (feedbackEl) {
            feedbackEl.innerHTML = `<strong>⚠️ Incident:</strong> CW-SINK-01 pipe cracked in Zone 01 wall! Moisture rising...`;
        }
        evaluatePlumbingBmsAi(sensorManager, collector);
    });

    resetBtn.addEventListener("click", () => {
        sensorManager.resetPlumbing();
        const feedbackEl = document.getElementById("plumbing-feedback");
        const valveBadge = document.getElementById("bms-valve-badge");
        if (feedbackEl) {
            feedbackEl.innerHTML = `Plumbing restored to normal. Valve VLV-01 OPEN.`;
        }
        if (valveBadge) {
            valveBadge.textContent = "VLV-01: OPEN";
            valveBadge.style.color = "#38bdf8";
            valveBadge.style.borderColor = "rgba(56,189,248,0.3)";
            valveBadge.style.background = "rgba(56,189,248,0.1)";
        }
    });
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
            <button class="report-btn data-report-header-btn" title="View smarthome-data.jsonl Data Report">${ICONS.table}</button>
            <button class="report-btn status-report-btn" title="Generate AI status report">${ICONS.report}</button>
        </div>
        <p>Live sensors &middot; climate &middot; lighting</p>`;
    panel.appendChild(header);

    header.querySelector('.data-report-header-btn').addEventListener('click', () => fetchAndShowDataReport());
    header.querySelector('.status-report-btn').addEventListener('click', fetchAndShowReport);

    /* --- BMS & AI Thermal Load / Occupancy Scenario card --- */
    if (sensorManager) {
        buildOccupancyScenarioSection(panel, sensorManager, acManager, collector);
        buildPlumbingSection(panel, sensorManager, collector);
    }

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
                evaluateBmsThermalRules(sensorManager, acManager, collector, true);
            });
            pplInc.addEventListener("click", () => {
                const n = (Number(pplVal.textContent) || 0) + 1;
                sensorManager.setPeople(zone.id, n);
                evaluateBmsThermalRules(sensorManager, acManager, collector, true);
            });
        }

        panel.appendChild(card);
    });

    /* --- Lighting: one toggle per ceiling light --- */
    buildLightingSection(panel, lightManager, collector);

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
                const c = card.querySelector('[data-metric="co2"]');
                if (t) t.textContent = r.temperature.toFixed(1);
                if (h) h.textContent = Math.round(r.humidity);
                if (p) p.textContent = r.people;
                if (c) c.textContent = Math.round(r.co2 || 420);
            });

            // Update BMS summary box
            if (sensorManager.getStudioSummary) {
                const sum = sensorManager.getStudioSummary();
                const pplEl = document.getElementById("bms-total-people");
                const wattEl = document.getElementById("bms-heat-load");
                const co2El = document.getElementById("bms-co2");
                const predEl = document.getElementById("bms-pred-temp");
                if (pplEl) {
                    pplEl.textContent = `${sum.totalPeople} persons`;
                    pplEl.classList.toggle("highlight", sum.totalPeople >= 5);
                }
                if (wattEl) {
                    wattEl.textContent = `${sum.heatWatts} W (${sum.totalPeople} × 120W)`;
                    wattEl.classList.toggle("highlight", sum.heatWatts >= 600);
                }
                if (co2El) {
                    const status = sum.co2 > 1000 ? " (High ⚠️)" : (sum.co2 > 800 ? " (Moderate)" : " (Normal ✓)");
                    co2El.textContent = `${sum.co2} ppm${status}`;
                    co2El.classList.toggle("highlight", sum.co2 > 1000);
                }
                if (predEl) {
                    predEl.textContent = `${sum.predictedTemp.toFixed(1)} °C`;
                }
            }

            // Update Plumbing UI rows
            if (sensorManager.getPlumbingStatus) {
                const ps = sensorManager.getPlumbingStatus();
                ps.zones.forEach((pz) => {
                    const mstEl = document.getElementById(`mst-val-${pz.id}`);
                    const badgeEl = document.getElementById(`pz-badge-${pz.id}`);
                    const rowEl = document.getElementById(`p-row-${pz.id}`);
                    if (mstEl) mstEl.textContent = `${pz.moisture}%`;
                    if (badgeEl) {
                        badgeEl.textContent = pz.status;
                        badgeEl.className = `pill pz-badge ${pz.leak ? 'leak' : 'normal'}`;
                    }
                    if (rowEl) {
                        rowEl.classList.toggle("leak-alert", pz.leak);
                    }
                });

                evaluatePlumbingBmsAi(sensorManager, collector);
            }

            evaluateBmsThermalRules(sensorManager, acManager, collector, false);
        });
    }
}
