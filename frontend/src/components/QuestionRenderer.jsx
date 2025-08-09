/**
 * QuestionRenderer
 * Renders a single survey question with appropriate input control based on type.
 * - Type "A": Single choice among several options (radio buttons).
 * - Type "B": Text input (max 255 characters).
 * - Type "C": Numeric choice (1 to 5) rendered as radio buttons.
 * - Type "email": Text input with email validation pattern (handled externally; this component only renders).
 * 
 * Props:
 * - question: The question definition object containing metadata (title, text, type, etc.).
 * - value: The current answer value for this question.
 * - onChange: Callback invoked with the updated value when user makes a selection or types.
 * - error: Optional validation error message string to display under the field.
 * 
 * Accessibility:
 * - Associates labels with controls via aria attributes.
 * - Uses clear semantic grouping with role="group" for radio groups.
 */

import React from 'react'
import {
  Box,
  Typography,
  RadioGroup,
  FormControlLabel,
  Radio,
  TextField,
  FormHelperText,
  Stack,
  Chip
} from '@mui/material'

/**
 * getHelperText
 * Compute helper text to display under inputs, including max length hints for text questions.
 * @param {object} question - The question definition.
 * @param {string|number} value - The current value.
 * @returns {string} Helper text to render.
 */
function getHelperText(question, value) {
  if (question.type === 'B' || question.type === 'email') {
    const max = question?.validation?.maxLength ?? 255
    const len = String(value ?? '').length
    return `${len}/${max} characters`
  }
  return ''
}

/**
 * QuestionRenderer
 * Functional React component rendering the question UI.
 * @param {{ question: any, value: any, onChange: (v:any) => void, error?: string }} props - Component props.
 * @returns {import('react').ReactElement} Rendered question block.
 */
export default function QuestionRenderer({ question, value, onChange, error }) {
  /**
   * handleTextChange
   * Update handler for text-based inputs, enforcing max length when provided.
   * @param {import('react').ChangeEvent<HTMLInputElement>} e - Input change event.
   */
  const handleTextChange = (e) => {
    const next = e.target.value
    const max = question?.validation?.maxLength ?? 255
    onChange(next.slice(0, max))
  }

  /**
   * handleRadioChange
   * Update handler for radio-based inputs (single-select options and numeric 1-5).
   * @param {import('react').ChangeEvent<HTMLInputElement>} e - Change event from radio group.
   */
  const handleRadioChange = (e) => {
    const next = e.target.value
    onChange(next)
  }

  /**
   * numericOptions
   * Pre-defined numeric options for Type "C" questions (1 to 5).
   */
  const numericOptions = ['1', '2', '3', '4', '5']

  return (
    <Box
      sx={{
        border: '2px dotted',
        borderColor: error ? 'error.main' : 'divider',
        borderRadius: 2,
        p: 2,
        bgcolor: 'background.paper'
      }}
    >
      {/* Title with progress indicator e.g., "Question 3/20" */}
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
        <Typography variant="subtitle2" color="text.secondary">
          {question.title}
        </Typography>
        <Chip size="small" label={`#${question.number}`} variant="outlined" />
        {question.required && (
          <Chip size="small" color="primary" label="Required" variant="outlined" />
        )}
      </Stack>

      {/* Question body */}
      <Typography variant="h6" sx={{ mb: 2 }}>
        {question.text}
      </Typography>

      {/* Input control based on question.type */}
      {question.type === 'A' && Array.isArray(question.options) && (
        <RadioGroup
          name={`q${question.number}`}
          value={value ?? ''}
          onChange={handleRadioChange}
          aria-label={`Question ${question.number} options`}
        >
          {question.options.map((opt) => (
            <FormControlLabel
              key={opt}
              value={opt}
              control={<Radio />}
              label={opt}
            />
          ))}
        </RadioGroup>
      )}

      {(question.type === 'B' || question.type === 'email') && (
        <TextField
          fullWidth
          value={value ?? ''}
          onChange={handleTextChange}
          placeholder={question.type === 'email' ? 'your@email.com' : 'Type your answer'}
          inputProps={{
            maxLength: question?.validation?.maxLength ?? 255,
            'aria-label': `Question ${question.number} input`
          }}
          error={Boolean(error)}
          helperText={error || getHelperText(question, value)}
        />
      )}

      {question.type === 'C' && (
        <RadioGroup
          row
          name={`q${question.number}-numeric`}
          value={String(value ?? '')}
          onChange={handleRadioChange}
          aria-label={`Question ${question.number} numeric rating`}
        >
          {numericOptions.map((opt) => (
            <FormControlLabel
              key={opt}
              value={opt}
              control={<Radio />}
              label={opt}
            />
          ))}
        </RadioGroup>
      )}

      {/* Validation error display (in addition to TextField helper when applicable) */}
      {error && (question.type === 'A' || question.type === 'C') && (
        <FormHelperText error sx={{ mt: 1 }}>{error}</FormHelperText>
      )}
    </Box>
  )
}