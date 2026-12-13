import { useEffect, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Alert, Box, Container, Paper } from '@mui/material'
import { useAuth } from './AuthContext'
import { AppButton, AppTextField, AppTypography, LoadingSpinner } from '../shared/ui'
import { toErrorMessage } from '../shared/errorMessage'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login, isAuthenticated, isLoading, hasRole } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/'

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      const dest = hasRole('SUPER_ADMIN') && (from === '/' || !from) ? '/schools' : from
      navigate(dest, { replace: true })
    }
  }, [isAuthenticated, isLoading, navigate, from, hasRole])

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
    } catch (caught) {
      const message = toErrorMessage(caught, 'Login failed')
      setError(message === 'Failed to fetch' ? 'Cannot reach server. Is the backend running on port 8081?' : message)
    } finally {
      setLoading(false)
    }
  }

  if (isLoading) return <LoadingSpinner />

  return (
    <Container maxWidth="sm">
      <Box sx={{ py: 4, minHeight: '40vh', display: 'flex', alignItems: 'center' }}>
        <Paper elevation={2} sx={{ p: 3, width: '100%' }}>
          <AppTypography variant="h5" component="h1" gutterBottom align="center">
            Campus ERP Sign in
          </AppTypography>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
              {error}
            </Alert>
          )}
          <form onSubmit={handleSubmit}>
            <AppTextField
              label="Email or phone"
              type="text"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              margin="dense"
              required
              autoComplete="username"
              autoFocus
            />
            <AppTextField
              label="Password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              margin="dense"
              required
              autoComplete="current-password"
            />
            <AppButton type="submit" fullWidth variant="contained" disabled={loading} sx={{ mt: 2 }}>
              {loading ? 'Signing in…' : 'Sign in'}
            </AppButton>
          </form>
        </Paper>
      </Box>
    </Container>
  )
}
