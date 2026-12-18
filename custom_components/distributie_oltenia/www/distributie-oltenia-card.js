/**
 * Distribuție Oltenia card — design glass / modern.
 */
class DistributieOlteniaCard extends HTMLElement {
  setConfig(config) {
    this._config = { title: "Distribuție Oltenia", ...config };
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  getCardSize() {
    return 4;
  }

  _esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[ch]));
  }

  _fmt(value) {
    const n = Number(String(value ?? "").replace(",", "."));
    if (!Number.isFinite(n)) return this._esc(value ?? "-");
    return new Intl.NumberFormat("ro-RO", { maximumFractionDigits: 3 }).format(n);
  }

  _render() {
    if (!this._hass) return;

    const sensors = Object.entries(this._hass.states || {})
      .filter(([id]) => id.startsWith("sensor.deo_"))
      .map(([id, st]) => ({
        id,
        name: st.attributes?.friendly_name || id,
        value: st.state,
        unit: st.attributes?.unit_of_measurement || "",
        consumption: st.attributes?.consumption,
        returned: st.attributes?.returned,
        date: st.attributes?.reading_date,
        register: st.attributes?.register_code,
      }));

    const rows = sensors
      .map((s) => {
        const periodVal = s.consumption ?? s.returned;
        const periodLabel = s.register === "2.8.0" ? "Injectat perioadă" : "Consum perioadă";
        return `
          <div class="tile">
            <div class="tile-head">
              <span class="name">${this._esc(s.name)}</span>
              ${s.register ? `<span class="reg">${this._esc(s.register)}</span>` : ""}
            </div>
            <div class="tile-main">
              <strong>${this._fmt(s.value)} <small>${this._esc(s.unit || "kWh")}</small></strong>
              <span class="period">${periodLabel}: <b>${this._fmt(periodVal)} ${this._esc(s.unit || "kWh")}</b></span>
            </div>
            <div class="meta">Index · Citire: ${this._esc(s.date ?? "-")}</div>
          </div>`;
      })
      .join("");

    this.shadowRoot.innerHTML = `
      <ha-card>
        <div class="glass">
          <div class="glow"></div>

          <div class="head">
            <div class="brand">
              <div class="logo"><ha-icon icon="mdi:transmission-tower"></ha-icon></div>
              <div class="head-text">
                <div class="title">${this._esc(this._config.title)}</div>
                <div class="meta">${sensors.length} senzori · distribuție energie</div>
              </div>
            </div>
            <div class="pill ${sensors.length ? "ok" : "warn"}"><i class="pdot"></i>${sensors.length ? "Activ" : "Fără date"}</div>
          </div>

          <div class="rows">
            ${rows || '<div class="empty">Nu există senzori DEO</div>'}
          </div>
        </div>
      </ha-card>
      <style>
        :host { display: block; }
        ha-card { background: transparent !important; box-shadow: none !important; border: none !important; }

        .glass {
          position: relative;
          overflow: hidden;
          padding: 16px;
          border-radius: 22px;
          color: var(--primary-text-color);
          background: rgba(16, 34, 30, 0.55);
          background:
            radial-gradient(120% 140% at 100% 0%, rgba(20, 184, 166, 0.28), transparent 48%),
            radial-gradient(100% 120% at 0% 100%, rgba(52, 211, 153, 0.14), transparent 55%),
            color-mix(in srgb, var(--ha-card-background, var(--card-background-color, #1b1b1f)) 58%, transparent);
          -webkit-backdrop-filter: blur(18px) saturate(140%);
          backdrop-filter: blur(18px) saturate(140%);
          border: 1px solid color-mix(in srgb, var(--primary-text-color) 16%, rgba(255, 255, 255, 0.35));
          box-shadow:
            0 18px 42px rgba(0, 0, 0, 0.28),
            inset 0 1px 0 rgba(255, 255, 255, 0.28);
        }
        .glow {
          position: absolute;
          inset: -45%;
          pointer-events: none;
          background:
            radial-gradient(circle at 78% 16%, rgba(20, 184, 166, 0.28), transparent 40%),
            radial-gradient(circle at 14% 88%, rgba(52, 211, 153, 0.14), transparent 44%);
          filter: blur(14px);
        }
        .glass > :not(.glow) { position: relative; z-index: 1; }

        .head { display: flex; justify-content: space-between; gap: 10px; align-items: center; }
        .brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
        .logo {
          flex: 0 0 auto;
          width: 44px;
          height: 44px;
          border-radius: 14px;
          display: grid;
          place-items: center;
          color: #fff;
          background: linear-gradient(145deg, #2dd4bf, #0f766e);
          box-shadow: 0 6px 16px rgba(15, 118, 110, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.42);
          --mdc-icon-size: 25px;
        }
        .head-text { min-width: 0; }
        .title { font-size: 17px; font-weight: 750; letter-spacing: 0.2px; line-height: 1.2; }
        .meta { font-size: 12px; color: var(--secondary-text-color); margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

        .pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 10px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 650;
          white-space: nowrap;
          border: 1px solid transparent;
        }
        .pill.ok { color: #43a047; background: rgba(67, 160, 71, 0.15); border-color: rgba(67, 160, 71, 0.35); }
        .pill.warn { color: #fb8c00; background: rgba(251, 140, 0, 0.16); border-color: rgba(251, 140, 0, 0.4); }
        .pdot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; box-shadow: 0 0 8px currentColor; }

        .rows { margin-top: 12px; display: grid; grid-template-columns: 1fr; gap: 8px; }
        .tile {
          padding: 10px 11px;
          border-radius: 14px;
          background: color-mix(in srgb, var(--card-background-color, #1b1b1f) 40%, transparent);
          border: 1px solid color-mix(in srgb, var(--primary-text-color) 11%, rgba(255, 255, 255, 0.2));
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12);
        }
        .tile-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
        .name { font-size: 12px; font-weight: 650; overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
        .reg { font-size: 10px; color: var(--secondary-text-color); background: rgba(255, 255, 255, 0.12); border-radius: 999px; padding: 1px 7px; white-space: nowrap; }
        .tile-main { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-top: 6px; flex-wrap: wrap; }
        .tile-main strong { font-size: 20px; font-weight: 800; letter-spacing: -0.2px; font-variant-numeric: tabular-nums; }
        .tile-main small { font-size: 11px; font-weight: 600; color: var(--secondary-text-color); }
        .period { font-size: 11px; color: var(--secondary-text-color); }
        .period b { color: var(--primary-text-color); }
        .meta { font-size: 11px; color: var(--secondary-text-color); margin-top: 4px; }
        .empty { font-size: 12px; color: var(--secondary-text-color); }
      </style>
    `;
  }
}

customElements.define("distributie-oltenia-card", DistributieOlteniaCard);
window.customCards = window.customCards || [];
window.customCards.push({
  type: "distributie-oltenia-card",
  name: "Distribuție Oltenia Card",
  description: "Card Distribuție Oltenia cu design glass — index și consum",
});
