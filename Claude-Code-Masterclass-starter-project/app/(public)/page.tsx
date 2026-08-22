// this page should be used only as a splash page to decide where a user should be navigated to
// when logged in --> to /heists
// when not logged in --> to /login

import { Clock8 } from "lucide-react"

export default function Home() {
  return (
    <div className="center-content">
      <div className="page-content">
        <h1>
          P<Clock8 className="logo" strokeWidth={2.75} />cket Heist
        </h1>
        <div>Tiny missions. Big office mischief.</div>

        <p style={{ marginTop: '2rem', fontSize: '1.1rem', lineHeight: '1.6', color: '#99A1AF', maxWidth: '600px', margin: '2rem auto 0' }}>
          Transform your workplace with bite-sized missions designed to bring teams together.
          Create quick tasks, assign them to colleagues, and watch as small acts of productivity
          build into bigger wins. Perfect for office culture, team building, and a little bit of fun.
        </p>
      </div>
    </div>
  )
}
