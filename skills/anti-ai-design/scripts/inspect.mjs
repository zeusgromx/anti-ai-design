// Self-contained so Chromium can evaluate it in the test page.
export function inspect() {
  const root = document.documentElement
  const width = root.clientWidth
  const nodes = [...document.body.querySelectorAll('*')]
  const styles = new Map()
  const metrics = { sizes:new Set(), families:new Set(), radii:new Set(), gradients:0, shadows:0 }
  const evidence = []
  const copy = /\b(?:unlock (?:your|the)|elevate your|seamless(?:ly)?|game[- ]changing|revolutionary|next[- ]gen(?:eration)?|supercharge your)\b|potansiyelini keşfet|sınırları aş|bir üst seviyeye taşı/i
  const path = node => {
    const parts = []
    while (node && node !== document.body) {
      const siblings = [...node.parentElement.children].filter(el => el.localName === node.localName)
      parts.unshift(node.localName + (siblings.length > 1 ? ':nth-of-type(' + (siblings.indexOf(node)+1) + ')' : ''))
      node = node.parentElement
    }
    return 'body' + (parts.length ? ' > ' + parts.join(' > ') : '')
  }
  function add(id,node,value) {
    evidence.push({ id, selector:path(node), value })
  }
  if (root.scrollWidth > width + 1) add('overflow',document.body,(root.scrollWidth-width)+'px')
  for (const el of nodes) {
    if (!el.checkVisibility({visibilityProperty:true,opacityProperty:true})) continue
    const rect = el.getBoundingClientRect()
    if (!rect.width || !rect.height) continue
    const s = getComputedStyle(el)
    styles.set(el,s)
    const radius = parseFloat(s.borderTopLeftRadius)
    if (radius > 0) metrics.radii.add(s.borderTopLeftRadius)
    if (s.backgroundImage.includes('gradient(')) metrics.gradients++
    if (s.boxShadow !== 'none') metrics.shadows++
    const control = el.matches('button,a[href],input:not([type=hidden]),select,textarea,[role=button]')
    if (control && s.display !== 'inline') {
      if (rect.width < 24 || rect.height < 24) add('target',el,Math.round(rect.width)+' × '+Math.round(rect.height)+'px')
      if (el.scrollWidth > el.clientWidth+1 && ['hidden','clip'].includes(s.overflowX)) {
        add('clip',el,(el.scrollWidth-el.clientWidth)+'px')
      }
    }
    const direct = [...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ').trim()
    if (!direct) continue
    const size = parseFloat(s.fontSize)
    metrics.sizes.add(s.fontSize)
    metrics.families.add(s.fontFamily.split(',')[0].replace(/["']/g,'').trim().slice(0,60))
    if (size < 13 && direct.length > 5) add('small',el,s.fontSize)
    if (copy.test(direct) && !el.closest('code,pre,q,blockquote')) add('copy',el,'phrase match')
    if (el.matches('p,li') && direct.length > 80 && size > 0) {
      const line = parseFloat(s.lineHeight)
      if (Number.isFinite(line) && line/size < 1.3 && rect.height > line*1.5) {
        add('leading',el,(line/size).toFixed(2)+'×')
      }
      if (rect.width/size > 44) add('measure',el,Math.round(rect.width/size)+'em')
    }
  }
  for (const [parent] of styles) {
    const groups = new Map()
    for (const el of parent.children) {
      const s = styles.get(el)
      if (!s || !el.matches('div,article,li,section,aside') || parseFloat(s.paddingTop) < 8) continue
      if (!parseFloat(s.borderTopWidth) && s.boxShadow === 'none' && !parseFloat(s.borderTopLeftRadius)) continue
      const signature = [el.localName,s.borderTopLeftRadius,s.paddingTop,s.backgroundColor,s.borderTopWidth].join('|')
      groups.set(signature,(groups.get(signature)||0)+1)
    }
    const count = Math.max(0,...groups.values())
    if (count >= 3) add('repeat',parent,count+' siblings')
  }
  const list = set => [...set].sort((a,b)=>parseFloat(a)-parseFloat(b))
  return {
    width:innerWidth, clientWidth:width,
    inventory:{fontSizes:list(metrics.sizes),families:[...metrics.families],radii:list(metrics.radii),
      gradients:metrics.gradients,shadows:metrics.shadows},
    evidence
  }
}
