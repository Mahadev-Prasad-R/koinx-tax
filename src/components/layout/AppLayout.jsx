// ─── AppLayout ────────────────────────────────────────────────
// Shared shell that wraps all private pages.
// Renders: Navbar + page content area
// WHY: Keeps Navbar out of individual pages — DRY principle.

import Navbar from './Navbar'

const AppLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-dark-950 bg-mesh">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  )
}

export default AppLayout
