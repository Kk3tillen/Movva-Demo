import { motion } from 'framer-motion'
import mascot from '../assets/mascot.png'

/** Mascot + MOVVA wordmark, cropped from the source image exactly like the Figma fill. */
export default function Mascot({ width, height, top = 0 }) {
  return (
    <motion.div
      style={{ position: 'relative', width, height, marginTop: top, overflow: 'hidden', flexShrink: 0 }}
      initial={{ opacity: 0, scale: 0.85, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 220, damping: 18, delay: 0.1 }}
    >
      <motion.img
        src={mascot}
        alt="Movva"
        draggable={false}
        style={{
          position: 'absolute',
          width: '241%',
          height: '246.19%',
          left: '-74.79%',
          top: '-65.02%',
          maxWidth: 'none',
        }}
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
      />
    </motion.div>
  )
}
