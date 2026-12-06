export const fixtureStyles = `
body { margin: 0; background: #292739; }
#scene { position: absolute; inset: 0; background-color: #252139;
  background-image: repeating-linear-gradient(0deg, transparent 0 22px, #f6f5ff 22px 27px, transparent 27px 43px),
    repeating-linear-gradient(90deg, transparent 0 15px, #f6f5ff 15px 20px, transparent 20px 37px); }
#wide-lens, #small-lens { position: absolute; display: grid; place-items: center; font: 700 16px system-ui; }
#wide-lens { top: 100px; left: 48px; width: 570px; height: 90px; }
#small-lens { top: 130px; left: 662px; width: 49px; height: 49px; --optical-surface-radius: 14px; --optical-strength: 22; }
[data-optical] span { background: #fff; color: #12121b; padding: 3px; }
#foreground-marker { position: absolute; left: calc(50% - 16px); bottom: 8px; width: 32px; height: 16px;
  background: repeating-linear-gradient(90deg, #12121b 0 2px, #fff 2px 4px); }
`;

export function lensFixture() {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'">
<link rel="stylesheet" href="./styles/materials.css">
<link rel="stylesheet" href="./optics-fixture.css">
</head><body>
<div id="scene"></div>
<div class="material-optical" id="wide-lens" data-optical="fixture"><span>Sharp foreground</span><i id="foreground-marker" aria-hidden="true"></i></div>
<div class="material-optical" id="small-lens" data-optical="fixture"><span>Top</span></div>
</body></html>`;
}
