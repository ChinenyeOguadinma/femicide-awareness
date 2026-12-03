/* Dataphyte — "No reason is reason enough." Interactive App */
(function () {
  "use strict";

  const DATA_URL = "./data/femicide_records_sample.json";

  const tooltip = document.getElementById("chart-tooltip");
  function showTooltip(event, html) {
    if (!tooltip) return;
    tooltip.innerHTML = html;
    tooltip.style.opacity = "1";
    moveTooltip(event);
  }
  function moveTooltip(event) {
    if (!tooltip) return;
    const pad = 14;
    tooltip.style.left = Math.min(window.innerWidth - 220, event.clientX + pad) + "px";
    tooltip.style.top = Math.min(window.innerHeight - 90, event.clientY + pad) + "px";
  }
  function hideTooltip() {
    if (!tooltip) return;
    tooltip.style.opacity = "0";
  }

  function renderKPIs(data) {
    const kpiEl = document.getElementById("kpi-grid");
    if (!kpiEl || !data.summary) return;
    const s = data.summary;
    const items = [
      {
        label: "Recorded deaths (working count)",
        value: s.total_recorded_deaths,
        note: "Jan 2024 – Sep 2026 · Draft (unverified duplicates)"
      },
      {
        label: "Intimate-partner share",
        value: Math.round(s.intimate_partner_share * 100) + "%",
        note: "Includes spouses & romantic partners in working log"
      },
      {
        label: "Family member share",
        value: Math.round(s.family_member_share * 100) + "%",
        note: "Relatives & household members where specified"
      },
      {
        label: "Girls under 18 in record",
        value: Math.round(s.minors_under_18_share * 100) + "%",
        note: "Age missing in " + Math.round(s.age_unspecified_share * 100) + "% of working entries"
      }
    ];
    kpiEl.innerHTML = items
      .map(
        (it) => `
      <article class="kpi-card">
        <div class="kpi-card__label">${it.label}</div>
        <div class="kpi-card__value">${it.value}</div>
        <div class="kpi-card__note">${it.note}</div>
      </article>`
      )
      .join("");
  }

  function renderRelationshipBars(data) {
    const hb = document.getElementById("hb");
    const pt = document.getElementById("pt");
    if (hb) {
      const relRows = [
        { label: "Intimate partner", pct: Math.round((data.summary.intimate_partner_share || 0.34) * 100) },
        { label: "Family / household member", pct: Math.round((data.summary.family_member_share || 0.19) * 100) },
        { label: "Other known / community / unspecified", pct: 47 }
      ];
      hb.innerHTML = relRows
        .map(
          (r) => `
        <div class="bar-row">
          <div class="bar-row__meta"><span>${r.label}</span><span>${r.pct}%</span></div>
          <div class="bar-track"><div class="bar-fill" style="width:${r.pct}%"></div></div>
        </div>`
        )
        .join("");
    }
    if (pt) {
      const known = Math.round((data.summary.known_perpetrator_share || 0.71) * 100);
      const unknown = 100 - known;
      pt.innerHTML = `
        <div class="bar-row">
          <div class="bar-row__meta"><span>Identified / known perpetrator</span><span>${known}%</span></div>
          <div class="bar-track"><div class="bar-fill bar-fill--alt" style="width:${known}%"></div></div>
        </div>
        <div class="bar-row">
          <div class="bar-row__meta"><span>Unidentified / not stated in report</span><span>${unknown}%</span></div>
          <div class="bar-track"><div class="bar-fill" style="width:${unknown}%"></div></div>
        </div>`;
    }
  }

  function renderAgeBreakdown(data) {
    const ageEl = document.getElementById("age");
    if (!ageEl || !Array.isArray(data.age_bands)) return;
    ageEl.innerHTML = data.age_bands
      .map((b) => {
        const pct = Math.round(b.share * 100);
        return `
        <div class="bar-row">
          <div class="bar-row__meta">
            <span>${b.band}</span>
            <span>${b.count} (${pct}%)</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill bar-fill--alt" style="width:${pct}%"></div>
          </div>
        </div>`;
      })
      .join("");
  }

  function renderHarmSelector(data) {
    const chipsEl = document.getElementById("wt-chips");
    const detailEl = document.getElementById("wt");
    if (!chipsEl || !detailEl || !Array.isArray(data.harm_methods)) return;

    let activeId = data.harm_methods[0]?.id;

    function draw() {
      chipsEl.innerHTML = data.harm_methods
        .map(
          (m) => `
        <button type="button" class="chip-btn ${m.id === activeId ? "is-active" : ""}" data-id="${m.id}">
          ${m.label}
        </button>`
        )
        .join("");

      const current = data.harm_methods.find((m) => m.id === activeId) || data.harm_methods[0];
      detailEl.innerHTML = `
        <h3 class="panel__title">${current.label}</h3>
        <p style="margin:0 0 0.5rem;font-size:1.5rem;font-weight:700;color:var(--accent);">${current.count} working records</p>
        <p style="margin:0;color:var(--ink-secondary);">${current.notes}</p>`;

      chipsEl.querySelectorAll(".chip-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeId = btn.getAttribute("data-id");
          draw();
        });
      });
    }

    draw();
  }

  function renderWhatsAppCaseStudy(data) {
    const panel = document.getElementById("panel");
    if (!panel || !data.whatsapp_case_study) return;
    const wa = data.whatsapp_case_study;
    panel.innerHTML = `
      <h3 class="panel__title">${wa.heading}</h3>
      <p style="color:var(--ink-secondary);margin-top:0;">${wa.intro}</p>
      <div class="wa-thread">
        ${wa.messages
          .map((m, idx) => {
            const isEditor = idx % 2 === 1;
            return `
            <div class="wa-msg ${isEditor ? "wa-msg--editor" : ""}">
              <div class="wa-msg__meta"><span>${m.sender}</span><span>${m.time}</span></div>
              <p class="wa-msg__text">${m.text}</p>
            </div>`;
          })
          .join("")}
      </div>`;
  }

  function renderVignettes(data) {
    const hi = document.getElementById("hi");
    if (!hi || !Array.isArray(data.vignettes)) return;
    hi.innerHTML = data.vignettes
      .map(
        (v) => `
      <article class="vignette-card">
        <h3>${v.title}</h3>
        <p style="margin:0;color:var(--ink-secondary);font-size:0.92rem;">${v.summary}</p>
      </article>`
      )
      .join("");
  }

  function renderVAPPAndBaseline(data) {
    const vappNote = document.getElementById("vapp-note");
    const vappQuote = document.getElementById("vapp-quote");
    const baselineContainer = document.getElementById("baseline-accordions");
    const hotlinesList = document.getElementById("hotlines-list");

    if (vappNote && data.vapp_section) vappNote.textContent = data.vapp_section.note;
    if (vappQuote && data.vapp_section) vappQuote.textContent = data.vapp_section.quote;

    if (baselineContainer && Array.isArray(data.baseline_reports)) {
      baselineContainer.innerHTML = data.baseline_reports
        .map(
          (item) => `
        <details>
          <summary>${item.title}</summary>
          <p style="margin:0;color:var(--ink-secondary);font-size:0.9rem;">${item.body}</p>
        </details>`
        )
        .join("");
    }

    if (hotlinesList && Array.isArray(data.support_hotlines)) {
      hotlinesList.innerHTML = data.support_hotlines
        .map(
          (h) => `
        <li>
          <div>
            <strong>${h.name}</strong> — <span>${h.contact}</span><br>
            <small style="color:var(--muted);">${h.note}</small>
          </div>
        </li>`
        )
        .join("");
    }
  }

  function renderScrollyDots(data) {
    const container = document.getElementById("scrolly-viz");
    const stepsContainer = document.getElementById("scrolly-steps");
    const activeLabel = document.getElementById("scrolly-active-label");
    if (!container || !stepsContainer || !Array.isArray(data.scrolly_steps)) return;

    const totalDots = Math.min(data.summary?.total_recorded_deaths || 240, 240);
    const points = Array.from({ length: totalDots }, (_, i) => {
      const ratio = i / totalDots;
      let group = "other";
      if (ratio < (data.summary?.intimate_partner_share || 0.34)) group = "partner";
      else if (ratio < 0.53) group = "family";
      else if (ratio < 0.75) group = "minor";
      return { id: i + 1, group };
    });

    const width = 520;
    const height = 340;
    const cols = 20;
    const cellW = width / cols;
    const cellH = height / Math.ceil(totalDots / cols);

    container.innerHTML = "";
    const svg = d3
      .select(container)
      .append("svg")
      .attr("viewBox", `0 0 ${width} ${height}`)
      .style("width", "100%")
      .style("height", "auto");

    const circles = svg
      .selectAll("circle")
      .data(points)
      .enter()
      .append("circle")
      .attr("cx", (_, i) => (i % cols) * cellW + cellW / 2)
      .attr("cy", (_, i) => Math.floor(i / cols) * cellH + cellH / 2)
      .attr("r", Math.min(cellW, cellH) * 0.32)
      .attr("fill", "#647084")
      .attr("opacity", 0.85)
      .on("mousemove", (event, d) => {
        showTooltip(
          event,
          `<strong>Record #${d.id}</strong><br>Category tag: ${d.group} (illustrative dot matrix)`
        );
      })
      .on("mouseleave", hideTooltip);

    stepsContainer.innerHTML = data.scrolly_steps
      .map(
        (st, idx) => `
      <article class="step-card ${idx === 0 ? "is-active" : ""}" data-step="${idx}" tabindex="0">
        <div class="step-card__num">Step ${idx + 1} of ${data.scrolly_steps.length}</div>
        <h3 class="step-card__title">${st.headline}</h3>
        <p class="step-card__body">${st.body}</p>
      </article>`
      )
      .join("");

    function activateStep(idx) {
      const step = data.scrolly_steps[idx] || data.scrolly_steps[0];
      stepsContainer.querySelectorAll(".step-card").forEach((el, i) => {
        el.classList.toggle("is-active", i === idx);
      });
      if (activeLabel) {
        activeLabel.textContent = `Viewing Step ${idx + 1}: ${step.highlight}`;
      }

      circles
        .transition()
        .duration(250)
        .attr("fill", (d) => {
          if (step.highlight === "domestic") {
            return d.group === "partner" || d.group === "family" ? "#B91C1C" : "#CBD5E1";
          }
          if (step.highlight === "age") {
            return d.group === "minor" ? "#0F4C81" : "#CBD5E1";
          }
          if (step.highlight === "law") {
            return d.id % 5 === 0 ? "#B91C1C" : "#0F4C81";
          }
          return d.group === "partner" ? "#B91C1C" : "#475569";
        })
        .attr("opacity", 0.9);
    }

    stepsContainer.querySelectorAll(".step-card").forEach((card, idx) => {
      card.addEventListener("click", () => activateStep(idx));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activateStep(idx);
        }
      });
    });

    activateStep(0);
  }

  function renderStateExplorer(data) {
    const select = document.getElementById("state-select");
    const statsEl = document.getElementById("stats");
    const twEl = document.getElementById("tw");
    const mapEl = document.getElementById("map");
    if (!select || !statsEl || !Array.isArray(data.states)) return;

    select.innerHTML = data.states
      .map((s) => `<option value="${s.state}">${s.state} (${s.cases} working records)</option>`)
      .join("");

    let leafletMap = null;
    let markersLayer = null;

    if (mapEl && window.L) {
      leafletMap = L.map("map", { scrollWheelZoom: false }).setView([9.082, 8.6753], 6);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors"
      }).addTo(leafletMap);
      markersLayer = L.layerGroup().addTo(leafletMap);
    }

    function updateState(stateName) {
      const st = data.states.find((x) => x.state === stateName) || data.states[0];
      if (!st) return;

      statsEl.innerHTML = `
        <h3 class="panel__title">${st.state} — Working Snapshot</h3>
        <ul class="stat-list">
          <li><span>Recorded cases (draft log)</span><strong>${st.cases}</strong></li>
          <li><span>VAPP / Legal status note</span><strong>${st.vapp_status}</strong></li>
          <li><span>Deduplication status</span><strong>Unverified draft</strong></li>
        </ul>`;

      if (twEl) {
        twEl.innerHTML = `
          <p style="margin:0.85rem 0 0;font-size:0.84rem;color:var(--muted);">
            Note: State-level figures reflect working media/incident records prior to deduplication and should be paired with local verification and VAPP/state statute checks.
          </p>`;
      }

      if (leafletMap && markersLayer) {
        markersLayer.clearLayers();
        data.states.forEach((item) => {
          const isSelected = item.state === st.state;
          const marker = L.circleMarker([item.lat, item.lon], {
            radius: isSelected ? 11 : 7,
            color: isSelected ? "#B91C1C" : "#0F4C81",
            fillColor: isSelected ? "#B91C1C" : "#0F4C81",
            fillOpacity: isSelected ? 0.85 : 0.55,
            weight: isSelected ? 2.5 : 1.5
          }).bindPopup(
            `<strong>${item.state}</strong><br>Working count: ${item.cases}<br><small>${item.vapp_status}</small>`
          );
          marker.on("click", () => {
            select.value = item.state;
            updateState(item.state);
          });
          marker.addTo(markersLayer);
        });
        leafletMap.setView([st.lat, st.lon], 7);
      }
    }

    select.addEventListener("change", (e) => updateState(e.target.value));
    updateState(data.states[0].state);
  }

  async function init() {
    try {
      const res = await fetch(DATA_URL);
      if (!res.ok) throw new Error("Failed to load dataset (" + res.status + ")");
      const data = await res.json();

      renderKPIs(data);
      renderScrollyDots(data);
      renderRelationshipBars(data);
      renderWhatsAppCaseStudy(data);
      renderAgeBreakdown(data);
      renderHarmSelector(data);
      renderStateExplorer(data);
      renderVignettes(data);
      renderVAPPAndBaseline(data);
    } catch (err) {
      console.error("Dataphyte scrollytelling init error:", err);
      const fallback = document.getElementById("kpi-grid");
      if (fallback) {
        fallback.innerHTML = `<div class="callout"><p class="callout__title">Dataset failed to load</p><p style="margin:0;">Please serve this folder over HTTP/HTTPS (such as a static web server or CMS upload) so <code>data/femicide_records_sample.json</code> can be fetched.</p></div>`;
      }
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
