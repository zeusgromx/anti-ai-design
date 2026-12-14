import { locales } from './locales.js'

const $ = selector => document.querySelector(selector)
const url = new URL(location.href)
let code = url.searchParams.get('lang') || navigator.language.split('-')[0]
if (!Object.hasOwn(locales,code)) code = 'en'
let mode = url.searchParams.get('view') === 'before' ? 'before' : 'after'
let inBag = false
let timer
for (const [id,t] of Object.entries(locales)) $('#language').add(new Option(t.name,id))

function render() {
  clearTimeout(timer)
  const t = locales[code]
  document.documentElement.lang = code
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr'
  document.title = 'Anti AI Design — '+t.title
  document.body.dataset.view = mode
  $('#language').value = code
  document.querySelectorAll('[data-i]').forEach(node=>{node.textContent=t[node.dataset.i]})
  document.querySelectorAll('[data-mode]').forEach(node=>{
    node.setAttribute('aria-pressed',String(node.dataset.mode===mode))
  })
  $('#chair').alt = [t.kind,'Forma 01',t.red,t.wood].join(' · ')
  $('h1').textContent = mode==='before' ? t.headline : 'Forma 01'
  $('#action').textContent = inBag ? t.added+' · '+t.remove : t.add
  $('#action').setAttribute('aria-pressed',String(inBag))
  $('#report').href = 'reports/'+mode+'/index.html'
  url.searchParams.set('lang',code)
  url.searchParams.set('view',mode)
  url.hash = location.hash
  history.replaceState(null,'',url)
}

$('#language').onchange = e => {code=e.target.value; render()}
document.querySelectorAll('[data-mode]').forEach(node=>{
  node.onclick = () => {mode=node.dataset.mode; render()}
})
$('#action').onclick = () => {inBag=!inBag; render()}
$('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('code').textContent)
    $('#copy').textContent = locales[code].copied
    clearTimeout(timer)
    timer = setTimeout(()=>{ $('#copy').textContent=locales[code].copy },1800)
  } catch {
    getSelection().selectAllChildren($('code'))
  }
}
render()
