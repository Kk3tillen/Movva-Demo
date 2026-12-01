import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useNav, useData, EXERCISE_DB } from '../store.jsx'
import { Press, TopBar, Chips, Empty, Tip, FieldError } from '../components/ui.jsx'
import { NumBox } from './Treino.jsx'
import search from '../assets/search.svg'
import close13 from '../assets/close-13.svg'
import './forms.css'

const TYPES = ['Musculação', 'Corrida', 'Funcional', 'Outro']

/** Log a workout that was done: name, duration and the exercises with series × reps × kg. */
export default function RegistrarTreino() {
  const { back, showToast, ask, setTab } = useNav()
  const {
    exercises, workoutName, trainedToday, setTrainedToday, setStreak, setWorkouts, setChallenges, streak, learned, learn,
  } = useData()
  const [name, setName] = useState('')
  const [type, setType] = useState('Musculação')
  const [minutes, setMinutes] = useState(45)
  const [items, setItems] = useState([])
  const [q, setQ] = useState('')
  const [tried, setTried] = useState(false)

  const nameError = tried && !name.trim() ? 'Dê um nome para o treino' : null
  const dirty = name.trim() !== '' || items.length > 0

  const term = q.trim().toLowerCase()
  const matches = term
    ? EXERCISE_DB.filter((e) => e.name.toLowerCase().includes(term) && !items.some((x) => x.name === e.name))
    : []
  const exact = EXERCISE_DB.some((e) => e.name.toLowerCase() === term) || items.some((x) => x.name.toLowerCase() === term)

  const add = (e) => {
    setItems((s) => [...s, { id: Date.now(), name: e.name, sets: e.sets, reps: e.reps, kg: e.kg }])
    setQ('')
    learn('registrar-treino-busca')
  }
  const addCustom = () => add({ name: q.trim(), sets: 3, reps: 10, kg: 0 })
  const change = (id, patch) => setItems((s) => s.map((x) => (x.id === id ? { ...x, ...patch } : x)))
  const remove = (it) => {
    const snapshot = items
    setItems((s) => s.filter((x) => x.id !== it.id))
    showToast(`${it.name} removido`, { label: 'Desfazer', onClick: () => setItems(snapshot) })
  }
  const useToday = () => {
    setName(workoutName)
    setType('Musculação')
    setItems(exercises.map((e, i) => ({ id: Date.now() + i, name: e.name, sets: e.series.length, reps: e.reps, kg: e.kg })))
  }

  const save = () => {
    setTried(true)
    if (!name.trim()) return
    if (type === 'Musculação' && !items.length) return showToast('Adicione pelo menos um exercício')
    if (!minutes) return showToast('Informe a duração do treino')
    setWorkouts((w) => w + 1)
    setChallenges((all) => all.map((c) => (c.kind === 'treino' ? { ...c, done: Math.min(c.goal, c.done + 1) } : c)))
    if (!trainedToday) {
      setStreak((s) => s + 1)
      setTrainedToday(true)
    }
    setTab('home')
    showToast(trainedToday
      ? `Treino "${name.trim()}" registrado 💪`
      : `Treino registrado! 🔥 ${streak + 1} dias seguidos`)
  }
  const leave = () => {
    if (!dirty) return back()
    ask({ title: 'Sair sem salvar?', body: 'O treino que você está registrando será perdido.', confirm: 'Sair sem salvar', cancel: 'Continuar', danger: true, onConfirm: back })
  }

  return (
    <>
      <TopBar title="Registrar treino" onBack={leave} />
      <div className="scroll">
        <div className="form" style={{ paddingBottom: 4 }}>
          {exercises.length > 0 && !items.length && (
            <Press className="btn-dashed" onClick={useToday}>
              Usar treino de hoje · {workoutName}
            </Press>
          )}
          <div className="field">
            <label className="field-label" htmlFor="reg-treino-nome">Nome do treino</label>
            <label className={`input-box${nameError ? ' invalid' : ''}`} style={{ padding: '14px 16px' }}>
              <input id="reg-treino-nome" value={name} onChange={(e) => setName(e.target.value)} style={{ fontSize: 15 }} placeholder="Ex: Peito e tríceps" />
            </label>
            <FieldError>{nameError}</FieldError>
          </div>
          <div className="field">
            <p className="field-label">Tipo</p>
            <Chips id="reg-tipo" options={TYPES} value={type} onChange={setType} />
          </div>
          <div className="field">
            <p className="field-label">Duração</p>
            <div style={{ display: 'flex' }}>
              <NumBox value={minutes} unit="min" onChange={setMinutes} />
            </div>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="exercise-search">Adicionar exercício</label>
            <label className="input-box" style={{ padding: '12px 14px' }}>
              <img src={search} width="18" height="18" alt="" />
              <input
                id="exercise-search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && term && !exact) addCustom() }}
                placeholder="Ex: supino, agachamento..."
                style={{ fontSize: 15 }}
              />
              {q && <Press className="tip-close" scale={0.8} onClick={() => setQ('')} aria-label="Limpar busca">✕</Press>}
            </label>
            <Tip show={!learned.has('registrar-treino-busca') && !q}>
              Digite o nome de um exercício e toque na sugestão. Não achou? Toque em “Adicionar” para criar o seu.
            </Tip>
            <AnimatePresence>
              {term && (matches.length > 0 || !exact) && (
                <motion.div
                  className="suggestions"
                  initial={{ opacity: 0, y: -6, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: -6, height: 0 }}
                >
                  {matches.map((e) => (
                    <Press as="div" key={e.name} className="suggestion" scale={0.98} onClick={() => add(e)}>
                      <span className="t-medium">+ {e.name}</span>
                      <span style={{ color: 'var(--ink-55)', fontSize: 13 }}>{e.sets}×{e.reps}</span>
                    </Press>
                  ))}
                  {!exact && (
                    <Press as="div" className="suggestion" scale={0.98} onClick={addCustom}>
                      <span className="t-medium" style={{ color: 'var(--orange)' }}>+ Adicionar “{q.trim()}”</span>
                    </Press>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="list-wrap" style={{ paddingTop: 24, paddingBottom: 16 }}>
          <p className="t-bold" style={{ fontSize: 15 }}>Exercícios ({items.length})</p>
          <AnimatePresence initial={false}>
            {items.map((it) => (
              <motion.div
                key={it.id}
                layout
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 80, height: 0, marginTop: -10, transition: { duration: 0.25 } }}
              >
                <div className="card reg-row">
                  <div className="reg-head">
                    <p className="t-semibold" style={{ fontSize: 14, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {it.name}
                    </p>
                    <Press className="remove" style={{ width: 26, height: 26 }} scale={0.8} onClick={() => remove(it)} aria-label={`Remover ${it.name}`}>
                      <img src={close13} width="13" height="13" alt="" />
                    </Press>
                  </div>
                  <div className="reg-nums">
                    <NumBox value={it.sets} unit="séries" onChange={(v) => change(it.id, { sets: v })} />
                    <NumBox value={it.reps} unit="reps" onChange={(v) => change(it.id, { reps: v })} />
                    <NumBox value={it.kg} unit="kg" onChange={(v) => change(it.id, { kg: v })} />
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {!items.length && (
            <Empty emoji="🏋️" title="Nenhum exercício ainda" body="Use a busca acima para adicionar os exercícios que você fez" />
          )}
        </div>
      </div>

      <div className="footer">
        <Press className="btn-primary" onClick={save} aria-disabled={!name.trim() || (type === 'Musculação' && !items.length)}>
          Registrar treino
        </Press>
      </div>
    </>
  )
}
