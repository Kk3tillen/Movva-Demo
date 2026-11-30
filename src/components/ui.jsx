import { motion, AnimatePresence } from 'framer-motion'
import { useNav } from '../store.jsx'
import arrowLeft from '../assets/arrow-left.svg'

export const spring = { type: 'spring', stiffness: 520, damping: 32 }

/** Any tappable element: scales down while pressed. */
export function Press({ as = 'button', className = '', scale = 0.96, children, ...rest }) {
  const Comp = motion[as]
  return (
    <Comp
      className={className}
      whileTap={{ scale, opacity: 0.92 }}
      transition={spring}
      type={as === 'button' ? 'button' : undefined}
      {...rest}
    >
      {children}
    </Comp>
  )
}

/** Container whose direct <Item> children enter one after another. */
export function Stagger({ className, children, delay = 0.05, as = 'div', style }) {
  const Comp = motion[as]
  return (
    <Comp
      className={className}
      style={style}
      initial="hidden"
      animate="show"
      variants={{ show: { transition: { staggerChildren: delay, delayChildren: 0.12 } } }}
    >
      {children}
    </Comp>
  )
}
export const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 380, damping: 30 } },
}
export function Item({ as = 'div', children, ...rest }) {
  const Comp = motion[as]
  return <Comp variants={itemVariants} {...rest}>{children}</Comp>
}

/** Progress track whose fill grows in from zero. */
export function Track({ pct, trackColor, fillColor, delay = 0.25 }) {
  return (
    <div className="track" style={{ background: trackColor }}>
      <motion.div
        className="fill"
        style={{ background: fillColor }}
        initial={{ width: 0 }}
        animate={{ width: `${Math.max(0, Math.min(1, pct)) * 100}%` }}
        transition={{ type: 'spring', stiffness: 120, damping: 22, delay }}
      />
    </div>
  )
}

/** Same top bar on every pushed screen: back · title · optional text action. */
export function TopBar({ title, action, onAction, onBack }) {
  const { back } = useNav()
  return (
    <div className="topbar">
      <Press className="icon-btn" onClick={onBack || back} scale={0.8} aria-label="Voltar">
        <img src={arrowLeft} width="22" height="22" alt="" />
      </Press>
      <p className="title">{title}</p>
      <div className="topbar-side">
        {action && (
          <Press className="action nowrap" onClick={onAction}>
            {action}
          </Press>
        )}
      </div>
    </div>
  )
}

/** Contextual tip: shown until the user performs the action it teaches. */
export function Tip({ show, children, onClose }) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          className="tip"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 34 }}
        >
          <div className="tip-inner">
            <span aria-hidden>💡</span>
            <p>{children}</p>
            {onClose && (
              <Press className="tip-close" scale={0.8} onClick={onClose} aria-label="Fechar dica">✕</Press>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** Friendly message when a list or search has nothing to show. */
export function Empty({ emoji = '🔍', title, body }) {
  return (
    <motion.div className="empty" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <span style={{ fontSize: 28 }}>{emoji}</span>
      <p className="t-semibold" style={{ fontSize: 14 }}>{title}</p>
      {body && <p style={{ fontSize: 13, color: 'var(--ink-55)' }}>{body}</p>}
    </motion.div>
  )
}

/** Inline field error, announced to screen readers. */
export function FieldError({ children }) {
  return (
    <AnimatePresence initial={false}>
      {children && (
        <motion.p
          role="alert"
          className="field-error"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
        >
          {children}
        </motion.p>
      )}
    </AnimatePresence>
  )
}

/** Confirmation sheet driven by nav.ask(). */
export function Dialog() {
  const { dialog, closeDialog } = useNav()
  const confirm = () => { const fn = dialog.onConfirm; closeDialog(); fn?.() }
  return (
    <AnimatePresence>
      {dialog && (
        <motion.div key={dialog.id} className="dialog-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeDialog}>
          <motion.div
            className="dialog"
            role="dialog"
            aria-modal="true"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 420, damping: 38 }}
            onClick={(e) => e.stopPropagation()}
          >
            <p className="t-bold" style={{ fontSize: 17 }}>{dialog.title}</p>
            {dialog.body && <p style={{ fontSize: 14, color: 'var(--ink-60)' }}>{dialog.body}</p>}
            <div className="dialog-actions">
              <Press className="btn-primary" style={dialog.danger ? { background: 'var(--danger)' } : undefined} onClick={confirm}>
                {dialog.confirm || 'Confirmar'}
              </Press>
              <Press className="btn-secondary" onClick={closeDialog}>{dialog.cancel || 'Cancelar'}</Press>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** Single-select chips with a sliding highlight. */
export function Chips({ options, value, onChange, id }) {
  return (
    <div className="chips">
      {options.map((o) => {
        const on = o === value
        return (
          <Press key={o} className={`chip${on ? ' on' : ''}`} onClick={() => onChange(o)}>
            {on && <motion.div layoutId={`chip-${id}`} className="chip-bg" transition={spring} />}
            <span>{o}</span>
          </Press>
        )
      })}
    </div>
  )
}

/** Round check that pops when toggled on. */
export function CheckDot({ on, size = 28, offSize, fontSize = 13, onClick, ...rest }) {
  const s = on ? size : offSize ?? size
  return (
    <Press
      className="check"
      scale={0.85}
      onClick={(e) => { e.stopPropagation(); onClick?.() }}
      animate={{ backgroundColor: on ? '#308c4d' : 'rgba(26,15,13,0.08)', width: s, height: s }}
      transition={spring}
      style={{ fontSize }}
      aria-pressed={on}
      {...rest}
    >
      <AnimatePresence initial={false}>
        {on && (
          <motion.span
            initial={{ scale: 0, rotate: -45 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0 }}
            transition={{ type: 'spring', stiffness: 600, damping: 18 }}
          >
            ✓
          </motion.span>
        )}
      </AnimatePresence>
    </Press>
  )
}
