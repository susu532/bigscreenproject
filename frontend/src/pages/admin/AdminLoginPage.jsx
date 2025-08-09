/**
 * AdminLoginPage
 * Private admin entry at /administration. Authenticates a single admin using a secret.
 * - On success, stores a token (via adminService) and redirects to /admin.
 * - Shows clear validation and error feedback.
 */

import React, { useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Container,
  Paper,
  Stack,
  TextField,
  Typography
} from '@mui/material'
import { useLocation, useNavigate } from 'react-router-dom'
import { adminLogin } from '../../services/adminService.js'

/**
 * AdminLoginPage
 * Functional component providing a minimal admin login form.
 * @returns {import('react').ReactElement}
 */
export default function AdminLoginPage() {
  /**
   * form state
   * - secret: admin password/secret value
   * - loading: indicates ongoing authentication
   * - error: message for authentication errors
   */
  const [secret, setSecret] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  /**
   * router utilities
   * - navigate: to redirect after login
   * - location: to restore a protected route if we came from one
   */
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from?.pathname || '/admin'

  /**
   * handleSubmit
   * Attempt to authenticate using adminService; on success redirect to /admin.
   * @param {import('react').FormEvent} e - form submission event
   */
  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    if (!secret.trim()) {
      setError('Secret is required')
      return
    }
    setLoading(true)
    try {
      await adminLogin(secret.trim())
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(err?.message || 'Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Paper elevation={0} sx={{ p: 4, border: '2px dotted', borderColor: 'divider' }}>
        <form onSubmit={handleSubmit}>
          <Stack spacing={3}>
            <Box>
              <Typography variant="h4" fontWeight={700}>Bigscreen Admin</Typography>
              <Typography variant="body2" color="text.secondary">
                Sign in to access the private dashboard.
              </Typography>
            </Box>

            {error && <Alert severity="error">{error}</Alert>}

            <TextField
              label="Admin Secret"
              type="password"
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              fullWidth
              autoFocus
              required
              inputProps={{ 'aria-label': 'Admin secret input' }}
            />

            <Button
              type="submit"
              variant="contained"
              disabled={loading}
              sx={{ alignSelf: 'flex-start' }}
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </Button>
          </Stack>
        </form>
      </Paper>
    </Container>
  )
}