import { useNavigate } from "react-router-dom"
import { calculateTotalMedals, useData } from "../hooks/useData"
import type { ChartEvent, ActiveElement } from 'chart.js'
import { StatusMessage } from "../components/StatusMessage"
import { Header } from "../components/Header"
import { Indicator } from "../components/Indicator"
import { Chart } from "../components/Chart"

export const Home = () => {
  const navigate = useNavigate()
  const { data, isLoading } = useData()
  const totalParticipatingCountries = data.length
  const totalGamesEditions = 5

  const chartData = {
    labels: data.map((d) => d.country),
    datasets: [
      {
        label: 'Total des médailles',
        data: data.map((d) => calculateTotalMedals(d)),
        backgroundColor: [
          'rgba(255, 99, 132, 0.6)',
          'rgba(54, 162, 235, 0.6)',
          'rgba(255, 206, 86, 0.6)',
          'rgba(75, 192, 192, 0.6)',
          'rgba(153, 102, 255, 0.6)',
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
        ],
        borderWidth: 1,
      },
    ],
  }

  /**
   * Navigue vers la page du pays cliqué sur le camembert.
   * 
   * @param _ événement du clic natif de Chart.js, non utilisé
   * @param elements segments du graphique sous le curseur au moment du clic
   */
  const handleChartClick = (_: ChartEvent, elements: ActiveElement[]) => {
    const clickedElement = elements[0]
    if (!clickedElement) return

    const country = data[clickedElement.index]
    navigate(`/country/${country.id}`)
  }

  if (isLoading) return <StatusMessage>Chargement...</StatusMessage>
  if (data.length === 0) return <StatusMessage>Aucune donnée</StatusMessage>
  return (
    <main className="min-h-screen p-8 text-center">
      <div className="max-w-6xl mx-auto">
        <Header
          title="Historique des Jeux Olympiques - TéléSport"
          description="
            Bienvenue sur la page dédiée à l'historique des Jeux Olympiques.
            Explorez les performances des pays au fil des années.
          "
        />

        <div className="space-y-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <Indicator label="Pays participants" value={totalParticipatingCountries} color="blue" />
            <Indicator label="Éditions des JO" value={totalGamesEditions} color="green" />
          </div>
          <Chart type="pie" data={chartData} onClick={handleChartClick} />
        </div>
        <div className="text-sm text-gray-400">
          <p>Cliquez sur un pays pour voir ses détails</p>
        </div>
      </div>
    </main >
  )
}