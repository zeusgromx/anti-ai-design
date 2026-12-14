export const rules = {
  overflow:['Horizontal overflow','Locate the widest child. Test wrapping before changing the page overflow.'],
  clip:['Clipped control','Check the full translated label, icon and focus ring.'],
  target:['Compact target','Check hit area, neighboring controls and keyboard access.'],
  small:['Small text','Inspect legibility at normal size and at 200% zoom.'],
  copy:['Interchangeable wording','Replace vague promises with a verified detail when appropriate.'],
  leading:['Tight body lines','Check collisions and breathing room in multiline text.'],
  measure:['Wide text block','Check actual line length and reading rhythm.'],
  repeat:['Repeated panels','Keep comparable objects together. Give different decisions distinct visual weight.']
}

export function compare(current,prior) {
  if (!prior) return null
  if (prior.version !== 1 || !Array.isArray(prior.pages) ||
      prior.pages.map(p=>p.width).join() !== current.pages.map(p=>p.width).join()) {
    throw Error('Use report.json with the same viewport widths in the same order.')
  }
  return current.pages.map((page,i) => {
    const totals = []
    for (const id of Object.keys(rules)) {
      const count = p => p.evidence.filter(e => e.id === id).length
      const before = count(prior.pages[i])
      const after = count(page)
      if (before || after) totals.push({id,before,after})
    }
    return totals
  })
}

export const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")

function screenshot(file,label) {
  return `<a href="${esc(file)}"><strong>${label} ↗</strong><img src="${esc(file)}" alt="${label} viewport"></a>`
}

export function html({pages,deltas}) {
  return `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'">
<title>Design review · Anti AI Design</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f6f5ee;color:#171815;font:16px/1.55 system-ui}
main,header{max-width:1180px;margin:auto;padding:32px 5%}header{background:#d7fc39;font-weight:700}
h1{font-size:clamp(38px,6vw,82px);line-height:1;letter-spacing:-.06em;margin:16px 0}
section{border-top:2px solid;margin-top:42px}article{display:grid;grid-template-columns:1fr 1fr;gap:32px}
img{max-width:100%;border:1px solid #ccc}a{color:inherit}code{display:block;overflow-wrap:anywhere;font-size:13px}
ul{list-style:none;padding:0;margin:0}li{border-bottom:1px solid #ccc;padding:12px 0}li:first-child{padding-top:0}
small{display:block;color:#51534b;font-size:14px}p{overflow-wrap:anywhere}article>*{min-width:0}
article a{display:flex;flex-direction:column;gap:10px;align-items:flex-start;text-decoration:none}
article a:hover strong{text-decoration:underline}article a img{align-self:center}
.paired ul{grid-column:1/-1}h2{margin-bottom:0}nav{display:flex;gap:14px}
@media(max-width:700px){article{grid-template-columns:1fr}}
</style><header>✳ &nbsp; Anti AI Design</header><main><h1>Design review.</h1>
<p>Inspect each signal against the task. Counts describe occurrences and cannot determine who made the page.</p>
<nav>${pages.map(p=>'<a href="#w'+p.width+'">'+p.width+' px ↓</a>').join('')}</nav>
${pages.map((p,i)=>`<section id="w${p.width}"><h2>${p.width} px</h2>
<p>Font sizes · ${esc(p.inventory.fontSizes.join(', ') || '—')}<br>Families · ${esc(p.inventory.families.join(', ') || '—')}
<br>Corner radii · ${esc(p.inventory.radii.join(', ') || '—')} · Gradients ${p.inventory.gradients} · Shadows ${p.inventory.shadows}</p>
${deltas ? '<p><b>Baseline → Current</b><br>'+deltas[i].map(d=>rules[d.id][0]+' '+d.before+' → '+d.after).join(' · ')+'</p>' : ''}
<article class="${p.baselineImage ? 'paired' : ''}">
${p.baselineImage ? screenshot(p.baselineImage,'Before') : ''}
${screenshot(p.width+'.jpg',p.baselineImage ? 'After' : 'Current')}
<ul>${p.evidence.map(e=>`<li><b>${rules[e.id][0]}</b> · ${esc(e.value)}
<code>${esc(e.selector)}</code><small>${rules[e.id][1]}</small></li>`).join('') || '<li>No signals from these checks. Inspect the screenshot manually.</li>'}</ul></article></section>`).join('')}</main></html>`
}
