import { useNav, useData, sumFoods, dayTotals, KCAL_GOAL } from '../store.jsx'
import { Press, Stagger, Item, Track, CheckDot, Tip } from '../components/ui.jsx'
import CountUp from '../components/CountUp.jsx'
import cafe from '../assets/meal-cafe.svg'
import almoco from '../assets/meal-almoco.svg'
import lanche from '../assets/meal-lanche.svg'
import jantar from '../assets/meal-jantar.svg'
import './dieta.css'

const ICONS = { cafe, almoco, lanche, jantar }

export default function Dieta() {
  const { push, setTab, showToast, ask } = useNav()
  const { meals, setMeals, learned, learn } = useData()
  const t = dayTotals(meals)
  const left = KCAL_GOAL - t.kcal

  const toggle = (m) => {
    // can't mark as eaten a meal that has nothing in it: take the user where they can fix that
    if (!m.foods.length) return push('refeicao', { mealId: m.id })
    learn('dieta-check')
    setMeals((all) => all.map((x) => (x.id === m.id ? { ...x, done: !x.done } : x)))
  }
  const finish = () => {
    const pending = meals.filter((m) => !m.done).map((m) => m.name.toLowerCase())
    const close = () => { setTab('home'); showToast(`Dia fechado com ${t.kcal.toLocaleString('pt-BR')} kcal 🥗`) }
    if (!pending.length) return close()
    ask({
      title: 'Fechar o dia assim?',
      body: `Ainda falta marcar: ${pending.join(', ')}. Você pode voltar e registrar depois.`,
      confirm: 'Fechar o dia',
      cancel: 'Voltar',
      onConfirm: close,
    })
  }

  return (
    <div className="scroll">
      <header className="hero dieta-hero">
        <p className="eyebrow">DIETA DE HOJE</p>
        <div className="kcal-col">
          <div className="kcal-row">
            <p className="t-bold" style={{ fontSize: 32 }}><CountUp to={t.kcal} /></p>
            <p className="t-medium" style={{ fontSize: 16, color: 'rgba(255,255,255,0.8)' }}>/ {KCAL_GOAL.toLocaleString('pt-BR')} kcal</p>
          </div>
          <p className="kcal-left" style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)' }}>
            {left > 0 ? `Faltam ${left.toLocaleString('pt-BR')} kcal para a meta` : 'Meta do dia atingida 🎯'}
          </p>
          <div className="macros">
            {[[t.p, 'Proteína'], [t.c, 'Carbo'], [t.g, 'Gordura']].map(([v, l]) => (
              <div key={l} className="macro">
                <p className="t-semibold" style={{ fontSize: 15 }}>{v}g</p>
                <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.75)' }}>{l}</p>
              </div>
            ))}
          </div>
        </div>
        <Track pct={t.kcal / KCAL_GOAL} trackColor="rgba(255,255,255,0.25)" fillColor="#fff" />
      </header>

      <Stagger className="meals">
        <Item as="p" className="section-title">Refeições</Item>
        <Tip show={!learned.has('dieta-check')} onClose={() => learn('dieta-check')}>
          Marque o ✓ quando comer. Só as refeições marcadas entram na conta do dia.
        </Tip>
        {meals.map((m) => {
          const registered = m.foods.length > 0
          const kcal = sumFoods(m.foods).kcal
          return (
            <Item key={m.id}>
              <Press as="div" className="card meal" scale={0.98} onClick={() => push('refeicao', { mealId: m.id })}>
                <div className="meal-ico" style={{ background: registered ? 'rgba(158,235,170,0.5)' : 'var(--ink-06)' }}>
                  <img src={ICONS[m.icon]} width="17" height="17" alt="" />
                </div>
                <div className="meal-body">
                  <div className="texts">
                    <p className="t-semibold" style={{ fontSize: 14 }}>{m.name}</p>
                    <p style={{ fontSize: 12, color: registered ? 'var(--ink-55)' : 'var(--ink-40)' }}>
                      {registered ? m.foods.map((f) => f.name).join(', ') : 'Ainda não registrado'}
                    </p>
                  </div>
                  {registered ? (
                    <p className="t-bold nowrap" style={{ fontSize: 13, color: m.done ? 'var(--green)' : 'var(--ink-45)' }}>{kcal} kcal</p>
                  ) : (
                    <p className="t-bold nowrap" style={{ fontSize: 13, color: 'var(--orange)' }}>+ Adicionar</p>
                  )}
                </div>
                <div className="meal-check">
                  <CheckDot on={m.done} size={28} offSize={24} onClick={() => toggle(m)} aria-label={m.done ? `Desmarcar ${m.name}` : `Marcar ${m.name} como feita`} />
                </div>
              </Press>
            </Item>
          )
        })}
        <Item className="dieta-actions">
          <Press className="btn-dashed" onClick={() => push('refeicao')}>+ Adicionar refeição</Press>
          <Press className="btn-primary" onClick={finish}>Fechar o dia</Press>
        </Item>
      </Stagger>
    </div>
  )
}
