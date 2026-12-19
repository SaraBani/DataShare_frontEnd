import { Link, Outlet } from 'react-router'
import Button from './Button'
import styles from './Layout.module.css'


export default function Layout() {
  return (
    <div className={styles.page}>
      <header className={styles.bar}>
        <Link to="/" className={styles.logo}>
          DataShare
        </Link>
        <nav aria-label="Compte">
          <Button to="/login" variant="dark">
            Se connecter
          </Button>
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
