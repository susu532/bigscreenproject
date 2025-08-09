/**
 * SurveyPage
 * Public page that renders a 20-question survey with progress, validation, and submission.
 * - Displays one question at a time with "Question X/20" progress indicator.
 * - All questions are mandatory; Q1 (email) includes email format validation.
 * - On finalize, submits to backend (with local fallback) and shows a thank-you message + unique URL.
 */

import React, { useEffect, useMemo, useState } from 'react'
import {
  Box,
  Button,
  Container,
  Stack,
  Typography,
  Alert,
  LinearProgress,
  Paper,
  Link as MUILink
} from '@mui/material'
import { useNavigate } from 'react-router-dom'
import QuestionRenderer from '../components/QuestionRenderer.jsx'
import { getQuestions, submitSurvey } from '../services/surveyService.js'

/**
 * isValidEmail
 * Simple email validation regex for client-side checks on Question 1.
 * @param {string} email - Email address to validate.
 * @returns {boolean} True if email is syntactically valid.
 */
function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i
  return re.test(String(email || '').trim())
}

/**
 * SurveyPage
 * Functional component implementing the interactive survey flow.
 * @returns {import('react').ReactElement}
 */
export default function SurveyPage() {
  /**
   * questions
   * Loaded question set from local JSON (or later API).
   */
  const [questions, setQuestions] = useState([])

  /**
   * currentIndex
   * Index of the current question being shown (0-based).
   */
  const [currentIndex, setCurrentIndex] = useState(0)

  /**
   * answers
   * Map of question.number -> value provided by the user.
   */
  const [answers, setAnswers] = useState({})

  /**
   * errors
   * Map of question.number -> validation error message (string).
   */
  const [errors, setErrors] = useState({})

  /**
   * isSubmitting
   * Indicates whether the submission is in-flight.
   */
  const [isSubmitting, setIsSubmitting] = useState(false)

  /**
   * submittedToken
   * Token returned after successful submission; triggers thank-you screen when set.
   */
  const [submittedToken, setSubmittedToken] = useState(null)

  const navigate = useNavigate()

  /**
   * totalCount
   * Total number of questions.
   */
  const totalCount = useMemo(() => questions.length, [questions])

  /**
   * currentQuestion
   * The question object at the current index.
   */
  const currentQuestion = useMemo(
    () => (totalCount > 0 ? questions[currentIndex] : null),
    [questions, currentIndex, totalCount]
  )

  /**
   * progress
   * Numeric progress percentage (0-100) for the linear progress indicator.
   */
  const progress = useMemo(() => {
    if (totalCount === 0) return 0
    return Math.round(((currentIndex + 1) / totalCount) * 100)
  }, [currentIndex, totalCount])

  /**
   * Load questions on mount.
   */
  useEffect(() => {
    ;(async () => {
      const data = await getQuestions()
      setQuestions(data.questions || [])
    })()
  }, [])

  /**
   * setAnswer
   * Update answer for a given question number and clear any existing error.
   * @param {number} qNum - Question number (1-20).
   * @param {string|number} value - The new value for the answer.
   */
  function setAnswer(qNum, value) {
    setAnswers((prev) => ({ ...prev, [qNum]: value }))
    setErrors((prev) => {
      const next = { ...prev }
      delete next[qNum]
      return next
    })
  }

  /**
   * validateQuestion
   * Validate a single question against requirements and specialized rules (email, range).
   * @param {any} q - Question definition object.
   * @param {string|number} value - Provided answer value.
   * @returns {string|null} Error message if invalid, otherwise null.
   */
  function validateQuestion(q, value) {
    if (q.required) {
      if (value === undefined || value === null || String(value).trim() === '') {
        return 'This question is required.'
      }
    }
    if (q.type === 'email') {
      if (!isValidEmail(String(value || ''))) {
        return 'Please provide a valid email address.'
      }
    }
    if (q.type === 'C') {
      const v = Number(value)
      if (Number.isNaN(v) || v < (q.min ?? 1) || v > (q.max ?? 5)) {
        return `Please select a number between ${q.min ?? 1} and ${q.max ?? 5}.`
      }
    }
    return null
  }

  /**
   * validateAll
   * Validate all questions; updates errors state.
   * @returns {boolean} True if the entire form is valid.
   */
  function validateAll() {
    const nextErrors = {}
    for (const q of questions) {
      const err = validateQuestion(q, answers[q.number])
      if (err) nextErrors[q.number] = err
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  /**
   * goPrev
   * Navigate to the previous question, if any.
   */
  function goPrev() {
    setCurrentIndex((idx) => Math.max(0, idx - 1))
  }

  /**
   * goNext
   * Validate current question and move to the next one.
   */
  function goNext() {
    if (!currentQuestion) return
    const err = validateQuestion(currentQuestion, answers[currentQuestion.number])
    if (err) {
      setErrors((prev) => ({ ...prev, [currentQuestion.number]: err }))
      return
    }
    setCurrentIndex((idx) => Math.min(totalCount - 1, idx + 1))
  }

  /**
   * handleFinalize
   * Validate all questions, submit the survey, and show thank-you screen with token link.
   */
  async function handleFinalize() {
    if (!validateAll()) {
      // Jump to the first error to aid the user
      const firstErrorKey = Number(Object.keys(errors)[0] || 1)
      const fallback = Math.max(0, firstErrorKey - 1)
      setCurrentIndex(fallback)
      return
    }
    setIsSubmitting(true)
    try {
      const email = String(answers[1] || '') // Question 1 (email)
      const payload = { email, answers }
      const { token } = await submitSurvey(payload)
      setSubmittedToken(token)
    } catch (e) {
      // Surface any unexpected errors
      console.error(e)
    } finally {
      setIsSubmitting(false)
    }
  }

  /**
   * renderThankYou
   * Render the thank-you confirmation screen after successful submission.
   * Displays the unique URL without exposing any user ID.
   */
  function renderThankYou() {
    const origin = typeof window !== 'undefined' ? window.location.origin : ''
    const url = `${origin}/r/${submittedToken}`
    return (
      <Paper elevation={0} sx={{ p: 4, border: '2px dotted', borderColor: 'divider' }}>
        <Stack spacing={2} alignItems="flex-start">
          <Typography variant="h4">Thank you for your response!</Typography>
          <Typography variant="body1">
            You can consult your responses later using this unique, secure link:
          </Typography>
          <Alert severity="success" sx={{ wordBreak: 'break-all' }}>
            <MUILink href={url} underline="hover">{url}</MUILink>
          </Alert>
          <Stack direction="row" spacing={2}>
            <Button variant="contained" onClick={() => navigate(`/r/${submittedToken}`)}>
              Open Responses
            </Button>
            <Button variant="outlined" onClick={() => navigate('/')}>Back to Survey</Button>
          </Stack>
        </Stack>
      </Paper>
    )
  }

  if (submittedToken) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        {renderThankYou()}
      </Container>
    )
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Stack spacing={3}>
        {/* Header / Progress */}
        <Stack spacing={1}>
          <Typography variant="h4" fontWeight={700}>Bigscreen Survey</Typography>
          <Typography variant="body2" color="text.secondary">
            Question {Math.min(currentIndex + 1, totalCount)}/{totalCount || 20}
          </Typography>
          <LinearProgress
            variant="determinate"
            value={progress}
            sx={{ height: 8, borderRadius: 1 }}
          />
        </Stack>

        {/* Question block */}
        {currentQuestion ? (
          <QuestionRenderer
            question={currentQuestion}
            value={answers[currentQuestion.number]}
            onChange={(v) => setAnswer(currentQuestion.number, v)}
            error={errors[currentQuestion.number]}
          />
        ) : (
          <Alert severity="info">Loading questions...</Alert>
        )}

        {/* Navigation buttons */}
        <Stack direction="row" spacing={2} justifyContent="space-between">
          <Button
            variant="outlined"
            onClick={goPrev}
            disabled={currentIndex === 0 || isSubmitting}
          >
            Previous
          </Button>

          <Stack direction="row" spacing={2}>
            {currentIndex < totalCount - 1 ? (
              <Button
                variant="contained"
                onClick={goNext}
                disabled={isSubmitting || !currentQuestion}
              >
                Next
              </Button>
            ) : (
              <Button
                variant="contained"
                color="primary"
                onClick={handleFinalize}
                disabled={isSubmitting || totalCount === 0}
              >
                {isSubmitting ? 'Submitting...' : 'Finalize'}
              </Button>
            )}
          </Stack>
        </Stack>
      </Stack>
    </Container>
  )
}