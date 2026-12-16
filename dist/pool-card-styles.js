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
    grid-template-areas: "scene" "panel";
    gap: 8px;
    padding: 10px;
  }
  .scene {
    grid-area: scene;
    position: relative;
    overflow: hidden;
    isolation: isolate;
    height: clamp(124px, 39cqi, 210px);
    border-radius: 11px;
    background: #112b35;
  }
  .scene img, .scene::after { position: absolute; inset: 0; width: 100%; height: 100%; }
  .scene img { display: block; object-fit: cover; object-position: 50% 57%; }
  .scene::after {
    content: "";
    background:
      radial-gradient(ellipse at 0 0, #06121dea, transparent 68%),
      linear-gradient(0deg, #071c3270, #08344711 58%);
    pointer-events: none;
  }
  h2 {
    position: absolute;
    z-index: 1;
    inset: 12px auto auto 13px;
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    font-size: 1.22rem;
    font-weight: 740;
    letter-spacing: -.025em;
    line-height: 1.25;
  }
  h2 ha-icon { color: var(--pool-water); --mdc-icon-size: 21px; }
  .panel { grid-area: panel; display: grid; align-content: start; min-width: 0; }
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
    gap: 4px;
    padding: 7px 9px 8px 12px;
    border-radius: 7px;
  }
  .temperature {
    grid-area: scene;
    position: relative;
    z-index: 1;
    align-self: end;
    justify-self: start;
    gap: 2px;
    margin: 0 0 10px 10px;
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
  .temperature .value { font-size: 1.65rem; line-height: 1; letter-spacing: -.045em; }
  .temperature .unit { color: var(--pool-water); font-size: .9rem; }
  .filter {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: 10px;
    min-height: 51px;
    margin-block: 0 4px;
    padding: 6px 10px;
    border: 1px solid var(--pool-border);
    border-radius: 10px;
    background: #142136;
  }
  .pump {
    display: grid;
    place-items: center;
    width: 33px;
    height: 33px;
    border-radius: 8px;
    color: #b4c6dc;
    background: #233249;
  }
  .pump ha-icon { --mdc-icon-size: 21px; }
  .filter-text { display: grid; gap: 2px; font-size: .94rem; font-weight: 690; line-height: 1.2; }
  #filter-state { color: var(--pool-muted); font-size: .77rem; font-weight: 580; }
  .track {
    display: flex;
    align-items: center;
    width: 37px;
    height: 22px;
    padding: 3px;
    border: 1px solid #50617a;
    border-radius: 20px;
    background: #32425a;
  }
  .track span { width: 14px; height: 14px; border-radius: 50%; background: #d6deeb; }
  .filter[aria-checked="true"] { background: #102b30; border-color: #31584f; }
  .filter[aria-checked="true"] :is(.pump, #filter-state) { color: var(--pool-running); }
  .filter[aria-checked="true"] .pump { background: #20423f; }
  .filter[aria-checked="true"] .track { justify-content: flex-end; background: var(--pool-running); border-color: var(--pool-running); }
  .filter[aria-checked="true"] .track span { background: #153a33; }
  .filter[aria-disabled="true"] .track { opacity: .6; }
  .error { margin: 0; color: #ffb7ad; font-size: .8rem; line-height: 1.3; }
  .error:not(:empty) { margin: 2px 3px 9px; }
  .metrics { display: grid; grid-auto-columns: minmax(0, 1fr); grid-auto-flow: column; }
  .runtime_today { --accent: var(--pool-water); }
  .energy_today { position: relative; --accent: var(--pool-energy); }
  .energy_today::before {
    content: "";
    position: absolute;
    inset: 8px auto 8px 0;
    width: 1px;
    background: var(--pool-border);
  }
  @media (hover: hover) {
    .metric:not(:disabled):hover { background: #142136; }
    .filter:not([aria-disabled="true"]):hover { border-color: #748ba6; }
    .filter[aria-checked="true"]:not([aria-disabled="true"]):hover { border-color: var(--pool-running); }
  }
  @container (max-width: 240px) {
    .layout { padding: 9px; }
    .metrics { grid-auto-flow: row; }
    .energy_today::before { display: none; }
  }
  @container (min-width: 640px) {
    .layout {
      grid-template-areas: "scene temperature" "scene panel";
      grid-template-columns: minmax(0, 1.55fr) minmax(250px, 1fr);
      grid-template-rows: 1fr 1.35fr;
      gap: 0 21px;
      padding: 13px;
    }
    .scene { height: auto; min-height: clamp(220px, 28cqi, 320px); }
    .panel { padding-inline-end: 7px; }
    h2 { inset-block-start: 18px; inset-inline-start: 20px; }
    .temperature {
      grid-area: temperature;
      min-width: min(100%, 185px);
      gap: 4px;
      margin: 0 0 0 3px;
      padding: 2px 9px 5px 12px;
      border: 0;
      background: none;
    }
    .temperature .label { font-size: .85rem; }
    .temperature .label ha-icon { --mdc-icon-size: 16px; }
    .temperature .value { font-size: 2.7rem; }
    .temperature .unit { font-size: 1.07rem; }
    .filter { min-height: 61px; margin-block: 14px 12px; }
  }
`;
