(() => {
  const form = document.querySelector('.finder')
  if (!form) return
  const [query, kind, year] = ['query','kind','year'].map(k => document.getElementById(k))
  const status = document.querySelector('.matches')
  const clean = s => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]/gu,'')
  const groups = [...document.querySelectorAll('.year')].map(el => ({
    el,
    list: [...el.querySelectorAll('article')].map(row => ({
      row, terms: clean([row.textContent, row.id, el.dataset.year].join(' '))
    }))
  }))
  const params = new URLSearchParams(location.search)
  query.value = params.get('q') || ''
  kind.value = params.get('type') || ''
  year.value = params.get('year') || ''
  if (year.selectedIndex < 0) year.value = ''
  if (kind.selectedIndex < 0) kind.value = ''
  function filter(save) {
    const words = query.value.trim().split(/\s+/).map(clean)
    let count = 0
    groups.forEach(({el,list}) => {
      let found = false
      list.forEach(({row,terms}) => {
        const match = (!year.value || el.dataset.year === year.value)
          && (!kind.value || row.dataset.kind === kind.value)
          && words.every(w => terms.includes(w))
        row.hidden = !match
        if (match) { found = true; count++ }
      })
      el.hidden = !found
    })
    status.textContent = count > 0 ? count + (count === 1 ? ' result' : ' results')
       : 'No matches. Try another keyword or reset the filters.'
    if (save) {
      const url = new URL(location.href)
      url.search = ''
      url.hash = ''
      for (const [key,val] of [['q',query.value],['type',kind.value],['year',year.value]]) {
        if (val) url.searchParams.set(key,val)
      }
      if (url.protocol !== 'file:') {
        history.replaceState(null,'',url)
      }
    }
  }
  form.hidden = false
  form.addEventListener('submit', e => e.preventDefault())
  form.addEventListener('input', () => filter(true))
  form.addEventListener('reset', () => setTimeout(() => {filter(true);query.focus()},0))
  filter(false)
})()
