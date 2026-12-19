import { useAuth } from '../auth/AuthContext'
import Card from '../components/Card'

/** Page réservée aux connectés. La liste des fichiers (US05) sera ajoutée à l'étape 6. */
export default function MySpacePage() {
  const { session } = useAuth()

  return (
    <Card title="Mon espace">
      <p>Connecté avec {session?.user.email}</p>
    </Card>
  )
}
