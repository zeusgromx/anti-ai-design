import { serve } from './serve.mjs'
import { options,run } from '../skills/anti-ai-design/scripts/audit.mjs'
import assert from 'node:assert/strict'

const site = await serve()
try {
  for (const mode of ['before','after']) {
    const args = [site.url+'/?lang=en&view='+mode,'--out','docs/reports/'+mode]
    if (mode==='after') args.push('--baseline','docs/reports/before/report.json')
    const {pages,deltas} = await run(options(args))
    for (const page of pages) {
      const signals = page.evidence.map(e=>e.id)
      console.log(mode,page.width,signals)
      assert.equal(signals.includes('overflow'),false)
      assert.equal(signals.includes('repeat'),mode==='before')
      assert.equal(signals.includes('copy'),mode==='before')
      if (mode==='after') {
        assert.equal(page.baselineImage,'before-'+page.width+'.jpg')
        assert.equal(signals.includes('target'),false)
      }
    }
    if (mode==='after') assert.ok(deltas.every(ds=>ds.some(d=>d.id==='repeat' && d.before===1 && d.after===0)))
  }
} finally { site.close() }
