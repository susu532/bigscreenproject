/**
 * surveyService
 * Provides high-level APIs for interacting with survey resources.
 * - Loads questions from local JSON.
 * - Submits survey to backend (Laravel) when available.
 * - Retrieves a submitted survey by token.
 * - Falls back to localStorage mock when backend is not reachable.
 */

import axiosInstance, { STORAGE_KEYS } from './apiClient.js'
import { v4 as uuidv4 } from 'uuid'

/**
 * QUESTIONS_PATH
 * Relative import path for the survey questions JSON file.
 */
const QUESTIONS_PATH = '/src/data/questions.json'

/**
 * LOCAL_STORAGE_KEYS
 * Keys used to persist mock submissions when backend is unavailable.
 */
const LOCAL_STORAGE_KEYS = {
  submissions: 'mockSubmissions' // JSON object keyed by token
}

/**
 * getQuestions
 * Load the survey questions JSON statically at build-time via Vite.
 * @returns {Promise<{questions: Array}>}
 */
export async function getQuestions() {
  const module = await import(QUESTIONS_PATH)
  return module.default
}

/**
 * persistMockSubmission
 * Store a mock submission in localStorage by token.
 * @param {string} token - Unique token representing the survey submission.
 * @param {{ email: string, answers: Record<number, string|number>, createdAt: string }} data - Submission payload.
 */
function persistMockSubmission(token, data) {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.submissions) || '{}'
    const store = JSON.parse(raw)
    store[token] = data
    localStorage.setItem(LOCAL_STORAGE_KEYS.submissions, JSON.stringify(store))
  } catch {
    // ignore storage errors
  }
}

/**
 * readMockSubmission
 * Read a mock submission from localStorage by token.
 * @param {string} token - Unique token.
 * @returns {null|object}
 */
function readMockSubmission(token) {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.submissions) || '{}'
    const store = JSON.parse(raw)
    return store[token] || null
  } catch {
    return null
  }
}

/**
 * submitSurvey
 * Send a user's survey response to the backend.
 * Fallback: if backend fails or is unreachable, persist locally and return a generated token.
 * @param {{ email: string, answers: Record<number, string|number> }} payload - Survey submission payload.
 * @returns {Promise<{ token: string }>}
 */
export async function submitSurvey(payload) {
  try {
    const res = await axiosInstance.post('/api/surveys', payload)
    const token = res?.data?.token
    if (token) {
      localStorage.setItem(STORAGE_KEYS.lastSubmittedToken, token)
      return { token }
    }
    // If response missing token, fall back
    throw new Error('No token returned from backend')
  } catch {
    const token = uuidv4()
    persistMockSubmission(token, {
      ...payload,
      createdAt: new Date().toISOString()
    })
    localStorage.setItem(STORAGE_KEYS.lastSubmittedToken, token)
    return { token }
  }
}

/**
 * getSurveyByToken
 * Retrieve a previously submitted survey by its opaque token.
 * @param {string} token - Opaque token (no user ID in URL).
 * @returns {Promise<{ email: string, answers: Record<number, string|number>, createdAt?: string }>}
 */
export async function getSurveyByToken(token) {
  try {
    const res = await axiosInstance.get(`/api/surveys/${encodeURIComponent(token)}`)
    if (res?.data) return res.data
    throw new Error('Empty response')
  } catch {
    const mock = readMockSubmission(token)
    if (!mock) {
      throw new Error('Submission not found')
    }
    return mock
  }
}

/**
 * getAdminResponses
 * Admin-only: Retrieve all responses (paginated or full list).
 * Fallback: synthesize from mock storage if backend is unavailable.
 * @returns {Promise<Array<{ token: string, email: string, answers: Record<number,string|number>, createdAt: string }>>}
 */
export async function getAdminResponses() {
  try {
    const res = await axiosInstance.get('/api/admin/responses')
    return res?.data || []
  } catch {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.submissions) || '{}'
      const store = JSON.parse(raw)
      return Object.entries(store).map(([token, data]) => ({ token, ...data }))
    } catch {
      return []
    }
  }
}

/**
 * getAdminStats
 * Admin-only: Retrieve aggregated stats for charts.
 * Backend computes stats; fallback computes naive tallies from mock storage.
 * @returns {Promise<{ equipment: { q6: Record<string,number>, q7: Record<string,number>, q10: Record<string,number> }, quality: { q11:number,q12:number,q13:number,q14:number,q15:number, count:number } }>}
 */
export async function getAdminStats() {
  try {
    const res = await axiosInstance.get('/api/admin/stats')
    return res?.data
  } catch {
    // Fallback aggregation from local mocks
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.submissions) || '{}'
    const store = JSON.parse(raw || '{}')
    const values = Object.values(store)

    const equip = { q6: {}, q7: {}, q10: {} }
    const quality = { q11: 0, q12: 0, q13: 0, q14: 0, q15: 0, count: 0 }

    for (const s of values) {
      const a = s.answers || {}
      ;['6', '7', '10'].forEach((k) => {
        const v = a[k]
        if (v != null) {
          equip[`q${k}`][v] = (equip[`q${k}`][v] || 0) + 1
        }
      })
      const qNums = ['11', '12', '13', '14', '15']
      let counted = false
      qNums.forEach((k) => {
        const v = Number(a[k])
        if (!Number.isNaN(v)) {
          quality[`q${k}`] += v
          counted = true
        }
      })
      if (counted) quality.count += 1
    }

    return { equipment: equip, quality }
  }
}