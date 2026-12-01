import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNav, useData, isExerciseDone } from '../store.jsx'
import { Press, Stagger, Item, Track, CheckDot, Tip, spring } from '../components/ui.jsx'
import chevronDown from '../assets/chevron-down.svg'
import chevronUp from '../assets/chevron-up.svg'
import plus14 from '../assets/plus-14.svg'
import './treino.css'

export function NumBox({ value, unit, onChange }) {
  return (
    <label className="numbox" onClick={(e) => e.stopPropagation()}>
      <input
        inputMode="numeric"
        value={value}
        style={{ width: `calc(${Math.max(1, String(value).length)} * 0.62em + 1px)` }}
        onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, '')) || 0)}
      />
      <span>{unit}</span>
    </label>
  )
}

function ExerciseItem({ ex, open, onToggle, update }) {
  const done = isExerciseDone(ex)
  const setSeries = (fn) => update({ ...ex, series: fn(ex.series) }, ex)
  const toggleAll = () => setSeries((s) => s.map((x) => ({ ...x, done: !done })))

  return (
    <motion.div layout transition={spring} className="card exercise" style={{ borderRadius: 14 }}>
      <Press as="div" className="top-row" scale={0.98} onClick={onToggle}>
        <CheckDot on={done} onClick={toggleAll} aria-label={done ? `Desmarcar ${ex.name}` : `Concluir ${ex.name}`} />
        <div className="texts">
          <p className="t-semibold" style={{ fontSize: 15 }}>{ex.name}</p>
          <p style={{ fontSize: 13, color: 'var(--ink-55)' }}>
            {ex.series.length} séries × {ex.reps} reps · {ex.kg}kg
          </p>
        </div>
        <Press
          className="log-btn"
          scale={0.9}
          onClick={(e) => { e.stopPropagation(); toggleAll() }}
          animate={{
            backgroundColor: done ? 'rgba(48,140,77,0.14)' : 'rgba(227,66,0,0.12)',
            color: done ? '#308c4d' : '#e34200',
          }}
        >
          {done ? 'Concluído' : 'Registrar'}
        </Press>
        <motion.span className="chev" aria-hidden animate={{ rotate: open ? 180 : 0 }} transition={spring}>
          <img src={chevronDown} width="16" height="16" alt="" style={{ opacity: open ? 0 : 1 }} />
          <img src={chevronUp} width="16" height="16" alt="" style={{ opacity: open ? 1 : 0, transform: 'rotate(180deg)' }} />
        </motion.span>
      </Press>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            style={{ overflow: 'hidden' }}
          >
            <div className="expanded">
              <div className="divider" />
              <div className="series-list">
                <AnimatePresence initial={false}>
                  {ex.series.map((s, i) => (
                    <motion.div
                      key={s.id}
                      className="series-row"
                      layout
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      <p className="label">Série {i + 1}</p>
                      <NumBox value={s.reps} unit="reps" onChange={(v) => setSeries((all) => all.map((x) => (x.id === s.id ? { ...x, reps: v } : x)))} />
                      <NumBox value={s.kg} unit="kg" onChange={(v) => setSeries((all) => all.map((x) => (x.id === s.id ? { ...x, kg: v } : x)))} />
                      <span style={{ flex: 1 }} />
                      <CheckDot
                        on={s.done}
                        size={24}
                        fontSize={11}
                        onClick={() => setSeries((all) => all.map((x) => (x.id === s.id ? { ...x, done: !x.done } : x)))}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
                <Press
                  className="add-series"
                  scale={0.97}
                  onClick={() =>
                    setSeries((all) => [...all, { id: Date.now(), reps: ex.reps, kg: ex.kg, done: false }])
                  }
                >
                  <img src={plus14} width="14" height="14" alt="" />
                  Adicionar série
                </Press>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function Treino() {
  const { push, setTab, showToast, ask } = useNav()
  const { exercises, setExercises, setStreak, setWorkouts, trainedToday, setTrainedToday, setChallenges, workoutName, learned, learn, streak } = useData()
  const [open, setOpen] = useState(null)
  const doneCount = exercises.filter(isExerciseDone).length
  const allDone = exercises.length > 0 && doneCount === exercises.length

  const update = (ex, prev) => {
    setExercises((all) => all.map((x) => (x.id === ex.id ? ex : x)))
    if (!isExerciseDone(prev) && isExerciseDone(ex)) {
      const remaining = exercises.filter((x) => x.id !== ex.id && !isExerciseDone(x)).length
      showToast(remaining ? `${ex.name} concluído 💪 Faltam ${remaining}` : 'Todos os exercícios feitos! Finalize o treino 🔥')
    }
  }
  const complete = () => {
    if (!trainedToday) {
      setStreak((s) => s + 1)
      setWorkouts((w) => w + 1)
      setChallenges((all) => all.map((c) => (c.kind === 'treino' ? { ...c, done: Math.min(c.goal, c.done + 1) } : c)))
      setTrainedToday(true)
    }
    setTab('home')
    showToast(`Treino finalizado! 🔥 ${streak + 1} dias seguidos`)
  }
  const finish = () => {
    if (trainedToday) return showToast('O treino de hoje já foi registrado ✅')
    if (doneCount === 0) return showToast('Marque ao menos um exercício antes de finalizar')
    if (!allDone) {
      return ask({
        title: 'Finalizar com exercícios pendentes?',
        body: `Você concluiu ${doneCount} de ${exercises.length} exercícios. O treino conta para a sua sequência mesmo assim.`,
        confirm: 'Finalizar mesmo assim',
        cancel: 'Continuar treinando',
        onConfirm: complete,
      })
    }
    complete()
  }

  return (
    <div className="scroll">
      <header className="hero treino-hero">
        <p className="eyebrow">TREINO DE HOJE</p>
        <p className="t-bold" style={{ fontSize: 24 }}>{workoutName}</p>
        <div className="meta">
          <span>⏱️ 42 min</span>
          <span>✅ {doneCount}/{exercises.length} exercícios</span>
        </div>
        <Track pct={exercises.length ? doneCount / exercises.length : 0} trackColor="rgba(255,255,255,0.25)" fillColor="#fff" />
      </header>

      <Stagger className="exercises">
        <Tip show={!learned.has('treino-expand')} onClose={() => learn('treino-expand')}>
          Toque em um exercício para ajustar séries, repetições e carga. O círculo marca o exercício inteiro.
        </Tip>
        {exercises.map((ex) => (
          <Item key={ex.id}>
            <ExerciseItem
              ex={ex}
              open={open === ex.id}
              onToggle={() => { learn('treino-expand'); setOpen((o) => (o === ex.id ? null : ex.id)) }}
              update={update}
            />
          </Item>
        ))}
      </Stagger>

      <div className="actions">
        <Press className="btn-dashed" onClick={() => push('cadastroTreino')}>Editar treino</Press>
        <Press
          className="btn-primary"
          onClick={finish}
          aria-disabled={trainedToday || doneCount === 0}
          animate={allDone && !trainedToday ? { scale: [1, 1.03, 1] } : { scale: 1 }}
          transition={allDone && !trainedToday ? { duration: 1.2, repeat: Infinity } : undefined}
        >
          {trainedToday ? 'Treino de hoje registrado ✓' : 'Finalizar treino'}
        </Press>
      </div>
    </div>
  )
}
