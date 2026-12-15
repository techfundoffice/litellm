// Scoped styles for the Free AI Hub page: phosphor green on black, as in free-ai-inference-hub.
export const HUB_CSS = `
.fah-root{--fah-bg:#000;--fah-fg:#00ff41;--fah-muted:#3fb950;--fah-border:#1f7a36;--fah-chrome:#16a34a;--fah-signal:#7dff9b;
  min-height:calc(100vh - 90px);display:flex;flex-direction:column;font-family:"Courier New",Courier,monospace;font-size:12px;line-height:1.15;
  background:var(--fah-bg);color:var(--fah-fg);padding:0 8px 8px;border-radius:6px;overflow:hidden}
.fah-root button,.fah-root a,.fah-root input,.fah-root select{color:inherit;font:inherit}
.fah-root button{cursor:pointer;background:none;border:0;padding:0}
.fah-root a{text-decoration:none}
.fah-root a:hover,.fah-root button:hover{color:var(--fah-signal)}
.fah-root button:disabled{opacity:.5;cursor:wait}
.fah-header{height:28px;flex-shrink:0;margin:0 -8px 12px;display:flex;align-items:center;gap:12px;background:var(--fah-chrome);color:#000;padding-left:8px}
.fah-header strong{display:inline-block;padding:2px 4px;background:var(--fah-fg);color:#000;font-size:14px;letter-spacing:-.5px}
.fah-mark{display:inline-flex;color:#000;background:var(--fah-fg);width:17px;height:17px;align-items:center;justify-content:center;border-radius:3px;margin-right:4px}
.fah-status{margin-left:auto;font-size:9px;letter-spacing:1.4px}
.fah-header a{background:#000;color:var(--fah-fg);height:28px;padding:7px 12px;flex-shrink:0}
.fah-overview{display:grid;grid-template-columns:25% 25% 50%;height:34vh;min-height:250px;max-height:420px;margin-bottom:14px}
.fah-globe{position:relative;min-width:0;overflow:hidden;margin-right:7px}
.fah-globe svg{width:100%;height:100%;touch-action:none;cursor:grab}
.fah-globe text{font-size:7px;fill:currentColor}
.fah-globe .fah-globe-label{fill:var(--fah-muted)}
.fah-globe-hint{position:absolute;bottom:3px;left:8px;font-size:7px;letter-spacing:.7px;color:var(--fah-muted);opacity:0;transition:opacity .2s}
.fah-globe:hover .fah-globe-hint{opacity:1}
.fah-latency{padding-right:7px;display:flex;flex-direction:column}
.fah-heading{display:flex;gap:12px;align-items:center;justify-content:space-between}
.fah-heading h1{font:inherit;margin:0;color:var(--fah-fg)}
.fah-pct{display:flex;gap:8px;padding-right:20%}
.fah-pct button{color:var(--fah-muted);display:flex;align-items:center;gap:3px}
.fah-pct button[aria-pressed="true"]{color:var(--fah-fg)}
.fah-square{width:6px;height:6px;background:currentColor;display:inline-block}
.fah-chart{flex:1;min-height:90px;display:flex;flex-direction:column;justify-content:end;padding-bottom:8px}
.fah-line{height:1px;background:currentColor;position:relative;margin-top:19px;transition:width .5s}
.fah-line span{position:absolute;right:0;width:6px;height:6px;background:currentColor;top:-2px}
.fah-line.legacy{color:var(--fah-muted)}
.fah-axis{border-bottom:1px solid var(--fah-border);display:flex;justify-content:space-between;margin-top:12px}
.fah-axis i{height:7px;width:1px;background:var(--fah-muted)}
.fah-ltable{display:grid;grid-template-columns:51% 25.5% 23.5%}
.fah-ltable>span{margin-bottom:5px}
.fah-ltable-row{display:contents}
.fah-ltable-row span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-right:4px}
.fah-muted{color:var(--fah-muted)}
.fah-networks{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));min-width:0}
.fah-card{text-align:left;display:flex;flex-direction:column;min-width:0}
.fah-card>span{padding-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fah-card>span:first-of-type{padding-top:8px}
.fah-orbit{width:100%;flex:1;min-height:0;border:1px solid var(--fah-border);border-right:0}
.fah-card:last-child .fah-orbit{border-right:1px solid var(--fah-border)}
.fah-card.selected .fah-orbit{border-color:var(--fah-signal);background:#03200c;color:var(--fah-signal)}
.fah-orbit.active g{transform-origin:85px 120px;animation:fah-turn 45s linear infinite}
@keyframes fah-turn{from{transform:translate(85px,120px) rotate(0)}to{transform:translate(85px,120px) rotate(360deg)}}
.fah-chat{display:flex;gap:8px;align-items:center;border:1px solid var(--fah-border);padding:6px;margin-bottom:10px}
.fah-chat select,.fah-chat input{background:#000;border:1px solid var(--fah-border);padding:4px 6px;outline:none}
.fah-chat input{flex:1;min-width:0}
.fah-chat input:focus,.fah-chat select:focus{border-color:var(--fah-signal)}
.fah-chat button{border:1px solid var(--fah-fg);padding:4px 10px}
.fah-reply{border:1px solid var(--fah-border);padding:8px;margin-bottom:10px;white-space:pre-wrap;max-height:180px;overflow:auto}
.fah-traffic{flex:1;min-height:180px;border:1px solid var(--fah-border);border-top:0;overflow:hidden}
.fah-thead,.fah-trow{display:grid;grid-template-columns:22% 14% 18% 18% 12% 16%}
.fah-thead{padding-bottom:5px;color:var(--fah-muted)}
.fah-thead span,.fah-trow span{padding-right:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fah-trow{height:16px}
.fah-ok{color:var(--fah-signal)}
.fah-bad{color:#ff6b6b}
.fah-stats{display:grid;grid-template-columns:37.5% 37.5% 25%;padding-top:12px;gap:8px}
.fah-metrics>div{display:grid;grid-template-columns:62% 38%}
.fah-metrics>div span:last-child{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fah-footer{flex-shrink:0;min-height:25px;background:var(--fah-chrome);color:#000;margin:12px -8px -8px;padding:5px 8px;display:flex;justify-content:space-between;gap:12px}
.fah-footer div{display:flex;gap:13px;align-items:center}
.fah-modal-bg{position:fixed;inset:0;display:flex;justify-content:center;align-items:center;background:rgba(0,0,0,.75);z-index:1000;padding:20px}
.fah-modal{max-width:720px;width:100%;border:1px solid var(--fah-border);background:#000;color:var(--fah-fg);padding:24px;font-family:"Courier New",monospace;font-size:12px}
.fah-modal pre{white-space:pre-wrap;word-break:break-all;border:1px solid var(--fah-border);padding:10px;margin:12px 0}
.fah-modal button{border:1px solid var(--fah-fg);padding:4px 10px;margin-right:8px}
@media (max-width:900px){.fah-overview{grid-template-columns:1fr;height:auto;max-height:none}.fah-globe{height:240px}.fah-networks{height:200px}.fah-stats{grid-template-columns:1fr}}
`;
