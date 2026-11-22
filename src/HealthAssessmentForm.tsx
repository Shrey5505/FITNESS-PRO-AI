import { useState } from 'react'
import type { FormEvent } from 'react'
import { Check, X } from 'lucide-react'
import { healthQuestions, jointAreas } from './health'
import type { HealthAnswer, HealthAssessment, HealthQuestionKey } from './health'

interface HealthAssessmentFormProps {
  initialValue?: HealthAssessment
  firstTime?: boolean
  onSave: (assessment: HealthAssessment) => void
  onClose?: () => void
}

export default function HealthAssessmentForm({
  initialValue,
  firstTime = false,
  onSave,
  onClose,
}: HealthAssessmentFormProps) {
  const [answers, setAnswers] = useState<Partial<Record<HealthQuestionKey, HealthAnswer>>>(
    () => initialValue?.answers ?? {},
  )
  const [affectedJoints, setAffectedJoints] = useState<string[]>(initialValue?.affectedJoints ?? [])
  const [jointInvolvement, setJointInvolvement] = useState<HealthAssessment['jointInvolvement']>(
    initialValue?.jointInvolvement ?? 'unsure',
  )
  const [medicalClearance, setMedicalClearance] = useState<HealthAnswer>(initialValue?.medicalClearance ?? 'Not sure')
  const [restrictionDetails, setRestrictionDetails] = useState(initialValue?.restrictionDetails ?? '')
  const [error, setError] = useState('')

  function toggleJoint(area: string) {
    setJointInvolvement('specified')
    setAffectedJoints(current => current.includes(area)
      ? current.filter(item => item !== area)
      : [...current, area])
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (healthQuestions.some(question => !answers[question.key])) {
      setError('Please answer each health question with Yes, No, or Not sure.')
      return
    }
    if (jointInvolvement === 'specified' && affectedJoints.length === 0) {
      setError('Choose an affected area or select “Not sure” / “No known joint involvement”.')
      return
    }
    setError('')
    onSave({
      completedAt: new Date().toISOString(),
      answers: answers as Record<HealthQuestionKey, HealthAnswer>,
      affectedJoints,
      jointInvolvement,
      medicalClearance,
      restrictionDetails: restrictionDetails.trim(),
    })
  }

  return <div className={`modal-backdrop health-modal-backdrop ${firstTime ? 'health-first-time' : ''}`}>
    <section className="health-modal" role="dialog" aria-modal="true" aria-labelledby="health-assessment-title">
      <header className="health-modal-heading">
        <div>
          <span className="eyebrow"><span className="eyebrow-line" /> PERSONALIZED EXERCISE SCREENING</span>
          <h1 id="health-assessment-title">{firstTime ? 'Before we build your plan' : 'Update your health preferences'}</h1>
          <p>These answers help us flag exercises for review. This is not a diagnosis or a medical clearance.</p>
        </div>
        {!firstTime && onClose && <button className="close-button" onClick={onClose} aria-label="Close health assessment"><X size={20} /></button>}
      </header>

      <form onSubmit={submit}>
        <div className="health-question-list">
          {healthQuestions.map(question => <fieldset className="health-question" key={question.key}>
            <legend>{question.label}</legend>
            <div className="health-answer-options">
              {(['Yes', 'No', 'Not sure'] as HealthAnswer[]).map(answer => <label key={answer}>
                <input
                  type="radio"
                  name={question.key}
                  value={answer}
                  checked={answers[question.key] === answer}
                  onChange={() => setAnswers(current => ({ ...current, [question.key]: answer }))}
                  required
                />
                <span>{answer}</span>
              </label>)}
            </div>
          </fieldset>)}
        </div>

        <fieldset className="health-extra">
          <legend>Which areas are affected by arthritis or your current symptoms?</legend>
          <p>Select all that apply. You can also choose “Not sure” or “No known joint involvement.”</p>
          <div className="health-joint-options">
            {jointAreas.map(area => <label key={area}>
              <input type="checkbox" checked={affectedJoints.includes(area)} disabled={jointInvolvement !== 'specified'} onChange={() => toggleJoint(area)} />
              <span>{area}</span>
            </label>)}
          </div>
          <div className="health-answer-options">
            {([
              ['unsure', 'Not sure'],
              ['none-known', 'No known joint involvement'],
            ] as const).map(([value, label]) => <label key={value}>
              <input
                type="radio"
                name="joint-involvement"
                checked={jointInvolvement === value}
                onChange={() => { setJointInvolvement(value); setAffectedJoints([]) }}
              />
              <span>{label}</span>
            </label>)}
          </div>
        </fieldset>

        <fieldset className="health-extra">
          <legend>Have you received medical clearance for exercise, if relevant?</legend>
          <div className="health-answer-options">
            {(['Yes', 'No', 'Not sure'] as HealthAnswer[]).map(answer => <label key={answer}>
              <input type="radio" name="medical-clearance" value={answer} checked={medicalClearance === answer} onChange={() => setMedicalClearance(answer)} />
              <span>{answer}</span>
            </label>)}
          </div>
        </fieldset>

        <label className="health-extra health-restrictions">
          <span>Restrictions or movements your clinician told you to avoid (optional details)</span>
          <textarea value={restrictionDetails} maxLength={500} onChange={event => setRestrictionDetails(event.target.value)} rows={3} />
        </label>

        <p className="health-disclaimer">If you have severe or sudden pain, seek medical evaluation rather than exercising. When the screening is uncertain, the exercise is withheld from recommendations and marked as needing clinician clearance. “Recommended” only means no listed screening flag was identified; it is not a claim of medical safety.</p>
        {error && <p className="health-form-error" role="alert">{error}</p>}
        <div className="health-form-actions">
          {!firstTime && onClose && <button type="button" className="health-cancel" onClick={onClose}>Cancel</button>}
          <button type="submit" className="save-button">{firstTime ? 'Save assessment and continue' : 'Save health preferences'} <Check size={16} /></button>
        </div>
      </form>
    </section>
  </div>
}
