/**
 * AdminQuestionnairePage
 * Displays the survey questionnaire as a data table with 3 columns:
 * - Question number
 * - Question text
 * - Question type
 */

import React, { useEffect, useState } from 'react'
import {
  Alert,
  Container,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from '@mui/material'
import { getQuestions } from '../../services/surveyService.js'

/**
 * typeLabel
 * Maps internal type codes to readable labels.
 * @param {string} t - Question type code ("A" | "B" | "C" | "email")
 * @returns {string}
 */
function typeLabel(t) {
  switch (t) {
    case 'A': return 'Single Choice'
    case 'B': return 'Text'
    case 'C': return 'Numeric (1–5)'
    case 'email': return 'Email'
    default: return String(t || '')
  }
}

/**
 * AdminQuestionnairePage
 * Functional component rendering the questionnaire definitions.
 * @returns {import('react').ReactElement}
 */
export default function AdminQuestionnairePage() {
  /**
   * state
   * - rows: question definitions
   * - loading/error: UI states
   */
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  /**
   * Load question definitions on mount.
   */
  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await getQuestions()
        if (!active) return
        setRows(data.questions || [])
      } catch (e) {
        if (!active) return
        setError('Failed to load questionnaire')
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => { active = false }
  }, [])

  if (loading) {
    return (
      <Container maxWidth="lg">
        <Typography variant="h6" sx={{ mb: 2 }}>Loading questionnaire…</Typography>
      </Container>
    )
  }

  if (error) {
    return (
      <Container maxWidth="lg">
        <Alert severity="error">{error}</Alert>
      </Container>
    )
  }

  return (
    <Container maxWidth="lg">
      <Stack spacing={2}>
        <Typography variant="h4" fontWeight={700}>Questionnaire</Typography>
        <TableContainer component={Paper} elevation={0} sx={{ border: '2px dotted', borderColor: 'divider' }}>
          <Table size="small" aria-label="questionnaire table">
            <TableHead>
              <TableRow>
                <TableCell width={120}><strong>Number</strong></TableCell>
                <TableCell><strong>Question</strong></TableCell>
                <TableCell width={220}><strong>Type</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((q) => (
                <TableRow key={q.id ?? q.number} hover>
                  <TableCell>Q{q.number}</TableCell>
                  <TableCell>{q.text}</TableCell>
                  <TableCell>{typeLabel(q.type)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Stack>
    </Container>
  )
}