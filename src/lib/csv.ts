import type { Survey, SurveyResponse } from './types'

const cell = (v: unknown): string => {
  const s = Array.isArray(v) ? v.join('; ') : v === undefined || v === null ? '' : String(v)
  // Quote everything; neutralise spreadsheet formula injection.
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s
  return `"${safe.replace(/"/g, '""')}"`
}

export function responsesToCsv(survey: Survey, responses: SurveyResponse[]): string {
  // Include question ids that exist in old responses but were since removed.
  const ids = survey.questions.map((q) => q.id)
  for (const r of responses) for (const k of Object.keys(r.answers)) if (!ids.includes(k)) ids.push(k)
  const header = ['response_id', 'submitted_at', 'language', ...ids.map((id) => survey.questions.find((q) => q.id === id)?.prompt ?? id)]
  const rows = responses.map((r) => [r.id, r.submittedAt, r.language ?? '', ...ids.map((id) => r.answers[id])])
  return '﻿' + [header, ...rows].map((row) => row.map(cell).join(',')).join('\r\n')
}

export function downloadText(filename: string, text: string, type = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
