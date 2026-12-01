import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'

export const TABS = ['home', 'treino', 'dieta', 'desafios', 'perfil']
export const KCAL_GOAL = 2100

const NavCtx = createContext(null)
const DataCtx = createContext(null)
export const useNav = () => useContext(NavCtx)
export const useData = () => useContext(DataCtx)

const series = (n, reps, kg, done = 0) =>
  Array.from({ length: n }, (_, i) => ({ id: i + 1, reps, kg, done: i < done }))

const initialExercises = [
  { id: 1, name: 'Agachamento livre', sets: 4, reps: 10, kg: 40, series: series(4, 10, 40, 4) },
  { id: 2, name: 'Cadeira extensora', sets: 3, reps: 12, kg: 28, series: series(3, 12, 28, 3) },
  { id: 3, name: 'Leg press 45°', sets: 4, reps: 10, kg: 90, series: series(4, 10, 90, 1) },
  { id: 4, name: 'Cadeira flexora', sets: 3, reps: 12, kg: 24, series: series(3, 12, 24) },
  { id: 5, name: 'Elevação pélvica', sets: 3, reps: 15, kg: 30, series: series(3, 15, 30) },
]

export const EXERCISE_DB = [
  { name: 'Agachamento livre', sets: 4, reps: 10, kg: 40 },
  { name: 'Cadeira extensora', sets: 3, reps: 12, kg: 28 },
  { name: 'Leg press 45°', sets: 4, reps: 10, kg: 90 },
  { name: 'Cadeira flexora', sets: 3, reps: 12, kg: 24 },
  { name: 'Elevação pélvica', sets: 3, reps: 15, kg: 30 },
  { name: 'Stiff com halteres', sets: 3, reps: 12, kg: 16 },
  { name: 'Afundo', sets: 3, reps: 10, kg: 12 },
  { name: 'Panturrilha em pé', sets: 4, reps: 15, kg: 30 },
  { name: 'Supino reto', sets: 4, reps: 10, kg: 30 },
  { name: 'Supino inclinado', sets: 3, reps: 10, kg: 24 },
  { name: 'Crucifixo', sets: 3, reps: 12, kg: 10 },
  { name: 'Puxada frontal', sets: 4, reps: 10, kg: 35 },
  { name: 'Remada baixa', sets: 3, reps: 12, kg: 30 },
  { name: 'Desenvolvimento', sets: 3, reps: 10, kg: 14 },
  { name: 'Elevação lateral', sets: 3, reps: 12, kg: 6 },
  { name: 'Rosca direta', sets: 3, reps: 12, kg: 10 },
  { name: 'Tríceps corda', sets: 3, reps: 12, kg: 15 },
  { name: 'Abdominal', sets: 3, reps: 20, kg: 0 },
]

export const FOOD_DB = [
  { name: 'Arroz branco', portion: '150g · 1 xícara', kcal: 190, p: 4, c: 41, g: 0, icon: 'arroz' },
  { name: 'Frango grelhado', portion: '120g · 1 filé', kcal: 210, p: 32, c: 0, g: 8, icon: 'frango' },
  { name: 'Salada verde', portion: '80g · 1 pote', kcal: 35, p: 2, c: 1, g: 1, icon: 'salada' },
  { name: 'Banana', portion: '100g · 1 unidade', kcal: 89, p: 1, c: 23, g: 0, icon: 'salada' },
  { name: 'Feijão carioca', portion: '100g · 1 concha', kcal: 76, p: 5, c: 14, g: 1, icon: 'arroz' },
  { name: 'Ovo cozido', portion: '50g · 1 unidade', kcal: 78, p: 6, c: 1, g: 5, icon: 'frango' },
  { name: 'Batata-doce', portion: '150g · 1 média', kcal: 130, p: 2, c: 30, g: 0, icon: 'arroz' },
  { name: 'Aveia', portion: '30g · 3 colheres', kcal: 117, p: 4, c: 20, g: 2, icon: 'arroz' },
]
const food = (name) => FOOD_DB.find((f) => f.name === name)

// A meal keeps its foods; kcal/macros are always derived, so every screen shows the same numbers.
const initialMeals = [
  { id: 'cafe', name: 'Café da manhã', foods: [food('Ovo cozido'), food('Aveia'), food('Banana')], done: true, icon: 'cafe' },
  { id: 'almoco', name: 'Almoço', foods: [food('Frango grelhado'), food('Arroz branco'), food('Salada verde')], done: true, icon: 'almoco' },
  { id: 'lanche', name: 'Lanche', foods: [], done: false, icon: 'lanche' },
  { id: 'jantar', name: 'Jantar', foods: [], done: false, icon: 'jantar' },
]

export const sumFoods = (foods) =>
  foods.reduce((a, f) => ({ kcal: a.kcal + f.kcal, p: a.p + f.p, c: a.c + f.c, g: a.g + f.g }), { kcal: 0, p: 0, c: 0, g: 0 })
/** Totals of what was actually eaten today (meals checked as done). */
export const dayTotals = (meals) => sumFoods(meals.filter((m) => m.done).flatMap((m) => m.foods))

const initialChallenges = [
  { id: 'dieta', kind: 'dieta', title: 'Semana perfeita na dieta', done: 5, goal: 7, unit: 'dias', people: 'com Bia, Rafa +2' },
  { id: 'treino', kind: 'treino', title: 'Treinar 4x na semana', done: 2, goal: 4, unit: 'treinos', people: 'com Lu, João' },
]

const initialNotifs = [
  { id: 1, title: 'Sua fogueirinha está quase apagando! 🔥', body: 'Treine hoje pra manter seus 12 dias seguidos', time: 'há 2h', unread: true, sprite: [-291.13, -196.77] },
  { id: 2, title: 'Bora treinar? 💪', body: 'Perna e glúteo te espera hoje', time: 'há 5h', unread: true, sprite: [-158.06, -71.77] },
  { id: 3, title: 'Bia te desafiou 🏆', body: '"Treinar 4x na semana" — bora aceitar?', time: 'ontem', unread: false, sprite: [-25, -71.77] },
  { id: 4, title: 'Não esqueça da dieta 🥗', body: 'Você ainda não registrou o almoço de hoje', time: 'ontem', unread: false, sprite: [-291.13, -71.77] },
  { id: 5, title: 'Parabéns! 🎉', body: 'Você completou 30 dias seguidos no Movva', time: 'há 2 dias', unread: false, sprite: [-25, -196.77] },
  { id: 6, title: 'Sentimos sua falta!', body: 'Volte a treinar pra recuperar sua sequência', time: 'há 3 dias', unread: false, sprite: [-158.06, -196.77] },
]

const initialFriends = [
  { id: 1, initials: 'BC', name: 'Bia Costa', meta: '5 amigos em comum', color: '#e34200', status: 'add' },
  { id: 2, initials: 'RS', name: 'Rafa Souza', meta: '3 amigos em comum', color: '#308c4d', status: 'add' },
  { id: 3, initials: 'LM', name: 'Lu Martins', meta: 'Já treina com você', color: '#296bd9', status: 'added' },
  { id: 4, initials: 'JP', name: 'João Pereira', meta: '2 amigos em comum', color: '#8c59bf', status: 'add' },
  { id: 5, initials: 'CA', name: 'Carla Alves', meta: 'Convite enviado', color: '#bf7326', status: 'pending' },
]

export function AppProvider({ children }) {
  // ---------- navigation: a stack of routes; route 'tabs' hosts the 5 tab screens
  const [stack, setStack] = useState([{ name: 'login', key: 0 }])
  const [tab, setTabState] = useState('home')
  const [dir, setDir] = useState(1)
  const [tabDir, setTabDir] = useState(1)
  const keyRef = useRef(1)
  const [toast, setToast] = useState(null)
  const toastTimer = useRef()
  const [dialog, setDialog] = useState(null)

  const push = useCallback((name, params = {}) => {
    setDir(1)
    setStack((s) => [...s, { name, params, key: keyRef.current++ }])
  }, [])
  const back = useCallback(() => {
    setDir(-1)
    setStack((s) => (s.length > 1 ? s.slice(0, -1) : s))
  }, [])
  const reset = useCallback((name, d = 1) => {
    setDir(d)
    setStack([{ name, key: keyRef.current++ }])
  }, [])
  const setTab = useCallback((t) => {
    setTabState((cur) => {
      if (cur !== t) setTabDir(TABS.indexOf(t) > TABS.indexOf(cur) ? 1 : -1)
      return t
    })
    // if a pushed screen is on top, drop back to the tab shell
    setStack((s) => {
      const i = s.findIndex((r) => r.name === 'tabs')
      if (i >= 0 && i < s.length - 1) { setDir(-1); return s.slice(0, i + 1) }
      return s
    })
  }, [])
  /** showToast('msg') or showToast('msg', { label: 'Desfazer', onClick }) */
  const showToast = useCallback((msg, action) => {
    clearTimeout(toastTimer.current)
    setToast({ msg, action, id: Date.now() })
    toastTimer.current = setTimeout(() => setToast(null), action ? 4500 : 2400)
  }, [])
  const hideToast = useCallback(() => { clearTimeout(toastTimer.current); setToast(null) }, [])
  /** ask({ title, body, confirm, cancel, danger, onConfirm }) — confirmation sheet */
  const ask = useCallback((opts) => setDialog({ ...opts, id: Date.now() }), [])
  const closeDialog = useCallback(() => setDialog(null), [])

  // ---------- data
  const [exercises, setExercises] = useState(initialExercises)
  const [workoutName, setWorkoutName] = useState('Perna e glúteo')
  const [meals, setMeals] = useState(initialMeals)
  const [notifs, setNotifs] = useState(initialNotifs)
  const [friends, setFriends] = useState(initialFriends)
  const [challenges, setChallenges] = useState(initialChallenges)
  const [userName, setUserName] = useState('Ana')
  const [streak, setStreak] = useState(12)
  const [workouts, setWorkouts] = useState(48)
  const [trainedToday, setTrainedToday] = useState(false)
  // contextual tips disappear once the user has done the action they teach
  const [learned, setLearned] = useState(() => new Set())
  const learn = useCallback((k) => setLearned((s) => (s.has(k) ? s : new Set(s).add(k))), [])

  const nav = useMemo(
    () => ({ stack, top: stack[stack.length - 1], dir, tab, tabDir, push, back, reset, setTab, toast, showToast, hideToast, dialog, ask, closeDialog }),
    [stack, dir, tab, tabDir, push, back, reset, setTab, toast, showToast, hideToast, dialog, ask, closeDialog]
  )
  const data = {
    userName, setUserName, exercises, setExercises, workoutName, setWorkoutName, meals, setMeals, notifs, setNotifs, friends, setFriends,
    challenges, setChallenges, streak, setStreak, workouts, setWorkouts, trainedToday, setTrainedToday, learned, learn,
  }

  return (
    <NavCtx.Provider value={nav}>
      <DataCtx.Provider value={data}>{children}</DataCtx.Provider>
    </NavCtx.Provider>
  )
}

/**
 * First name taken from the e-mail: "ana.silva92@x.com" -> "Ana".
 * Splits on . _ - + and digits; falls back to the whole local part.
 */
export function firstNameFromEmail(email) {
  const local = String(email).trim().split('@')[0]
  const first = local.split(/[._\-+0-9]+/).find(Boolean) || local
  return first ? first.charAt(0).toLocaleUpperCase('pt-BR') + first.slice(1).toLocaleLowerCase('pt-BR') : ''
}

export const isExerciseDone = (ex) => ex.series.length > 0 && ex.series.every((s) => s.done)
