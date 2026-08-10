import { Navigate, useParams } from "react-router-dom"
import { calculateTotalAthletes, calculateTotalMedals, useData } from "../hooks/useData"
import { StatusMessage } from "../components/StatusMessage"
import { LinkButton } from "../components/LinkButton"
import { Header } from "../components/Header"
import { Indicator } from "../components/Indicator"
import { Chart } from "../components/Chart"

export const Country = () => {
  const { id } = useParams()
  const { data, isLoading } = useData()

  if (isLoading) return <StatusMessage>Chargement...</StatusMessage>

  const country = data.find((c) => c.id === Number(id))

  if (!country) {
    return <Navigate to="/not-found" replace />
  }

  const totalMedals = calculateTotalMedals(country)
  const totalAthletes = calculateTotalAthletes(country)
  const totalParticipations = country.participations.length

  const evolutionData = {
    labels: country.participations.map((p) => p.year.toString()),
    datasets: [
      {
        label: 'Nombre de médailles',
        data: country.participations.map((p) => p.medalsCount),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.3,
      },
    ],
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <LinkButton to="/">Retour</LinkButton>
        </div>

        <Header title={country.country} className="text-center" />

        <div className="space-y-2">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <Indicator label="Participations" value={totalParticipations} color="blue" />
            <Indicator label="Total médailles" value={totalMedals} color="yellow" />
            <Indicator label="Total athlètes" value={totalAthletes} color="green" />
          </div>
          <Chart type="line" data={evolutionData} />
        </div>
        <div className="text-sm text-gray-400">
          <p>Données des 5 dernières éditions des Jeux Olympiques</p>
        </div>
      </div>
    </main>
  )
}