import type { ChartData, ChartEvent, ActiveElement } from "chart.js"
import {
  Chart as ChartJS,
  ArcElement,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js"
import { Line, Pie } from "react-chartjs-2"

ChartJS.register(
  ArcElement,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
)

type ChartProps =
  | { type: 'pie'; data: ChartData<'pie'>; onClick?: (event: ChartEvent, elements: ActiveElement[]) => void }
  | { type: 'line'; data: ChartData<'line'> }

export const Chart = (props: ChartProps) => {
  const { type, data } = props

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    ...(type === 'pie' && { onClick: props.onClick }),
    plugins: {
      legend: {
        position: type === 'pie' ? 'bottom' as const : 'top' as const,
        labels: { color: 'white' },
      },
    },
    ...(type === 'line' && {
      scales: {
        y: {
          ticks: { color: 'white' },
          grid: { color: 'rgba(255, 255, 255, 0.1)' },
        },
        x: {
          ticks: { color: 'white' },
          grid: { color: 'rgba(255, 255, 255, 0.1)' },
        },
      },
    }),
  }

  return (
    <div className="bg-gray-800 p-8 rounded-lg shadow-xl">
      <div style={{ height: '400px' }}>
        {type === 'pie' ? (
          <Pie data={data} options={options} />
        ) : (
          <Line data={data} options={options} />
        )}
      </div>
    </div>
  )
}
