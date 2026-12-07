import { Link } from 'react-router-dom'

type PlaceholderPageProps = {
  title: string
  description: string
}

export default function PlaceholderPage({
  title,
  description,
}: PlaceholderPageProps) {
  return (
    <main style={{
      minHeight: '100vh',
      padding: '48px',
      background: '#070B16',
      color: '#F5F7FA',
      fontFamily: 'DM Sans, sans-serif',
    }}>
      <p style={{ color: '#13D6B8', letterSpacing: '2px' }}>
        RELAYOS WORKSPACE
      </p>
      <h1>{title}</h1>
      <p style={{ color: '#9AA7B8' }}>{description}</p>
      <Link to="/" style={{ color: '#438BFF' }}>
        Back to overview
      </Link>
    </main>
  )
}
