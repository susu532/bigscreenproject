/**
 * AdminHomePage
 * Displays survey statistics with 3 Pie charts (Q6, Q7, Q10) and 1 Radar chart (Q11–Q15).
 * Uses Chart.js via react-chartjs-2.
 */

import React, { useEffect, useMemo, useState } from 'react'
import {
  Alert,
  Container,
  Paper,
  Stack,
  Typography
} from '@mui/material'
import Grid from '@mui/material/Grid'
import { Pie, Radar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler
} from 'chart.js'
import { getAdminStats } from '../../services/surveyService.js'

// Register required Chart.js elements once.
/**
 * ChartJS.register
 * Registers the necessary chart elements and plugins globally for Pie and Radar charts.
 */
ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler
)

/**
 * palette
 * Simple color palettes for charts.
 */
const palette = {
  pie: ['#1976d2', '#9c27b0', '#ffa000', '#43a047', '#ef5350', '#26c6da'],
  radar: '#1976d2'
}

/**
 * toPieData
 * Convert a frequency map (label -> count) to Chart.js Pie data config.
 * @param {Record<string, number>} freq - Frequency map.
 * @param {string} title - Dataset label.
 */
function toPieData(freq, title) {
  const labels = Object.keys(freq || {})
  const values = labels.map((k) => Number(freq[k] || 0))
  return {
    labels,
    datasets: [
      {
        label: title,
        data: values,
        backgroundColor: labels.map((_, i) => palette.pie[i % palette.pie.length])
      }
    ]
  }
}

/**
 * toRadarData
 * Convert averaged metrics for q11..q15 into a Radar dataset.
 * @param {{ q11:number,q12:number,q13:number,q14:number,q15:number,count:number }} quality - Aggregated totals and count.
 */
function toRadarData(quality) {
  const labels = [
    'Video Quality (Q11)',
    'Audio Quality (Q12)',
    'Connection Stability (Q13)',
    'Ease of Use (Q14)',
    'Content Variety (Q15)'
  ]
  const count = Math.max(1, Number(quality?.count || 0))
  const values = [
    (quality?.q11 || 0) / count,
    (quality?.q12 || 0) / count,
    (quality?.q13 || 0) / count,
    (quality?.q14 || 0) / count,
    (quality?.q15 || 0) / count
  ].map((v) => Number(v.toFixed(2)))

  return {
    labels,
    datasets: [
      {
        label: 'Average Scores',
        data: values,
        borderColor: palette.radar,
        backgroundColor: 'rgba(25, 118, 210, 0.2)',
        pointBackgroundColor: palette.radar
      }
    ]
  }
}

/**
 * AdminHomePage
 * Functional component fetching stats and rendering charts.
 * @returns {import('react').ReactElement}
 */
export default function AdminHomePage() {
  /**
   * local state
   * - stats: server-provided or fallback aggregated stats
   * - loading/error: UI states
   */
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await getAdminStats()
        if (!active) return
        setStats(data || null)
      } catch (e) {
        if (!active) return
        setError('Failed to load statistics')
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [])

  const pie6 = useMemo(
    () => toPieData(stats?.equipment?.q6 || {}, 'Q6 Equipment'),
    [stats]
  )
  const pie7 = useMemo(
    () => toPieData(stats?.equipment?.q7 || {}, 'Q7 Equipment'),
    [stats]
  )
  const pie10 = useMemo(
    () => toPieData(stats?.equipment?.q10 || {}, 'Q10 Equipment'),
    [stats]
  )
  const radar = useMemo(() => toRadarData(stats?.quality || {}), [stats])

  if (loading) {
    return (
      <Container maxWidth="lg">
        <Typography variant="h6" sx={{ mb: 2 }}>Loading charts…</Typography>
      </Container>
    )
  }

  if (error || !stats) {
    return (
      <Container maxWidth="lg">
        <Alert severity="error">{error || 'No statistics available.'}</Alert>
      </Container>
    )
  }

  return (
    <Container maxWidth="lg">
      <Stack spacing={3}>
        <Typography variant="h4" fontWeight={700}>Survey Statistics</Typography>
        <Grid container spacing={2}>
          {/* Pie charts for Q6, Q7, Q10 */}
          <Grid item xs={12} md={4}>
            <Paper elevation={0} sx={{ p: 2, border: '2px dotted', borderColor: 'divider' }}>
              <Typography variant="subtitle1" sx={{ mb: 1 }}>Equipment (Q6)</Typography>
              <Pie data={pie6} />
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper elevation={0} sx={{ p: 2, border: '2px dotted', borderColor: 'divider' }}>
              <Typography variant="subtitle1" sx={{ mb: 1 }}>Headset (Q7)</Typography>
              <Pie data={pie7} />
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper elevation={0} sx={{ p: 2, border: '2px dotted', borderColor: 'divider' }}>
              <Typography variant="subtitle1" sx={{ mb: 1 }}>Audio Output (Q10)</Typography>
              <Pie data={pie10} />
            </Paper>
          </Grid>

          {/* Radar chart for Q11–Q15 */}
          <Grid item xs={12}>
            <Paper elevation={0} sx={{ p: 2, border: '2px dotted', borderColor: 'divider' }}>
              <Typography variant="subtitle1" sx={{ mb: 1 }}>Quality Averages (Q11–Q15)</Typography>
              <Radar
                data={radar}
                options={{
                  responsive: true,
                  scales: {
                    r: { min: 0, max: 5, ticks: { stepSize: 1 } }
                  }
                }}
              />
            </Paper>
          </Grid>
        </Grid>
      </Stack>
    </Container>
  )
}