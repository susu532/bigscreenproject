/**
 * AdminResponsesPage
 * Displays all respondents. For each respondent, renders a table with:
 * - Question number
 * - Question text
 * - Answer
 * Data source:
 * - Uses admin endpoint via surveyService.getAdminResponses() with localStorage fallback.
 */

import React, { useEffect, useMemo, useState } from 'react'
import {
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Box,
  Chip,
  Container,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography
} from '@mui/material'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import { getAdminResponses, getQuestions } from '../../services/surveyService.js'

/**
 * normalize
 * Render-safe string for any answer value.
 * @param {string | number | undefined | null} v
 */
function normalize(v) {
  if (v === undefined || v === null || String(v).trim() === '') return '—'
  return String(v)
}

/**
 * buildQuestionMap
 * Build a map from question.number to question object for quick lookup.
 * @param {Array} questions
 */
function buildQuestionMap(questions) {
  const map = {}
  for (const q of questions) map[q.number] = q
  return map
}

/**
 * AdminResponsesPage
 * Functional component that lists respondents and their answers in tables.
 * @returns {import('react').ReactElement}
 */
export default function AdminResponsesPage() {
  /**
   * state
   * - loading/error
   * - responses: array of { token, email, answers: Record<number,string|number>, createdAt }
   * - questions: definitions to display number/text/type
   * - search: filter by email or token
   */
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [responses, setResponses] = useState([])
  const [questions, setQuestions] = useState([])
  const [search, setSearch] = useState('')

  const questionMap = useMemo(() => buildQuestionMap(questions), [questions])

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        setLoading(true)
        setError(null)
        const [q, r] = await Promise.all([getQuestions(), getAdminResponses()])
        if (!active) return
        setQuestions(q.questions || [])
        setResponses(Array.isArray(r) ? r : [])
      } catch (e) {
        if (!active) return
        setError('Failed to load responses')
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => { active = false }
  }, [])

  /**
   * filteredResponses
   * Basic client-side filtering by token or email.
   */
  const filteredResponses = useMemo(() => {
    const needle = search.trim().toLowerCase()
    if (!needle) return responses
    return responses.filter((r) => {
      const email = String(r.email || '').toLowerCase()
      const token = String(r.token || '').toLowerCase()
      return email.includes(needle) || token.includes(needle)
    })
  }, [responses, search])

  if (loading) {
    return (
      <Container maxWidth="lg">
        <Typography variant="h6" sx={{ mb: 2 }}>Loading responses…</Typography>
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
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="h4" fontWeight={700}>Responses</Typography>
          <TextField
            size="small"
            placeholder="Filter by email or token"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ width: 320 }}
            inputProps={{ 'aria-label': 'Filter responses' }}
          />
        </Stack>

        {filteredResponses.length === 0 ? (
          <Alert severity="info">No responses found.</Alert>
        ) : (
          <Stack spacing={1.5}>
            {filteredResponses.map((resp) => (
              <Accordion key={resp.token} disableGutters defaultExpanded>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Stack direction="row" spacing={2} alignItems="center" sx={{ width: '100%', pr: 2 }}>
                    <Typography variant="subtitle1" sx={{ flexGrow: 1 }}>
                      {resp.email ? resp.email : 'Anonymous'} 
                    </Typography>
                    <Chip label={`Token: ${String(resp.token).slice(0, 8)}…`} variant="outlined" />
                    {resp.createdAt && (
                      <Chip
                        label={new Date(resp.createdAt).toLocaleString()}
                        color="default"
                        variant="outlined"
                      />
                    )}
                  </Stack>
                </AccordionSummary>
                <AccordionDetails>
                  <TableContainer component={Paper} elevation={0} sx={{ border: '2px dotted', borderColor: 'divider' }}>
                    <Table size="small" aria-label="response answers">
                      <TableHead>
                        <TableRow>
                          <TableCell width={120}><strong>Number</strong></TableCell>
                          <TableCell><strong>Question</strong></TableCell>
                          <TableCell width="40%"><strong>Answer</strong></TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {questions.map((q) => {
                          const answer = resp.answers?.[q.number]
                          return (
                            <TableRow key={`${resp.token}-${q.number}`} hover>
                              <TableCell>Q{q.number}</TableCell>
                              <TableCell>{q.text}</TableCell>
                              <TableCell sx={{ whiteSpace: 'pre-wrap' }}>{normalize(answer)}</TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </AccordionDetails>
              </Accordion>
            ))}
          </Stack>
        )}
      </Stack>
    </Container>
  )
}