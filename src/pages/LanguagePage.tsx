import { useLocation, useNavigate } from 'react-router-dom'
import LanguagePicker from '../components/LanguagePicker'

/** /language — reached from the header button; returns to where the visitor was. */
export default function LanguagePage() {
  const navigate = useNavigate()
  const { state } = useLocation() as { state: { from?: string } | null }
  return <LanguagePicker onDone={() => navigate(state?.from ?? '/', { replace: true })} />
}
