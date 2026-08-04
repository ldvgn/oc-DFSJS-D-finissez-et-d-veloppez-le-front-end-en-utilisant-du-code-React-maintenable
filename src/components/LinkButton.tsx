import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

type LinkButtonProps = {
  to: string
  children: ReactNode
}

export const LinkButton = ({ to, children }: LinkButtonProps) => {
  return (
    <Link
      to={to}
      className="rounded-md bg-indigo-500 px-3.5 py-2.5 text-sm font-semibold shadow-xs hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
    >
      {children}
    </Link>
  )
}
