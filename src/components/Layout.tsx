import { Link, Outlet } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import Button from './Button'
import styles from './Layout.module.css'


export default function Layout() {
  const { session, logout } = useAuth()

  return (
    <div className={styles.page}>
      <header className={styles.bar}>
        <Link to="/" className={styles.logo}>
          DataShare
        </Link>
        <nav aria-label="Compte">
          {session ? (
            <div className={styles.actions}>
              <Button to="/mon-espace" variant="dark">
                Mon espace
              </Button>
              <Button variant="dark" onClick={logout}>
                Déconnexion
              </Button>
            </div>
          ) : (
            <Button to="/login" variant="dark">
              Se connecter
            </Button>
          )}
        </nav>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>

      <footer className={styles.bar}>
        <p className={styles.copyright}>
          Copyright DataShare<sup>©</sup> 2025
        </p>
      </footer>
    </div>
  )
}
