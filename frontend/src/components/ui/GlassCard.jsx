import { motion } from 'framer-motion'
import { clsx } from 'clsx'

export default function GlassCard({
  children, className = '', hover = false,
  glow = false, glowColor = 'green',
  animate = true, delay = 0, onClick, ...props
}) {
  const glowColors = {
    green:  'rgba(0,255,136,0.15)',
    blue:   'rgba(0,212,255,0.15)',
    purple: 'rgba(139,92,246,0.15)',
    red:    'rgba(255,68,68,0.15)',
  }

  const Component = animate ? motion.div : 'div'
  const animProps = animate ? {
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.4, delay },
  } : {}

  return (
    <Component
      {...animProps}
      onClick={onClick}
      className={clsx(
        'glass-card',
        hover && 'glass-card-hover',
        glow && 'animate-glow-pulse',
        onClick && 'cursor-pointer',
        className
      )}
      style={glow ? { boxShadow: `0 0 40px ${glowColors[glowColor]}` } : {}}
      {...props}
    >
      {children}
    </Component>
  )
}
