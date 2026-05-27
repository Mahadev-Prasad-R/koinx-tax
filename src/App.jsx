// ─── App.jsx — Root Component ─────────────────────────────────
// This is where ALL providers are composed and the router is mounted.
//
// PROVIDER ORDER MATTERS:
//   BrowserRouter must wrap everything (router context)
//   AuthProvider next (auth state needed by PrivateRoute)
//   PortfolioProvider + HarvestProvider (need auth to fetch user data)
//   Toaster last (renders toast notifications on top of everything)
//
// RULE: Never add business logic here — App.jsx is purely composition.

import { BrowserRouter } from 'react-router-dom'
import { Toaster }       from 'react-hot-toast'
import { AuthProvider }       from './context/AuthContext'
import { PortfolioProvider }  from './context/PortfolioContext'
import { HarvestProvider }    from './context/HarvestContext'
import AppRouter from './routes/AppRouter'

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PortfolioProvider>
          <HarvestProvider>

            {/* Main app routing */}
            <AppRouter />

            {/* Global toast notifications */}
            <Toaster
              position="top-right"
              gutter={8}
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#1a2236',
                  color:      '#f1f5f9',
                  border:     '1px solid #243050',
                  borderRadius: '12px',
                  fontSize:   '14px',
                  fontFamily: 'Inter, sans-serif',
                  boxShadow:  '0 4px 24px rgba(0,0,0,0.4)',
                },
                success: {
                  iconTheme: { primary: '#22c55e', secondary: '#1a2236' },
                },
                error: {
                  iconTheme: { primary: '#ef4444', secondary: '#1a2236' },
                },
                loading: {
                  iconTheme: { primary: '#3b82f6', secondary: '#1a2236' },
                },
              }}
            />

          </HarvestProvider>
        </PortfolioProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
