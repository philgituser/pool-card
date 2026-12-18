export const styles = `
  :host {
    display: block;
    font-family: var(--paper-font-body1_-_font-family, system-ui, sans-serif);
    color: #f2f5fa;
    --pool-muted: #a5b3ca;
    --pool-border: #29374d;
    --pool-water: #81d9ed;
    --pool-running: #8de4bd;
    --pool-energy: #f9cc68;
  }
  * { box-sizing: border-box; }
  [hidden] { display: none !important; }
  ha-card {
    display: block;
    container-type: inline-size;
    overflow: hidden;
    color: inherit;
    background: #0a1222;
    border: 1px solid var(--pool-border);
    border-radius: var(--ha-card-border-radius, 16px);
  }
  .layout {
    display: grid;
    gap: 5px;
    padding: 7px;
  }
  .scene {
    position: relative;
    overflow: hidden;
    isolation: isolate;
    aspect-ratio: 2.35;
    min-height: 124px;
    max-height: 250px;
    border-radius: 11px;
    background: #112b35;
  }
  .artwork, .camera, .scene::after { position: absolute; inset: 0; width: 100%; height: 100%; }
  .artwork { display: block; object-fit: cover; object-position: 50% 57%; }
  .camera {
    display: grid;
    grid-template: minmax(0, 1fr) / minmax(0, 1fr);
    place-items: center;
    pointer-events: none;
    --ha-card-border-width: 0px;
    --ha-card-border-radius: 0px;
    --ha-card-box-shadow: none;
    --ha-card-background: transparent;
  }
  .camera > * { display: block; width: 100%; min-width: 292px; aspect-ratio: 2.35; }
  .scene::after {
    content: "";
    background:
      radial-gradient(ellipse at 0 0, #06121dd9, transparent 62%),
      linear-gradient(0deg, #071c3266, transparent 48%);
    pointer-events: none;
  }
  h2 {
    position: absolute;
    z-index: 1;
    inset: 9px auto auto 11px;
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    font-size: 1.12rem;
    font-weight: 740;
    letter-spacing: -.025em;
    line-height: 1.25;
  }
  h2 ha-icon { color: var(--pool-water); --mdc-icon-size: 19px; }
  .camera-status {
    position: absolute;
    z-index: 1;
    inset: 9px 9px auto auto;
    max-width: calc(100% - 88px);
    padding: 4px 6px;
    border-radius: 5px;
    background: #091827e8;
    font-size: .68rem;
    line-height: 1.15;
    text-align: end;
  }
  .scene-controls {
    position: absolute;
    z-index: 1;
    inset: auto 8px 8px;
    display: flex;
    align-items: end;
    justify-content: space-between;
    gap: 6px;
  }
  .panel { display: grid; align-content: start; min-width: 0; }
  .panel:not(:has(.error:not(:empty), .metric:not([hidden]))) { display: none; }
  button {
    min-width: 0;
    padding: 0;
    border: 0;
    text-align: start;
    background: none;
    color: inherit;
    font: inherit;
    -webkit-tap-highlight-color: transparent;
  }
  button:focus-visible { outline: 2px solid var(--pool-water); outline-offset: 2px; }
  button:not(:disabled, [aria-disabled="true"]) { cursor: pointer; }
  .metric {
    display: grid;
    align-content: center;
    gap: 3px;
    padding: 3px 9px 5px 10px;
    border-radius: 7px;
  }
  .temperature {
    position: relative;
    max-width: 55%;
    gap: 2px;
    padding: 5px 10px 6px;
    background: #091827e8;
    border: 1px solid #789cab8c;
    --accent: var(--pool-water);
  }
  .temperature::before {
    content: "";
    position: absolute;
    inset: 3px auto 3px 0;
    width: 3px;
    border-radius: 2px;
    background: var(--pool-water);
  }
  .label, .reading { display: flex; align-items: center; gap: 5px; }
  .label { color: var(--pool-muted); font-size: .77rem; font-weight: 620; line-height: 1.25; }
  .label ha-icon { flex: none; color: var(--accent); --mdc-icon-size: 16px; }
  .temperature .label { color: inherit; font-size: .71rem; }
  .temperature .label ha-icon { --mdc-icon-size: 13px; }
  .reading { align-items: baseline; flex-wrap: wrap; font-variant-numeric: tabular-nums; line-height: 1.12; }
  .value { font-size: 1.17rem; font-weight: 740; letter-spacing: -.025em; }
  .unit { color: var(--pool-muted); font-size: .83rem; font-weight: 650; }
  .temperature .reading { gap: 6px; }
  .temperature .value { font-size: clamp(1.2rem, 6.2cqi, 1.65rem); line-height: 1; letter-spacing: -.045em; }
  .temperature .unit { color: var(--pool-water); font-size: .9rem; }
  .filter {
    display: flex;
    align-items: center;
    gap: 7px;
    max-width: 57%;
    min-height: 44px;
    padding: 6px 8px;
    border: 1px solid #789cab8c;
    border-radius: 8px;
    background: #091827ed;
  }
  .pump {
    display: grid;
    place-items: center;
    flex: none;
    width: 23px;
    height: 23px;
    border-radius: 5px;
    color: #b4c6dc;
    background: #233249;
  }
  .pump ha-icon { --mdc-icon-size: 17px; }
  .filter-text { display: grid; gap: 2px; min-width: 0; font-size: .77rem; font-weight: 690; line-height: 1.15; }
  #filter-state { color: var(--pool-muted); font-size: .71rem; font-weight: 580; overflow-wrap: anywhere; }
  .track {
    display: flex;
    align-items: center;
    flex: none;
    width: 32px;
    height: 19px;
    padding: 2px;
    border: 1px solid #50617a;
    border-radius: 20px;
    background: #32425a;
  }
  .track span { width: 13px; height: 13px; border-radius: 50%; background: #d6deeb; }
  .filter[aria-checked="true"] { background: #102b30ed; border-color: #5c987a; }
  .filter[aria-checked="true"] :is(.pump, #filter-state) { color: var(--pool-running); }
  .filter[aria-checked="true"] .pump { background: #20423f; }
  .filter[aria-checked="true"] .track { justify-content: flex-end; background: var(--pool-running); border-color: var(--pool-running); }
  .filter[aria-checked="true"] .track span { background: #153a33; }
  .filter[aria-disabled="true"] .track { opacity: .6; }
  .error { margin: 0; color: #ffb7ad; font-size: .8rem; line-height: 1.3; }
  .error:empty { display: none; }
  .error:not(:empty) { margin: 2px 3px 5px; }
  .metrics { display: grid; grid-auto-columns: minmax(0, 1fr); grid-auto-flow: column; }
  .metrics:not(:has(.metric:not([hidden]))) { display: none; }
  .runtime_today { --accent: var(--pool-water); }
  .energy_today { position: relative; --accent: var(--pool-energy); }
  .runtime_today:not([hidden]) + .energy_today::before {
    content: "";
    position: absolute;
    inset: 4px auto 4px 0;
    width: 1px;
    background: var(--pool-border);
  }
  @media (hover: hover) {
    .metric:not(:disabled):hover { background: #142136; }
    .filter:not([aria-disabled="true"]):hover { border-color: #748ba6; }
    .filter[aria-checked="true"]:not([aria-disabled="true"]):hover { border-color: var(--pool-running); }
  }
  @container (max-width: 310px) {
    .pump { display: none; }
    .filter { gap: 5px; padding-inline: 7px; }
    .temperature { padding-inline: 8px; }
  }
  @container (max-width: 240px) {
    .layout { padding: 5px; }
    .scene-controls { inset-inline: 5px; gap: 4px; }
    .temperature .label ha-icon { display: none; }
    .temperature, .filter { padding-inline: 5px; }
    .temperature .reading { gap: 3px; }
    .track { width: 26px; }
    .metrics { grid-auto-flow: row; }
    .runtime_today:not([hidden]) + .energy_today::before { display: none; }
  }
  @container (min-width: 640px) {
    .layout:has(.metrics .metric:not([hidden])) {
      grid-template-columns: minmax(0, 1.8fr) minmax(0, 1fr);
      align-items: center;
      gap: 8px;
    }
    .metrics { grid-auto-flow: row; gap: 8px; }
    .metrics .metric { padding: 7px 12px; }
    .metrics .value { font-size: 1.3rem; }
    .runtime_today:not([hidden]) + .energy_today::before { display: none; }
  }
`;
