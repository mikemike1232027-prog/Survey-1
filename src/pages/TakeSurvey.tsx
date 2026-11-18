import { useParams } from 'react-router-dom'
import SurveyRunner from '../components/SurveyRunner'
import { site } from '../config/site'

export default function TakeSurvey() {
  const { id = site.defaultSurveyId } = useParams()
  return (
    <div className="mx-auto max-w-xl px-5 sm:px-8">
      <SurveyRunner key={id} surveyId={id} />
    </div>
  )
}
