/**
 * ResponsePage
 * Public page that displays all 20 questions with the user's submitted responses in text form.
 * - Uses the opaque token in the URL (no user ID) to retrieve a submission.
 * - Renders a dotted box for each question with: number/title, body, and the user's response.
 * - Loads question definitions to display the question text for each answer.
 */

import React, { useEffect, useMemo, useState } from 'react'
import {
  Alert,
  Box,
  Chip,
  Container,
  Divider,
  LinearProgress,
  Paper,
  Stack,
  Typography
} from '@mui/material'
import { useParams } from 'react-router-dom'
import { getSurveyByToken, getQuestions } from '../services/surveyService.js'

/**
 * normalizeAnswer
 * Return a safe, human-readable string for any answer value.
 * @param {string|number|undefined|null} v - Raw answer value.
 * @returns {string} A normalized string for rendering.
 */
function normalizeAnswer(v) {
  if (v === undefined || v === null || String(v).trim() === '') return '—'
  return String(v)
}

/**
 * ResponsePage
 * Functional component to show previously submitted survey answers by token.
 * @returns {import('react').ReactElement}
 */
export default function ResponsePage() {
  /**
   * route params
   * Extract the opaque token from the URL (/r/:token).
   */
  const { token } = useParams()

  /**
   * state: loading indicators and data
   * - loading: overall loading state while fetching submission and questions
   * - submission: the retrieved submission payload (email, answers)
   * - questions: the question definitions for display
   * - error: error message if something goes wrong or token not found
   */
  const [loading, setLoading] = useState(true)
  const [submission, setSubmission] = useState(null)
  const [questions, setQuestions] = useState([])
  const [error, setError] = useState(null)

  /**
   * questionMap
   * Efficient lookup map: question.number -> question object.
   */
  const questionMap = useMemo(() => {
    const map = {}
    for (const q of questions) {
      map[q.number] = q
    }
    return map
  }, [questions])

  /**
   * Load submission and questions on mount.
   * Ensures both datasets are available before rendering the list.
   */
  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        setLoading(true)
        setError(null)
        const [qData, submissionData] = await Promise.all([
          getQuestions(),
          getSurveyByToken(String(token || ''))
        ])
        if (!active) return
        setQuestions(qData.questions || [])
        setSubmission(submissionData || null)
      } catch (e) {
        if (!active) return
        setError('Submission not found or an error occurred.')
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [token])

  /**
   * renderQuestionCard
   * Render a dotted box card for a single question/answer pair.
   * @param {any} q - Question definition.
   * @param {string|number} answer - The user's answer for this question.
   * @returns {import('react').ReactElement}
   */
  function renderQuestionCard(q, answer) {
    return (
      <Paper
        key={q.number}
        elevation={0}
        sx={{
          p: 2,
          border: '2px dotted',
          borderColor: 'divider',
          borderRadius: 2,
          bgcolor: 'background.paper'
        }}
      >
        <Stack spacing={1}>
          {/* Title row with number and required flag */}
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="subtitle2" color="text.secondary">
              {q.title}
            </Typography>
            <Chip size="small" label={`#${q.number}`} variant="outlined" />
            {q.required && <Chip size="small" color="primary" label="Required" variant="outlined" />}
          </Stack>

          {/* Body */}
          <Typography variant="h6">{q.text}</Typography>

          <Divider />

          {/* User response */}
          <Box sx={{ pt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Response:
            </Typography>
            <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
              {normalizeAnswer(answer)}
            </Typography>
          </Box>
        </Stack>
      </Paper>
    )
  }

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Stack spacing={2}>
          <Typography variant="h5" fontWeight={700}>
            Loading responses…
          </Typography>
          <LinearProgress />
        </Stack>
      </Container>
    )
  }

  if (error || !submission) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error">{error || 'Submission not found.'}</Alert>
      </Container>
    )
  }

  const answers = submission.answers || {}

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Stack spacing={3}>
        {/* Header */}
        <Stack spacing={0.5}>
          <Typography variant="h4" fontWeight={700}>
            Your Responses
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Token: {String(token).slice(0, 8)}… (keep this link secure)
          </Typography>
        </Stack>

        {/* Questions list */}
        <Stack spacing={2}>
          {questions.map((q) => renderQuestionCard(q, answers[q.number]))}
        </Stack>
      </Stack>
    </Container>
  )
}