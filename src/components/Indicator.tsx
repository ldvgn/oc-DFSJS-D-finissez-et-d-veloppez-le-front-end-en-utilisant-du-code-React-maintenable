type IndicatorProps = {
  label: string
  value: number
  color: 'blue' | 'green' | 'yellow',
  className?: string
}

export const Indicator = ({ value, label, color, className }: IndicatorProps) => {
  const colorClasses = {
    blue: 'text-blue-400',
    green: 'text-green-400',
    yellow: 'text-yellow-400',
  }

  return (
    <div className={`bg-gray-800 p-6 rounded-lg shadow-lg ${className}`}>
      <p className="text-xl font-semibold mb-2">{label}</p>
      <p className={`text-4xl font-bold ${colorClasses[color]}`}>
        {value}
      </p>
    </div>
  )
}