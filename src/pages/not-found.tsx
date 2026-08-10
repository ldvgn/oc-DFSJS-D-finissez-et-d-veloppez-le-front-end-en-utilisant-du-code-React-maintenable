import { LinkButton } from "../components/LinkButton"
import { Header } from "../components/Header"

export const NotFound = () => {
  return (
    <main className="min-h-screen p-8 grid place-items-center">
      <div className="max-w-6xl mx-auto text-center">
        <Header
          eyebrow={<p className="text-base font-semibold text-indigo-400">404</p>}
          title="Page introuvable"
          description="Désolé, nous n'avons pas trouvé la page que vous recherchez."
        />
        <LinkButton to="/">Retour à l'accueil</LinkButton>
      </div>
    </main>
  )
}