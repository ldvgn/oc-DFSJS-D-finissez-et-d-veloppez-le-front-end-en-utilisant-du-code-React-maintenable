import type { ReactNode } from "react"

type HeaderProps = {
  eyebrow?: ReactNode
  title: string
  description?: string
}

export const Header = ({ eyebrow, title, description }: HeaderProps) => {
  return (
    <header>
      {eyebrow}
      <h1 className="text-4xl font-bold mb-8">{title}</h1>
      {description && (
        <div className="mb-8">
          <p className="text-lg">{description}</p>
        </div>
      )}
    </header>
  )

}