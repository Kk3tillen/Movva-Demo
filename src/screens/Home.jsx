import { useNav, useData, isExerciseDone, dayTotals, KCAL_GOAL } from '../store.jsx'
import { Press, Stagger, Item, Track } from '../components/ui.jsx'
import flame from '../assets/flame.svg'
import dumbbell18 from '../assets/dumbbell-18.svg'
import salad18 from '../assets/salad-18.svg'
import salad16 from '../assets/salad-16.svg'
import dumbbell16 from '../assets/dumbbell-16.svg'
import './home.css'

export const CHALLENGE_STYLE = {
  dieta: { color: 'var(--green)' },
  treino: { color: 'var(--orange)' },
}

/** Pressable only when it actually leads somewhere. */
export function ChallengeCard({ challenge, icon, trackColor, onClick }) {
  const { title, done, goal, unit, people, kind } = challenge
  const color = CHALLENGE_STYLE[kind].color
  const body = (
    <>
      <div className="head">
        <div className="title-group">
          <img src={icon} width="16" height="16" alt="" />
          <p className="t-semibold">{title}</p>
        </div>
        <p className="t-bold nowrap" style={{ color, fontSize: 13 }}>{done}/{goal} {unit}</p>
      </div>
      <p className="people">{people}</p>
      <Track pct={done / goal} trackColor={trackColor} fillColor={color} delay={0.45} />
    </>
  )
  return onClick
    ? <Press as="div" className="card challenge" scale={0.98} onClick={onClick}>{body}</Press>
    : <div className="card challenge">{body}</div>
}

/** Subtitle that reacts to how the day is going. */
function greeting({ trained, left, kcalPct }) {
  if (trained && kcalPct >= 90) return 'Dia completo! Você mandou muito bem 🎉'
  if (trained) return 'Treino feito ✅ Agora é cuidar da alimentação'
  if (left === 0) return 'Tudo pronto! Só falta finalizar o treino'
  if (left <= 2) return `Só faltam ${left} exercício${left > 1 ? 's' : ''}, quase lá!`
  return 'Vamos manter o ritmo hoje?'
}

export default function Home() {
  const { push, setTab } = useNav()
  const { userName, exercises, streak, meals, challenges, trainedToday, workoutName } = useData()
  const left = exercises.filter((e) => !isExerciseDone(e)).length
  const kcal = dayTotals(meals).kcal
  const dietPct = Math.round((kcal / KCAL_GOAL) * 100)
  const icons = { dieta: salad16, treino: dumbbell16 }
  const status = trainedToday
    ? { label: 'Concluído', bg: 'rgba(48,140,77,0.14)', color: 'var(--green)' }
    : left === exercises.length
      ? { label: 'Pendente', bg: 'rgba(227,66,0,0.12)', color: 'var(--orange)' }
      : { label: `${exercises.length - left}/${exercises.length}`, bg: 'rgba(227,66,0,0.12)', color: 'var(--orange)' }

  return (
    <div className="scroll">
      <header className="hero home-hero">
        <div className="greeting">
          <p className="t-bold" style={{ fontSize: 24 }}>Olá, {userName}</p>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.85)' }}>
            {greeting({ trained: trainedToday, left, kcalPct: dietPct })}
          </p>
        </div>
        <Press className="streak" onClick={() => push('notificacoes')} aria-label={`${streak} dias seguidos. Ver notificações`}>
          <img className="flame" src={flame} width="18" height="18" alt="" />
          <span className="t-semibold">{streak} dias seguidos</span>
        </Press>
      </header>

      <Stagger className="section">
        <Item as="p" className="section-title">Hoje</Item>
        <Item>
          <Press as="div" className="card summary" scale={0.98} onClick={() => setTab('treino')}>
            <div className="ico" style={{ background: 'rgba(158,235,170,0.5)' }}>
              <img src={dumbbell18} width="18" height="18" alt="" />
            </div>
            <div className="texts">
              <p className="t-semibold" style={{ fontSize: 15 }}>Treino de hoje</p>
              <p style={{ fontSize: 13, color: 'var(--ink-60)' }}>{workoutName}</p>
            </div>
            <span className="pill" style={{ background: status.bg, color: status.color }}>{status.label}</span>
          </Press>
        </Item>
        <Item>
          <Press as="div" className="card summary" scale={0.98} onClick={() => setTab('dieta')}>
            <div className="ico" style={{ background: 'rgba(158,235,170,0.8)' }}>
              <img src={salad18} width="18" height="18" alt="" />
            </div>
            <div className="texts">
              <p className="t-semibold" style={{ fontSize: 15 }}>Dieta de hoje</p>
              <p style={{ fontSize: 13, color: 'var(--ink-60)' }}>{kcal.toLocaleString('pt-BR')} / {KCAL_GOAL.toLocaleString('pt-BR')} kcal</p>
            </div>
            <span className="pill" style={{ background: 'rgba(48,140,77,0.14)', color: 'var(--green)' }}>{dietPct}%</span>
          </Press>
        </Item>

        <Item className="title-row" style={{ marginTop: 16 }}>
          <p className="section-title">Desafios com amigos</p>
          <Press className="t-semibold" style={{ color: 'var(--orange)', fontSize: 13 }} onClick={() => setTab('desafios')}>
            Ver todos
          </Press>
        </Item>
        {challenges.map((c) => (
          <Item key={c.id}>
            <ChallengeCard challenge={c} icon={icons[c.kind]} trackColor="var(--ink-08)" onClick={() => setTab('desafios')} />
          </Item>
        ))}
      </Stagger>

      <div className="quick">
        <Press className="quick-btn" style={{ background: 'var(--orange)', color: 'var(--white)' }} onClick={() => push('registrarTreino')}>
          + Registrar treino
        </Press>
        <Press className="quick-btn" style={{ background: 'var(--mint)', color: 'var(--green)' }} onClick={() => push('refeicao')}>
          + Registrar refeição
        </Press>
      </div>
    </div>
  )
}
