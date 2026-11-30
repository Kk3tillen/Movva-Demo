import { useState } from 'react'
import { AnimatePresence, Reorder, useDragControls, motion } from 'framer-motion'
import { useNav, useData } from '../store.jsx'
import { Press, TopBar, Chips, Empty, FieldError } from '../components/ui.jsx'
import close14 from '../assets/close-14.svg'
import plus16 from '../assets/plus-16.svg'
import './forms.css'

const POOL = [
  { name: 'Agachamento livre', sets: 4, reps: 10, kg: 40 },
  { name: 'Cadeira extensora', sets: 3, reps: 12, kg: 28 },
  { name: 'Leg press 45°', sets: 4, reps: 10, kg: 90 },
  { name: 'Cadeira flexora', sets: 3, reps: 12, kg: 24 },
  { name: 'Elevação pélvica', sets: 3, reps: 15, kg: 30 },
  { name: 'Stiff com halteres', sets: 3, reps: 12, kg: 16 },
  { name: 'Afundo', sets: 3, reps: 10, kg: 12 },
  { name: 'Panturrilha em pé', sets: 4, reps: 15, kg: 30 },
]
const desc = (it) => `${it.sets} séries × ${it.reps} reps · ${it.kg}kg`

function Row({ item, onRemove }) {
  const controls = useDragControls()
  return (
    <Reorder.Item
      value={item}
      dragListener={false}
      dragControls={controls}
      className="card form-row"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, x: -60, transition: { duration: 0.2 } }}
      whileDrag={{ scale: 1.03, boxShadow: '0 12px 28px rgba(0,0,0,0.15)' }}
      style={{ borderRadius: 14 }}
    >
      <span className="handle" onPointerDown={(e) => controls.start(e)} aria-label="Arrastar para reordenar">⠿</span>
      <div className="texts">
        <p className="t-semibold" style={{ fontSize: 14 }}>{item.name}</p>
        <p style={{ fontSize: 12, color: 'var(--ink-55)' }}>{desc(item)}</p>
      </div>
      <Press className="remove" scale={0.8} onClick={onRemove} aria-label={`Remover ${item.name}`}>
        <img src={close14} width="14" height="14" alt="" />
      </Press>
    </Reorder.Item>
  )
}

export default function CadastroTreino() {
  const { back, showToast, ask } = useNav()
  const { exercises, setExercises, workoutName, setWorkoutName } = useData()
  const [name, setName] = useState(workoutName)
  const [group, setGroup] = useState('Perna')
  const [items, setItems] = useState(() => exercises.map((e) => ({ id: e.id, name: e.name, sets: e.series.length, reps: e.reps, kg: e.kg })))
  const [tried, setTried] = useState(false)
  const nameError = tried && !name.trim() ? 'Dê um nome para o treino' : null
  const dirty = name !== workoutName || items.length !== exercises.length || items.some((it, i) => it.id !== exercises[i]?.id)

  const save = () => {
    setTried(true)
    if (!name.trim()) return
    if (!items.length) return showToast('Adicione pelo menos um exercício')
    // keep progress of exercises that stay in the workout
    setExercises(items.map((it) => exercises.find((e) => e.id === it.id) || {
      id: it.id, name: it.name, sets: it.sets, reps: it.reps, kg: it.kg,
      series: Array.from({ length: it.sets }, (_, i) => ({ id: i + 1, reps: it.reps, kg: it.kg, done: false })),
    }))
    setWorkoutName(name.trim())
    back()
    showToast(`Treino "${name.trim()}" salvo 💪`)
  }
  const leave = () => {
    if (!dirty) return back()
    ask({ title: 'Descartar alterações?', body: 'As mudanças neste treino ainda não foram salvas.', confirm: 'Descartar', cancel: 'Continuar editando', danger: true, onConfirm: back })
  }
  const add = () => {
    const next = POOL.find((p) => !items.some((i) => i.name === p.name))
    if (!next) return showToast('Todos os exercícios sugeridos já estão no treino')
    setItems((s) => [...s, { ...next, id: Date.now() }])
  }
  const remove = (it) => {
    const snapshot = items
    setItems((s) => s.filter((x) => x.id !== it.id))
    showToast(`${it.name} removido`, { label: 'Desfazer', onClick: () => setItems(snapshot) })
  }

  return (
    <>
      <TopBar title="Editar treino" onBack={leave} />
      <div className="scroll">
        <div className="form">
          <div className="field">
            <label className="field-label" htmlFor="treino-nome">Nome do treino</label>
            <label className={`input-box${nameError ? ' invalid' : ''}`} style={{ padding: '14px 16px' }}>
              <input id="treino-nome" value={name} onChange={(e) => setName(e.target.value)} style={{ fontSize: 15 }} placeholder="Ex: Perna e glúteo" />
            </label>
            <FieldError>{nameError}</FieldError>
          </div>
          <div className="field">
            <p className="field-label">Grupo muscular</p>
            <Chips id="grupo" options={['Peito', 'Costas', 'Perna', 'Ombro', 'Braço']} value={group} onChange={setGroup} />
          </div>
        </div>

        <div className="list-wrap">
          <p className="t-bold" style={{ fontSize: 15 }}>
            Exercícios (<motion.span key={items.length} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} style={{ display: 'inline-block' }}>{items.length}</motion.span>)
          </p>
          {items.length > 1 && <p style={{ fontSize: 12, color: 'var(--ink-50)' }}>Arraste pelo ⠿ para mudar a ordem</p>}
          <Reorder.Group axis="y" values={items} onReorder={setItems} className="reorder">
            <AnimatePresence initial={false}>
              {items.map((it) => (
                <Row key={it.id} item={it} onRemove={() => remove(it)} />
              ))}
            </AnimatePresence>
          </Reorder.Group>
          {!items.length && <Empty emoji="🏋️" title="Nenhum exercício ainda" body="Toque em “Adicionar exercício” para montar seu treino" />}
        </div>

        <div style={{ padding: '16px 20px 28px' }}>
          <Press className="btn-dashed" onClick={add}>
            <img src={plus16} width="16" height="16" alt="" />
            Adicionar exercício
          </Press>
        </div>
      </div>
      <div className="footer">
        <Press className="btn-primary" onClick={save} aria-disabled={!items.length}>Salvar treino</Press>
      </div>
    </>
  )
}
