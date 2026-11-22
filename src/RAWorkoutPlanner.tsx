import { useEffect, useState } from 'react'
import { Activity, Clock3, Dumbbell, HeartPulse, ShieldAlert } from 'lucide-react'
import type { Goal } from './data'
import type { HealthAssessment } from './health'

type PlanId = 'weight-loss' | 'cardio' | 'strength' | 'general' | 'mobility'
type WorkoutKind = 'cardio' | 'strength' | 'mobility'

interface WorkoutOption {
  name: string
  kind: WorkoutKind
  jointRisks: string[]
  duration: string
  sets?: string
  rest?: string
  intensity: string
  alternative: string
}

interface WorkoutPlan {
  id: PlanId
  title: string
  description: string
  warmup: string
  options: WorkoutOption[]
}

const cardioOptions: WorkoutOption[] = [
  { name: 'Stationary cycling', kind: 'cardio', jointRisks: ['Hip', 'Knee', 'Ankle or foot'], duration: '5–20 min', intensity: 'Low; easy cadence and resistance', alternative: 'Recumbent cycling or seated cardio' },
  { name: 'Recumbent cycling', kind: 'cardio', jointRisks: ['Hip', 'Knee', 'Ankle or foot'], duration: '5–20 min', intensity: 'Low; light resistance', alternative: 'Seated cardio with comfortable range' },
  { name: 'Treadmill walking', kind: 'cardio', jointRisks: ['Hip', 'Knee', 'Ankle or foot'], duration: '5–20 min', intensity: 'Low; flat surface, comfortable pace', alternative: 'Recumbent cycling or water walking' },
  { name: 'Outdoor flat-surface walking', kind: 'cardio', jointRisks: ['Hip', 'Knee', 'Ankle or foot'], duration: '5–20 min', intensity: 'Low; even ground and easy pace', alternative: 'Seated cardio or water walking' },
  { name: 'Swimming', kind: 'cardio', jointRisks: ['Shoulder', 'Elbow, wrist or hand', 'Hip', 'Knee', 'Ankle or foot'], duration: '5–20 min', intensity: 'Low; relaxed stroke', alternative: 'Water walking; avoid strokes that irritate joints' },
  { name: 'Water walking', kind: 'cardio', jointRisks: ['Hip', 'Knee', 'Ankle or foot'], duration: '5–20 min', intensity: 'Low; shallow water, supported if needed', alternative: 'Seated cardio or comfortable pool movement' },
  { name: 'Aquatic aerobics', kind: 'cardio', jointRisks: ['Shoulder', 'Elbow, wrist or hand', 'Hip', 'Knee', 'Ankle or foot'], duration: '5–15 min', intensity: 'Low; small, comfortable movements', alternative: 'Water walking or seated cardio' },
  { name: 'Low-impact elliptical', kind: 'cardio', jointRisks: ['Shoulder', 'Elbow, wrist or hand', 'Hip', 'Knee', 'Ankle or foot'], duration: '5–15 min', intensity: 'Low; minimal resistance', alternative: 'Stationary cycling or seated cardio' },
  { name: 'Seated cardio', kind: 'cardio', jointRisks: ['Shoulder', 'Elbow, wrist or hand', 'Hip', 'Knee', 'Ankle or foot'], duration: '5–15 min', intensity: 'Low; move only comfortable joints', alternative: 'Gentle movement of unaffected joints, or rest' },
  { name: 'Seated arm-ergometer cardio', kind: 'cardio', jointRisks: ['Shoulder', 'Elbow, wrist or hand'], duration: '5–15 min', intensity: 'Low; light resistance and comfortable arm range', alternative: 'Seated cardio with comfortable joints' },
  { name: 'Low-impact aerobic movements', kind: 'cardio', jointRisks: ['Shoulder', 'Elbow, wrist or hand', 'Hip', 'Knee', 'Ankle or foot'], duration: '5–15 min', intensity: 'Low; no jumping or quick direction changes', alternative: 'Seated cardio or water walking' },
  { name: 'Low-impact circuit training', kind: 'cardio', jointRisks: ['Shoulder', 'Elbow, wrist or hand', 'Hip', 'Knee', 'Ankle or foot', 'Back or spine'], duration: '5–15 min', intensity: 'Low; one easy round with rests', alternative: 'Choose individually screened seated strength or cardio options' },
]

const strengthOptions: WorkoutOption[] = [
  { name: 'Resistance band training', kind: 'strength', jointRisks: ['Shoulder', 'Elbow, wrist or hand', 'Back or spine', 'Hip', 'Knee'], duration: '1–2 sets of 8–10', sets: 'Rest 60–90 sec', intensity: 'Light band; smooth, pain-free range', alternative: 'Seated strength or a lighter band' },
  { name: 'Light dumbbell training', kind: 'strength', jointRisks: ['Shoulder', 'Elbow, wrist or hand', 'Back or spine'], duration: '1–2 sets of 8–10', sets: 'Rest 60–90 sec', intensity: 'Very light load; comfortable grip', alternative: 'Resistance band or machine with a comfortable grip' },
  { name: 'Seated strength exercises', kind: 'strength', jointRisks: ['Shoulder', 'Elbow, wrist or hand', 'Hip', 'Knee'], duration: '1–2 sets of 8–10', sets: 'Rest 60–90 sec', intensity: 'Light effort; supported posture', alternative: 'Train only a comfortable, unaffected area or rest' },
  { name: 'Machine-based strength training', kind: 'strength', jointRisks: ['Shoulder', 'Elbow, wrist or hand', 'Back or spine', 'Hip', 'Knee', 'Ankle or foot'], duration: '1–2 sets of 8–10', sets: 'Rest 60–90 sec', intensity: 'Lowest comfortable resistance; controlled range', alternative: 'Seated strength or a clinician-approved machine setup' },
  { name: 'Supported squat or sit-to-stand', kind: 'strength', jointRisks: ['Hip', 'Knee', 'Ankle or foot', 'Back or spine'], duration: '1–2 sets of 5–8', sets: 'Rest 60–90 sec', intensity: 'Use a high chair and sturdy support', alternative: 'Seated knee extension only if comfortable, or skip' },
  { name: 'Gentle core strengthening', kind: 'strength', jointRisks: ['Back or spine', 'Shoulder', 'Hip'], duration: '1–2 sets of 5–8', sets: 'Rest 60–90 sec', intensity: 'Supported, steady breathing; no painful bending/twisting', alternative: 'Seated abdominal brace, if comfortable' },
  { name: 'Glute and leg strengthening', kind: 'strength', jointRisks: ['Hip', 'Knee', 'Ankle or foot', 'Back or spine'], duration: '1–2 sets of 8–10', sets: 'Rest 60–90 sec', intensity: 'Light resistance; stable support', alternative: 'Seated leg movement that avoids painful joints' },
  { name: 'Back strengthening', kind: 'strength', jointRisks: ['Back or spine', 'Shoulder', 'Elbow, wrist or hand'], duration: '1–2 sets of 8–10', sets: 'Rest 60–90 sec', intensity: 'Supported position; light resistance', alternative: 'Seated posture exercise with no resistance' },
  { name: 'Chest and arm strengthening', kind: 'strength', jointRisks: ['Shoulder', 'Elbow, wrist or hand', 'Back or spine'], duration: '1–2 sets of 8–10', sets: 'Rest 60–90 sec', intensity: 'Light resistance; avoid overhead or painful gripping', alternative: 'Seated band press with a comfortable range, or skip' },
]

const recoveryOptions: WorkoutOption[] = [
  { name: 'Gentle movement of unaffected joints', kind: 'mobility', jointRisks: [], duration: '1–5 min as comfortable', intensity: 'Very gentle; pain-free range only', alternative: 'Rest; do not move a painful or swollen joint' },
]

const plans: WorkoutPlan[] = [
  { id: 'weight-loss', title: 'RA Weight Loss', description: 'Low-impact aerobic choices to support gradual weight loss; pair with sustainable nutrition habits.', warmup: '5 minutes of easy, comfortable movement. Keep painful or swollen joints unloaded.', options: [...cardioOptions, ...strengthOptions.slice(2, 3)] },
  { id: 'cardio', title: 'RA Cardio', description: 'Build cardiovascular fitness with a conversational pace and options for different joints.', warmup: '5 minutes at a very easy pace on the same comfortable activity you choose for the main session.', options: cardioOptions },
  { id: 'strength', title: 'RA Strength Training', description: 'Build strength with light resistance, supported positions, and generous recovery between sets.', warmup: '5 minutes of comfortable, pain-free movement; do not force joint range.', options: strengthOptions },
  { id: 'general', title: 'RA General Fitness', description: 'A manageable blend of low-impact cardio and light strength work; choose a suitable option.', warmup: '5 minutes of easy movement using joints that feel comfortable today.', options: [...cardioOptions.slice(0, 4), ...strengthOptions.slice(2, 5)] },
  { id: 'mobility', title: 'RA Mobility and Recovery', description: 'A recovery-focused option for days when gentle movement feels appropriate; rest is also a valid choice.', warmup: 'Begin with relaxed breathing and check how symptoms feel before moving.', options: recoveryOptions },
]

function planForGoal(goal: Goal): PlanId {
  if (['Lose weight', 'Weight Loss', 'Fat Loss'].includes(goal)) return 'weight-loss'
  if (['Cardiovascular Fitness', 'Stamina and Endurance'].includes(goal)) return 'cardio'
  if (['Build muscle', 'Muscle Strength', 'Body Toning'].includes(goal)) return 'strength'
  if (goal === 'Mobility and Flexibility') return 'mobility'
  return 'general'
}

interface RAWorkoutPlannerProps {
  assessment: HealthAssessment
  goal: Goal
  onLogWorkout: (minutes: number, cardioMinutes: number, includesStrength: boolean, intensity: 'Low' | 'Moderate') => void
}

export default function RAWorkoutPlanner({ assessment, goal, onLogWorkout }: RAWorkoutPlannerProps) {
  const [selectedPlan, setSelectedPlan] = useState<PlanId>(() => planForGoal(goal))
  const [duration, setDuration] = useState(10)
  const [intensity, setIntensity] = useState<'Low' | 'Moderate'>('Low')
  const [selectedOptionName, setSelectedOptionName] = useState('')
  const [flareUp, setFlareUp] = useState(
    assessment.answers.raActiveDisease === 'Yes',
  )
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    setFlareUp(assessment.answers.raActiveDisease === 'Yes')
  }, [assessment.answers.raActiveDisease])

  useEffect(() => {
    setSelectedPlan(planForGoal(goal))
  }, [goal])

  useEffect(() => {
    setDuration(selectedPlan === 'mobility' ? 5 : 10)
    setSelectedOptionName('')
  }, [selectedPlan])

  const activePlan = plans.find(plan => plan.id === selectedPlan) ?? plans[0]
  const acutePain = assessment.answers.severeAcutePain !== 'No'
  const needsClinicianReview = assessment.answers.activityRestrictions !== 'No' ||
    assessment.answers.previousFracture !== 'No' ||
    assessment.answers.recentSurgery !== 'No'
  const limitedTolerance = assessment.answers.currentSymptoms === 'Yes' || assessment.answers.significantFatigue === 'Yes'
  const maxDuration = selectedPlan === 'mobility' ? 5 : flareUp || limitedTolerance ? 15 : 30
  const activeDuration = Math.min(duration, maxDuration)
  const activeIntensity = flareUp || limitedTolerance ? 'Low' : intensity
  const visibleOptions = acutePain || needsClinicianReview
    ? []
    : flareUp
      ? assessment.jointInvolvement !== 'unsure'
        ? recoveryOptions
        : []
      : activePlan.options.filter(option => {
        if (assessment.jointInvolvement === 'unsure') return option.jointRisks.length === 0
        if (assessment.affectedJoints.includes('Other area') && option.jointRisks.length > 0) return false
        if (assessment.jointInvolvement === 'none-known') return true
        return !option.jointRisks.some(joint => assessment.affectedJoints.includes(joint))
      })

  function recordFeedback(value: 'comfortable' | 'fatigue' | 'flare') {
    setFeedback(value)
    if (value === 'comfortable') {
      setFlareUp(false)
      setIntensity('Low')
    } else {
      setFlareUp(true)
      setIntensity('Low')
      setSelectedPlan('mobility')
    }
  }

  const selectedOption = visibleOptions.find(option => option.name === selectedOptionName) ?? visibleOptions[0]
  const sessionMinutes = activeDuration + 10
  const cardioMinutes = selectedOption?.kind === 'cardio' ? activeDuration : 0
  const includesStrength = selectedOption?.kind === 'strength'

  return <section className="ra-workout-planner" aria-labelledby="ra-workout-heading">
    <div className="ra-workout-heading">
      <div>
        <span className="eyebrow"><span className="eyebrow-line" /> ADAPTED FITNESS OPTIONS</span>
        <h2 id="ra-workout-heading">Fitness that works with your RA</h2>
        <p>RA does not rule out regular fitness. Options are screened against the joint areas you reported; choose only movements that feel comfortable.</p>
      </div>
      <span className="ra-plan-badge"><HeartPulse size={15} /> Joint-aware plan</span>
    </div>

    <div className="ra-plan-tabs" role="group" aria-label="RA workout plans">
      {plans.map(plan => <button
        type="button"
        key={plan.id}
        className={selectedPlan === plan.id ? 'selected' : ''}
        aria-pressed={selectedPlan === plan.id}
        onClick={() => { setSelectedPlan(plan.id); setSelectedOptionName('') }}
      >{plan.title}</button>)}
    </div>

    <article className="ra-plan-card">
      <div className="ra-plan-card-heading">
        <div><h3>{activePlan.title}</h3><p>{activePlan.description}</p></div>
        <span><Activity size={14} /> Low impact first</span>
      </div>

      <div className="ra-plan-controls">
        <label>
          <span>Main activity duration: {activeDuration} min</span>
          <input type="range" min="5" max={maxDuration} step="5" value={activeDuration} onChange={event => setDuration(Number(event.target.value))} disabled={flareUp || acutePain || needsClinicianReview || selectedPlan === 'mobility'} />
        </label>
        <label>
          <span>Effort level</span>
          <select value={activeIntensity} onChange={event => setIntensity(event.target.value as 'Low' | 'Moderate')} disabled={flareUp || acutePain || needsClinicianReview || limitedTolerance}>
            <option value="Low">Low — easy, conversational pace</option>
            <option value="Moderate" disabled={limitedTolerance}>Moderate — comfortable, still able to talk</option>
          </select>
        </label>
      </div>

      {(flareUp || acutePain) && <div className="ra-flare-banner" role="status">
        <ShieldAlert size={18} />
        <span><b>{acutePain ? 'Pause exercise.' : needsClinicianReview ? 'Clinician review needed.' : 'Flare-up / symptoms mode is on.'}</b> {acutePain
          ? 'Severe or sudden pain is reported or uncertain; no workout is recommended until you have medical guidance.'
          : needsClinicianReview
            ? 'Your reported restriction, fracture, or recent surgery needs individualized review before exercise. Follow your clinician’s instructions.'
          : 'Normal cardio and strength work is paused. Rest, or use only gentle movement that avoids painful or swollen joints when you know which joints are unaffected.'}</span>
      </div>}

      {!acutePain && !needsClinicianReview && <div className="ra-session-structure">
        <div><b>Warm-up · 5 min</b><span>{activePlan.warmup}</span></div>
        <div><b>Main activity · {flareUp ? 'up to 5 min' : `${activeDuration} min`}</b><span>{flareUp ? 'Recovery only, or rest. Do not exercise through pain, swelling, or significant fatigue.' : `${activeIntensity} effort; ${selectedOption?.kind === 'strength' ? '1–2 comfortable sets with 60–90 sec rest' : 'take breaks whenever needed; build time gradually only while comfortable.'}`}</span></div>
        <div><b>Cool-down · 5 min</b><span>Slow down and rest. Use only comfortable, pain-free movement; no forced stretches.</span></div>
      </div>}

      <div className="ra-exercise-options">
        <h4>{flareUp ? 'Recovery choices' : 'Joint-screened activity options'}</h4>
        {visibleOptions.length
          ? <div className="ra-exercise-grid">{visibleOptions.map(option => <article key={option.name} className="ra-exercise-card">
            <label className="ra-exercise-title"><span><input type="radio" name="ra-workout-choice" checked={selectedOption?.name === option.name} onChange={() => setSelectedOptionName(option.name)} /> <b>{option.name}</b></span><span>{option.kind === 'strength' ? <Dumbbell size={13} /> : <Clock3 size={13} />} {option.duration}</span></label>
            {option.sets && <p>{option.sets}</p>}
            <p><b>Intensity:</b> {flareUp ? 'Very gentle and pain-free only' : activeIntensity === 'Moderate' && option.kind === 'cardio' ? 'Moderate only if tolerated; keep a conversational pace' : option.intensity}</p>
            <p><b>Screened alternative:</b> {visibleOptions.find(candidate => candidate.name !== option.name && candidate.kind === option.kind)?.name ?? visibleOptions.find(candidate => candidate.name !== option.name)?.name ?? 'Rest or ask your clinician about another suitable option'}</p>
            <small>{option.jointRisks.length ? `Screened for: ${option.jointRisks.join(', ')}` : 'Avoid every painful or swollen joint.'}</small>
          </article>)}</div>
          : <p className="ra-no-options">{acutePain
            ? 'Seek medical evaluation before exercising.'
            : flareUp
              ? 'Rest is appropriate. Because affected joints are not specified, this plan cannot identify a movement to recommend during a flare.'
                : needsClinicianReview
                  ? 'Follow your clinician’s restrictions and get individualized review before choosing an exercise.'
              : assessment.jointInvolvement === 'unsure'
                ? 'Affected joint areas are not specified, so this plan cannot screen loaded movement. Update your assessment or ask your clinician about suitable options.'
                : 'No activity in this plan passed the affected-joint screen. Try another plan or discuss a suitable alternative with your clinician.'}</p>}
      </div>

      {!flareUp && !acutePain && <p className="ra-progression-note">Start with the shortest comfortable session. After sessions that remain comfortable during and afterward, consider adding up to 5 minutes gradually. Stop and reduce activity if pain, swelling, or unusual fatigue appears.</p>}

      <fieldset className="ra-symptom-feedback">
        <legend>How are your symptoms today?</legend>
        <div>
          <button type="button" className={feedback === 'comfortable' ? 'selected' : ''} onClick={() => recordFeedback('comfortable')}>Comfortable</button>
          <button type="button" className={feedback === 'fatigue' ? 'selected' : ''} onClick={() => recordFeedback('fatigue')}>More fatigue or discomfort</button>
          <button type="button" className={feedback === 'flare' ? 'selected' : ''} onClick={() => recordFeedback('flare')}>Flare-up or swelling</button>
        </div>
        {feedback && <p role="status">{feedback === 'comfortable'
          ? 'Thanks. Keep progression gradual and remain at an easy effort today.'
          : 'The plan has switched to recovery mode. Rest is encouraged; do not work through pain, swelling, or significant fatigue.'}</p>}
      </fieldset>

      {!flareUp && !acutePain && !needsClinicianReview && visibleOptions.length > 0 && <button
        type="button"
        className="ra-log-workout"
        onClick={() => onLogWorkout(sessionMinutes, cardioMinutes, Boolean(includesStrength), activeIntensity)}
      >Log completed session · {sessionMinutes} min</button>}
      <p className="ra-safety-note">General wellness guidance only, not medical clearance. Follow clinician restrictions. If a movement causes pain or swelling, stop it and choose rest or a comfortable alternative.</p>
    </article>
  </section>
}
