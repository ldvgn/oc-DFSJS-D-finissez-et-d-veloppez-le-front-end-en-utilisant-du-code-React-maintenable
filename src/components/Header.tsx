import type { ReactNode } from "react"

type HeaderProps = {
  eyebrow?: ReactNode
  title: string
  description?: string
  className?: string
}

export const Header = ({ eyebrow, title, description, className }: HeaderProps) => {
  return (
    <header className={className}>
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