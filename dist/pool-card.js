import { styles } from "./pool-card-styles.js?v=3";

const tag = "pool-card";
const artwork = new URL("./pool-illustrated.webp", import.meta.url).href;
const sensor = { entity: { filter: [{ domain: "sensor" }] } };
const fields = [
  { name: "temperature", label: "Pool temperature", selector: sensor },
  { name: "filter", label: "Pool filter switch", selector: { entity: { filter: [{ domain: "switch" }] } } },
  { name: "runtime_today", label: "Filter runtime today (optional)", selector: sensor,
    helper: "Select a duration sensor that measures today's filter runtime." },
  { name: "energy_today", label: "Filter energy today (optional)", selector: sensor,
    helper: "Select a daily energy sensor for the filter, in Wh or kWh." },
  { name: "camera", label: "Pool camera (optional)", selector: { entity: { filter: [{ domain: "camera" }] } },
    helper: "Use this camera for the background. Leave blank to use the pool illustration." },
];
const measurementKeys = ["temperature", "runtime_today", "energy_today"];
const durationUnits = new Map([["ms", 1 / 60000], ["s", 1 / 60], ["min", 1], ["h", 60], ["d", 1440]]);
const energyUnits = new Map([["Wh", 0.001], ["kWh", 1], ["MWh", 1000], ["GWh", 1000000]]);

const readout = (key, label, icon) => `
  <button class="metric ${key}" type="button" disabled ${key === "temperature" ? "" : "hidden"}>
    <span class="label"><ha-icon icon="${icon}" aria-hidden="true"></ha-icon>${label}</span>
    <span class="reading"><strong class="value">—</strong><span class="unit" hidden></span></span>
  </button>`;

const template = document.createElement("template");
template.innerHTML = `
  <style>${styles}</style>
  <ha-card>
    <div class="layout">
      <div class="scene">
        <img class="artwork" src="${artwork}" width="1440" height="894" alt="" decoding="async">
        <div class="camera" hidden aria-hidden="true"></div>
        <h2><ha-icon icon="mdi:pool" aria-hidden="true"></ha-icon>Pool</h2>
        <span class="camera-status" hidden></span>
        <div class="scene-controls">
          ${readout("temperature", "Water temperature", "mdi:thermometer")}
          <button class="filter" type="button" role="switch" aria-checked="false" aria-disabled="true"
              aria-labelledby="filter-label" aria-describedby="filter-state">
            <span class="pump"><ha-icon icon="mdi:water-pump" aria-hidden="true"></ha-icon></span>
            <span class="filter-text">
              <span id="filter-label">Pool filter</span>
              <span id="filter-state" aria-live="polite">Select a switch</span>
            </span>
            <span class="track" aria-hidden="true"><span></span></span>
          </button>
        </div>
      </div>
      <div class="panel">
        <p class="error" role="status"></p>
        <div class="metrics">
          ${readout("runtime_today", "Runtime today", "mdi:timer-outline")}
          ${readout("energy_today", "Energy today", "mdi:lightning-bolt-outline")}
        </div>
      </div>
    </div>
  </ha-card>`;

function numericState(entity) {
  if (typeof entity?.state !== "string" || !entity.state.trim()) return null;
  const value = Number(entity.state);
  return Number.isFinite(value) ? value : null;
}

function formatRuntime(value, unit, format) {
  if (value === null || value < 0 || !durationUnits.has(unit)) return "—";
  const minutes = Math.round(value * durationUnits.get(unit));
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  if (hours && remainder) return `${format.integer.format(hours)} h ${format.integer.format(remainder)} min`;
  return hours ? `${format.integer.format(hours)} h` : `${format.integer.format(minutes)} min`;
}

class PoolCard extends HTMLElement {
  #config = {};
  #hass;
  #entities = {};
  #format;
  #locale;
  #pending;
  #measurements = {};
  #filter;
  #status;
  #error;
  #cameraLayer;
  #cameraStatus;
  #cameraRequest;
  #cameraCard;

  static getConfigForm() {
    return {
      schema: fields.map(({ name, selector }) => ({ name, selector })),
      computeLabel: ({ name }) => fields.find((field) => field.name === name)?.label,
      computeHelper: ({ name }) => fields.find((field) => field.name === name)?.helper,
    };
  }

  constructor() {
    super();
    const root = this.attachShadow({ mode: "open" });
    root.append(template.content.cloneNode(true));
    for (const key of measurementKeys) {
      const button = root.querySelector(`.${key}`);
      this.#measurements[key] = { button, value: button.querySelector(".value"), unit: button.querySelector(".unit") };
      button.addEventListener("click", () => {
        if (!this.#entities[key]) return;
        this.dispatchEvent(new CustomEvent("hass-more-info", {
          detail: { entityId: this.#config[key] }, bubbles: true, composed: true,
        }));
      });
    }
    this.#filter = root.querySelector(".filter");
    this.#status = root.querySelector("#filter-state");
    this.#error = root.querySelector(".error");
    this.#cameraLayer = root.querySelector(".camera");
    this.#cameraStatus = root.querySelector(".camera-status");
    this.#filter.addEventListener("click", () => this.#toggleFilter());
  }

  connectedCallback() {
    this.#renderCamera();
  }

  disconnectedCallback() {
    this.#clearCamera();
  }

  setConfig(config) {
    for (const { name, selector } of fields) {
      const [{ domain }] = selector.entity.filter;
      if (config[name] && !new RegExp(`^${domain}\\.[a-z0-9_]+$`).test(config[name])) {
        throw new Error(`Select a ${domain} entity for ${name}.`);
      }
    }
    if (config.filter !== this.#config.filter) {
      this.#clearPending();
      this.#error.textContent = "";
    }
    this.#config = config;
    this.#update(true);
  }

  set hass(hass) {
    this.#hass = hass;
    this.#update();
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6 };
  }

  getCardSize() {
    return 4;
  }

  #update(force = false) {
    const locale = this.#hass?.locale?.language ?? this.#hass?.language;
    if (!this.#format || locale !== this.#locale) {
      this.#format = {
        temperature: new Intl.NumberFormat(locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 }),
        energy: new Intl.NumberFormat(locale, { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
        integer: new Intl.NumberFormat(locale),
      };
      this.#locale = locale;
      force = true;
    }
    const states = this.#hass?.states;
    for (const name of [...measurementKeys, "filter"]) {
      const previous = this.#entities[name];
      const current = states?.[this.#config[name]];
      if (!force && current === previous) continue;
      this.#entities[name] = current;
      if (name === "filter") {
        if (current?.state !== previous?.state) this.#error.textContent = "";
        this.#renderFilter();
      } else {
        this.#renderMeasurement(name, current);
      }
    }
    this.#renderCamera();
  }

  #renderMeasurement(name, entity) {
    const { button, value, unit } = this.#measurements[name];
    const number = numericState(entity);
    const nativeUnit = entity?.attributes?.unit_of_measurement;
    let reading = "—";
    let suffix = "";

    if (name === "temperature" && number !== null) {
      reading = this.#format.temperature.format(number);
      suffix = nativeUnit ?? "";
    }
    if (name === "runtime_today") reading = formatRuntime(number, nativeUnit, this.#format);
    if (name === "energy_today" && number !== null && number >= 0 && energyUnits.has(nativeUnit)) {
      reading = this.#format.energy.format(number * energyUnits.get(nativeUnit));
      suffix = "kWh";
    }

    button.hidden = name !== "temperature" && reading === "—";
    button.disabled = !entity;
    value.textContent = reading;
    unit.textContent = suffix;
    unit.hidden = !suffix;
  }

  #renderCamera() {
    const id = this.#config.camera;
    const state = this.#hass?.states?.[id]?.state;
    if (!this.isConnected || !id || !state || ["unavailable", "unknown", "off"].includes(state)) {
      this.#clearCamera();
      this.#setCameraStatus(id ? "Camera unavailable" : "");
      return;
    }
    if (this.#cameraRequest?.id !== id) {
      this.#clearCamera();
      const request = { id };
      this.#cameraRequest = request;
      this.#setCameraStatus("Camera loading…");
      this.#loadCamera(request);
    } else if (this.#cameraCard) {
      this.#cameraCard.hass = this.#hass;
    }
  }

  async #loadCamera(request) {
    try {
      const helpers = await window.loadCardHelpers();
      if (this.#cameraRequest !== request) return;
      const card = helpers.createCardElement({
        type: "picture-entity", entity: request.id, camera_view: "live",
        aspect_ratio: "2.35:1", fit_mode: "cover", show_name: false, show_state: false,
        tap_action: { action: "none" }, hold_action: { action: "none" }, double_tap_action: { action: "none" },
      });
      card.hass = this.#hass;
      this.#cameraCard = card;
      this.#cameraLayer.replaceChildren(card);
      this.#cameraLayer.hidden = false;
      this.#setCameraStatus("");
    } catch {
      if (this.#cameraRequest === request) this.#setCameraStatus("Camera unavailable");
    }
  }

  #clearCamera() {
    if (!this.#cameraRequest) return;
    this.#cameraRequest = undefined;
    this.#cameraCard = undefined;
    this.#cameraLayer.replaceChildren();
    this.#cameraLayer.hidden = true;
  }

  #setCameraStatus(text) {
    if (this.#cameraStatus.textContent !== text) this.#cameraStatus.textContent = text;
    this.#cameraStatus.hidden = !text;
  }

  #renderFilter() {
    const state = this.#entities.filter?.state;
    if (this.#pending?.accepted && state === this.#pending.target) this.#clearPending();
    const on = state === "on";
    const available = on || state === "off";

    this.#filter.setAttribute("aria-checked", String(on));
    this.#filter.setAttribute("aria-disabled", String(!available || !!this.#pending));
    let status = "Select a switch";
    if (this.#config.filter) status = available ? (on ? "On" : "Off") : "Unavailable";
    if (this.#pending) status = this.#pending.target === "on" ? "Starting…" : "Stopping…";
    if (this.#status.textContent !== status) this.#status.textContent = status;
  }

  #clearPending() {
    if (!this.#pending) return;
    clearTimeout(this.#pending.timer);
    this.#pending = undefined;
  }

  async #toggleFilter() {
    const currentState = this.#entities.filter?.state;
    if (this.preview || this.#pending || (currentState !== "on" && currentState !== "off")) return;
    const operation = { target: currentState === "on" ? "off" : "on", accepted: false };
    operation.timer = setTimeout(() => {
      this.#clearPending();
      this.#error.textContent = "Home Assistant did not confirm the filter change.";
      this.#renderFilter();
    }, 10000);

    this.#pending = operation;
    this.#error.textContent = "";
    this.#renderFilter();
    try {
      await this.#hass.callService("switch", `turn_${operation.target}`, {}, { entity_id: this.#config.filter });
      if (this.#pending !== operation) return;
      operation.accepted = true;
    } catch {
      if (this.#pending !== operation) return;
      this.#clearPending();
      this.#error.textContent = "Could not change the pool filter.";
    }
    this.#renderFilter();
  }
}

if (!customElements.get(tag)) {
  customElements.define(tag, PoolCard);
  window.customCards ??= [];
  window.customCards.push({
    type: tag,
    name: "Pool Card",
    description: "Water temperature, filter control, optional pool camera and daily readings.",
    preview: true,
  });
}
