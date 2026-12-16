export const pressStyles = `
  :host { all: initial; display: block; min-width: 0; color-scheme: light; }
  *, *::before, *::after { box-sizing: border-box; }
  .press {
    --ink: #6f2e36;
    --metal: #a46939;
    --paper: #fff2db;
    --dark: #32181d;
    --light: #eac18a;
    container: fortune-press / inline-size;
    color: #382723;
    background: #fff8eb;
    border: 1px solid #d6c1a8;
    border-radius: 18px;
    font: 400 .9375rem / 1.48 system-ui, sans-serif;
  }
  button, input { font: inherit; }
  button { cursor: pointer; color: inherit; }
  button:focus-visible, input:focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; }
  .press-header { display: flex; justify-content: space-between; align-items: center; gap: 20px; padding: 27px 28px 17px; }
  .press-header h2 {
    margin: 0;
    color: var(--ink);
    font: 600 clamp(1.9rem, 5.3cqi, 3.26rem) / 1.05 "Fortune Press Serif", Georgia, serif;
    text-wrap: balance;
    overflow-wrap: anywhere;
  }
  .press-header p { color: #5b453b; margin: 11px 0 0; max-width: 56ch; }
  .edition {
    display: grid;
    align-content: center;
    justify-items: center;
    flex: none;
    width: 76px;
    height: 76px;
    border: 1px solid var(--metal);
    outline: 1px solid #c9ab7f;
    outline-offset: -5px;
    border-radius: 50%;
    background: #fffaf0;
    color: var(--ink);
    transform: rotate(7deg);
  }
  .edition small { font: 600 .65rem / 1 ui-monospace, monospace; letter-spacing: .12em; }
  .edition strong { font: 600 1.39rem / 1.2 "Fortune Press Serif", Georgia, serif; }
  .wishes { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 0; padding: 0 28px 17px; }
  .wish {
    min-height: 37px;
    border: 1px solid #d5bfa7;
    background: #fff9ee;
    border-radius: 999px;
    padding: 5px 13px;
    font-size: .875rem;
    font-weight: 650;
    overflow-wrap: anywhere;
    max-width: 100%;
  }
  .wish:hover { border-color: var(--ink); color: var(--ink); background: #f7e9d8; }
  .wish[aria-pressed="true"] { background: var(--ink); color: #fffaf0; border-color: var(--ink); }
  .stage {
    --turn: 0deg;
    --progress: 0deg;
    --paper-offset: 0%;
    --roller: 0px;
    display: grid;
    grid-template-columns: minmax(0, 1.26fr) minmax(0, 1fr);
    overflow: hidden;
    margin: 0 12px;
    border-radius: 10px;
    color: #fff1da;
    background: var(--dark);
    border: 1px solid #392020;
  }
  .station { position: relative; display: grid; align-content: end; isolation: isolate; min-height: 360px; }
  .station-photo { position: absolute; width: 100%; height: 100%; object-fit: cover; object-position: 30% 50%; z-index: -2; }
  .station::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    background: linear-gradient(180deg, #1d100c00 51%, #1d100c98 76%, #1d100cf5 100%);
  }
  .drive { display: flex; align-items: center; gap: 15px; padding: 20px 18px 16px; }
  .drive-text { display: grid; align-content: center; gap: 2px; min-width: 0; }
  .drive-text strong { color: #fff4df; font-size: .92rem; }
  .drive-text span { color: #ebd6bc; font-size: .83rem; }
  .crank {
    flex: 0 0 70px;
    width: 70px;
    height: 70px;
    position: relative;
    display: grid;
    place-items: center;
    border-radius: 50%;
    padding: 5px;
    border: 1px solid #f4cb92;
    background: conic-gradient(#f7c883 0 var(--progress), #64402d var(--progress) 360deg);
    box-shadow: 0 3px 8px #000b, inset 0 0 4px #332015;
    touch-action: none;
    cursor: grab;
    -webkit-tap-highlight-color: transparent;
  }
  .crank:active { cursor: grabbing; }
  .crank:focus-visible, .sound-toggle:focus-visible { outline-color: #ffe4a0; }
  .rotor {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    border: 1px solid #d1a069;
    background:
      radial-gradient(circle at center, #d6a86a 0 12%, #432b24 13% 17%, transparent 18%),
      repeating-conic-gradient(#5c3925 0 6deg, #b8814e 6deg 9deg, #795230 9deg 30deg);
    position: relative;
    transform: rotate(var(--turn));
    box-shadow: inset 0 0 0 5px #5b3826, inset 0 0 12px #29120f;
    pointer-events: none;
  }
  .rotor::after {
    content: "";
    width: 15px;
    height: 15px;
    border-radius: 50%;
    border: 1px solid #f6d69d;
    position: absolute;
    top: 5px;
    left: calc(50% - 7.5px);
    background: radial-gradient(circle at 34% 26%, #ffdf9a, #a16536 62%, #432117 100%);
    box-shadow: 0 3px 3px #20120e;
  }
  .tray {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    align-items: center;
    min-width: 0;
    gap: 9px;
    padding: 12px 17px 18px;
    border-inline-start: 1px solid #d39a601f;
    background:
      repeating-linear-gradient(90deg, #fff4dd0a 0 1px, transparent 1px 5px),
      linear-gradient(160deg, #090a0d4f, transparent 70%, #120f11a3);
  }
  .machine-status { display: flex; gap: 7px; align-items: center; justify-content: center; min-height: 24px; font-size: .82rem; font-weight: 650; color: var(--light); }
  .machine-status::before { content: ""; height: 6px; width: 6px; flex: none; background: currentColor; border-radius: 50%; box-shadow: 0 0 8px currentColor; }
  .paper-slot {
    position: relative;
    display: grid;
    width: min(100%, 276px);
    margin-inline: auto;
    overflow: hidden;
    isolation: isolate;
    padding: 5px 10px 12px;
    border-radius: 5px;
    background: #110d10a8;
    border: 1px solid #814e3b;
    box-shadow: inset 0 4px 12px #0009;
  }
  .paper-slot::after {
    content: "";
    position: absolute;
    inset: 0 0 auto;
    height: 9px;
    transform: translateY(var(--roller));
    background: linear-gradient(#1b1314, #a06742 35%, #302020 59%, #140b0d99);
    box-shadow: 0 2px 6px #0008;
    border-bottom: 1px solid #c7976544;
  }
  .ticket {
    display: block;
    width: 100%;
    height: auto;
    border-radius: 2px;
    background: var(--paper);
    box-shadow: 0 8px 13px #0009;
    transform: translateY(var(--paper-offset));
  }
  .sound-toggle {
    flex: none;
    margin-inline-start: auto;
    background: #100e0cd9;
    color: #fff1dd;
    font-size: .78rem;
    border-radius: 6px;
    border: 1px solid #e6b98362;
    padding: 6px 9px;
    min-height: 32px;
  }
  .sound-toggle[aria-pressed="true"] { background: #f6d7a4; color: #352418; }
  .press-controls { display: flex; flex-wrap: wrap; align-items: end; gap: 9px; padding: 17px 24px 20px; }
  .name-field { flex: 1 1 150px; display: grid; gap: 4px; min-width: 0; font-size: .875rem; font-weight: 650; }
  .name-label > span { color: #6f554a; font-weight: 500; }
  .name-field input { border: 1px solid #d6bda6; border-radius: 7px; background: #fffcf6; color: #382723; min-width: 0; width: 100%; min-height: 43px; padding: 7px 11px; }
  .print-button, .save-button { min-height: 43px; border: 1px solid var(--ink); border-radius: 7px; font-weight: 700; padding: 7px 15px; }
  .print-button { background: var(--ink); color: #fffaf0; }
  .print-button:hover { filter: brightness(1.12); }
  .save-button { background: #fffbf3; color: var(--ink); border-color: #cdb5a0; }
  .save-button:hover:not(:disabled) { background: #f6e8d7; }
  .print-button[aria-disabled="true"], .save-button:disabled { opacity: .58; cursor: default; }
  .reading { margin: 0 24px 20px; padding: 10px 0 0 14px; border-inline-start: 2px solid var(--metal); }
  .reading h3 { margin: 0; color: var(--ink); font: 600 1.4rem / 1.2 "Fortune Press Serif", Georgia, serif; overflow-wrap: anywhere; }
  .reading p { max-width: 62ch; margin: 6px 0 0; overflow-wrap: anywhere; }
  .sr { position: absolute; height: 1px; width: 1px; overflow: hidden; white-space: nowrap; clip-path: inset(50%); }
  [hidden] { display: none !important; }
  @container fortune-press (max-width: 690px) {
    .drive { gap: 9px; padding-inline: 12px; }
    .drive-text span { max-width: 18ch; }
    .sound-toggle { padding-inline: 7px; }
    .crank { width: 58px; height: 58px; flex-basis: 58px; }
    .station { min-height: 290px; }
  }
  @container fortune-press (max-width: 520px) {
    .press-header { padding: 18px 15px 13px; gap: 9px; }
    .edition { width: 60px; height: 60px; outline-offset: -4px; }
    .edition strong { font-size: 1.16rem; }
    .edition small { font-size: .56rem; }
    .wishes { padding: 0 15px 13px; }
    .wish { min-height: 35px; padding-inline: 11px; }
    .stage { margin-inline: 7px; grid-template-columns: minmax(0, 1fr); }
    .station { min-height: 235px; }
    .station-photo { object-position: 45% 45%; }
    .drive-text span { max-width: none; }
    .tray { border-inline-start: 0; border-top: 1px solid #d39a6045; padding: 9px 13px 15px; }
    .paper-slot { width: min(80%, 248px); }
    .press-controls { padding: 12px 14px 15px; }
    .reading { margin-inline: 14px; }
    .name-field { flex-basis: 100%; }
    .print-button { flex: 1; }
  }
  @media (prefers-reduced-motion: reduce) {
    .ticket, .rotor, .paper-slot::after { transform: none; }
  }
`
