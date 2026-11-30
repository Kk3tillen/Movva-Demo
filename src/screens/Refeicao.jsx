import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useNav, useData, FOOD_DB, sumFoods } from '../store.jsx'
import { Press, TopBar, Chips, Empty, Tip } from '../components/ui.jsx'
import CountUp from '../components/CountUp.jsx'
import search from '../assets/search.svg'
import close13 from '../assets/close-13.svg'
import arroz from '../assets/food-arroz.svg'
import frango from '../assets/food-frango.svg'
import salada from '../assets/food-salada.svg'
import './forms.css'

const ICONS = { arroz, frango, salada }

/**
 * One screen for registering and editing: each meal chip keeps its own draft,
 * so switching chips never loses what was typed.
 */
export default function Refeicao({ mealId }) {
  const { back, showToast, ask } = useNav()
  const { meals, setMeals, learned, learn } = useData()
  const firstEmpty = meals.find((m) => !m.foods.length)?.id ?? meals[0].id
  const [which, setWhich] = useState(mealId ?? firstEmpty)
  const [drafts, setDrafts] = useState(() => Object.fromEntries(meals.map((m) => [m.id, m.foods.map((f, i) => ({ ...f, id: `${m.id}-${i}` }))])))
  const [q, setQ] = useState('')

  const meal = meals.find((m) => m.id === which)
  const foods = drafts[which]
  const setFoods = (fn) => setDrafts((d) => ({ ...d, [which]: fn(d[which]) }))
  const total = sumFoods(foods)
  const editing = meal.foods.length > 0
  const dirty = meals.some((m) => drafts[m.id].map((f) => f.name).join() !== m.foods.map((f) => f.name).join())

  const term = q.trim().toLowerCase()
  const matches = term ? FOOD_DB.filter((f) => f.name.toLowerCase().includes(term) && !foods.some((x) => x.name === f.name)) : []

  const add = (f) => { setFoods((s) => [...s, { ...f, id: Date.now() }]); setQ(''); learn('refeicao-busca') }
  const remove = (f) => {
    const snapshot = foods
    setFoods((s) => s.filter((x) => x.id !== f.id))
    showToast(`${f.name} removido`, { label: 'Desfazer', onClick: () => setDrafts((d) => ({ ...d, [which]: snapshot })) })
  }
  const save = () => {
    if (!foods.length) return showToast('Adicione pelo menos um alimento para salvar')
    setMeals((all) => all.map((m) => (m.id === which ? { ...m, foods: foods.map(({ id, ...f }) => f), done: true } : m)))
    back()
    showToast(`${meal.name} salvo · ${total.kcal} kcal ✅`)
  }
  const leave = () => {
    if (!dirty) return back()
    ask({ title: 'Sair sem salvar?', body: 'Os alimentos que você adicionou serão perdidos.', confirm: 'Sair sem salvar', cancel: 'Continuar', danger: true, onConfirm: back })
  }

  return (
    <>
      <TopBar title={editing ? 'Editar refeição' : 'Registrar refeição'} onBack={leave} />
      <div className="scroll">
        <div className="form" style={{ paddingTop: 20, paddingBottom: 4 }}>
          <div className="field">
            <p className="field-label">Refeição</p>
            <Chips id="meal" options={meals.map((m) => m.name)} value={meal.name} onChange={(n) => setWhich(meals.find((m) => m.name === n).id)} />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="food-search">Adicionar alimento</label>
            <label className="input-box" style={{ padding: '12px 14px' }}>
              <img src={search} width="18" height="18" alt="" />
              <input id="food-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ex: arroz, frango, banana..." style={{ fontSize: 15 }} />
              {q && <Press className="tip-close" scale={0.8} onClick={() => setQ('')} aria-label="Limpar busca">✕</Press>}
            </label>
            <Tip show={!learned.has('refeicao-busca') && !q}>Digite o nome de um alimento e toque na sugestão para incluir.</Tip>
            <AnimatePresence>
              {matches.length > 0 && (
                <motion.div
                  className="suggestions"
                  initial={{ opacity: 0, y: -6, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: -6, height: 0 }}
                >
                  {matches.map((f) => (
                    <Press as="div" key={f.name} className="suggestion" scale={0.98} onClick={() => add(f)}>
                      <span className="t-medium">+ {f.name}</span>
                      <span style={{ color: 'var(--green)', fontWeight: 700, fontSize: 13 }}>{f.kcal} kcal</span>
                    </Press>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
            {term && !matches.length && (
              <p style={{ fontSize: 13, color: 'var(--ink-55)' }}>
                Nenhum alimento encontrado para “{q.trim()}”. Tente outro nome, como “arroz” ou “ovo”.
              </p>
            )}
          </div>
        </div>

        <div className="list-wrap" style={{ paddingTop: 24, paddingBottom: 16 }}>
          <p className="t-bold" style={{ fontSize: 15 }}>Adicionados ({foods.length})</p>
          <AnimatePresence initial={false}>
            {foods.map((f) => (
              <motion.div
                key={f.id}
                layout
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 80, height: 0, marginTop: -10, transition: { duration: 0.25 } }}
              >
                <div className="card food-row">
                  <div className="food-ico">
                    <img src={ICONS[f.icon]} width="19" height="19" alt="" />
                  </div>
                  <div className="texts">
                    <p className="t-semibold" style={{ fontSize: 14 }}>{f.name}</p>
                    <p style={{ fontSize: 12, color: 'var(--ink-55)' }}>{f.portion}</p>
                  </div>
                  <p className="t-bold nowrap" style={{ fontSize: 13, color: 'var(--green)' }}>{f.kcal} kcal</p>
                  <Press className="remove" style={{ width: 26, height: 26 }} scale={0.8} onClick={() => remove(f)} aria-label={`Remover ${f.name}`}>
                    <img src={close13} width="13" height="13" alt="" />
                  </Press>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {!foods.length && <Empty emoji="🍽️" title={`Nada no ${meal.name.toLowerCase()} ainda`} body="Use a busca acima para incluir alimentos" />}
        </div>
      </div>

      <div style={{ padding: '16px 20px 8px', flexShrink: 0 }}>
        <div className="summary-card">
          <div>
            <p className="t-semibold" style={{ fontSize: 12, color: 'var(--ink-60)' }}>Total da refeição</p>
            <p className="t-bold" style={{ fontSize: 20, color: 'var(--green)' }}>
              <CountUp to={total.kcal} duration={0.5} delay={0} /> kcal
            </p>
          </div>
          <div className="macros-right">
            {[[total.p, 'Proteína'], [total.c, 'Carbo'], [total.g, 'Gordura']].map(([v, l]) => (
              <div key={l} className="macro">
                <p className="t-semibold" style={{ fontSize: 14 }}>{v}g</p>
                <p style={{ fontSize: 10, color: 'var(--ink-50)' }}>{l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="footer">
        <Press className="btn-primary" onClick={save} aria-disabled={!foods.length}>Salvar refeição</Press>
      </div>
    </>
  )
}
