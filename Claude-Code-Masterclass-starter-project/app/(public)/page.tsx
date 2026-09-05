// this page should be used only as a splash page to decide where a user should be navigated to
// when logged in --> to /heists
// when not logged in --> to /login

import { Clock8 } from "lucide-react"
import Link from "next/link"
import styles from "./page.module.css"

export default function Home() {
  return (
    <div className="center-content">
      <div className={styles.hero}>
        <div className={styles.glow} />

        <h1 className={styles.wordmark}>
          P<Clock8 className="logo" strokeWidth={2.75} />cket Heist
        </h1>
        <p className={styles.tagline}>Heist your to-do list.</p>

        <p className={styles.brief}>
          Every task is a mission. Assign one to a teammate, set the clock, and turn
          the daily grind into something worth bragging about at your desk.
        </p>

        <div className={styles.actions}>
          <Link href="/signup" className={`btn ${styles.registerBtn}`}>
            Create your account
          </Link>
          <p className={styles.loginPrompt}>
            Already have a codename? <Link href="/login">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
