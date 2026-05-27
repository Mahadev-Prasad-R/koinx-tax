// ─── PasswordStrength — Visual password strength meter ────────
// Shows colored bars that fill as password gets stronger.
// Teaches users to pick a strong password without being annoying.

const getStrength = (password) => {
  let score = 0
  if (!password) return { score: 0, label: '', color: '' }
  if (password.length >= 8)               score++
  if (/[A-Z]/.test(password))             score++
  if (/[0-9]/.test(password))             score++
  if (/[^A-Za-z0-9]/.test(password))     score++

  const levels = [
    { score: 0, label: '',          color: '' },
    { score: 1, label: 'Weak',      color: 'bg-loss' },
    { score: 2, label: 'Fair',      color: 'bg-accent' },
    { score: 3, label: 'Good',      color: 'bg-primary-400' },
    { score: 4, label: 'Strong',    color: 'bg-profit' },
  ]
  return levels[score]
}

const PasswordStrength = ({ password }) => {
  if (!password) return null
  const { score, label, color } = getStrength(password)

  return (
    <div className="mt-2 animate-fade-in">
      <div className="flex gap-1 mb-1">
        {[1, 2, 3, 4].map(i => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-all duration-300 ${
              i <= score ? color : 'bg-surface-border'
            }`}
          />
        ))}
      </div>
      {label && (
        <p className={`text-xs font-medium ${
          score === 1 ? 'text-loss' :
          score === 2 ? 'text-accent' :
          score === 3 ? 'text-primary-400' :
          'text-profit'
        }`}>
          Password strength: {label}
        </p>
      )}
    </div>
  )
}

export default PasswordStrength
