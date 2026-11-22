export type HealthAnswer = 'Yes' | 'No' | 'Not sure'

export const healthQuestions = [
  { key: 'rheumatoidArthritis', label: 'Do you have Rheumatoid Arthritis (RA)?' },
  { key: 'otherArthritis', label: 'Do you have Osteoarthritis or other Arthritis?' },
  { key: 'osteoporosis', label: 'Do you have Osteoporosis or low bone density?' },
  { key: 'previousFracture', label: 'Have you ever had a bone fracture?' },
  { key: 'backPain', label: 'Do you experience back or spinal pain?' },
  { key: 'kneeProblems', label: 'Do you have knee pain or knee joint problems?' },
  { key: 'shoulderProblems', label: 'Do you have shoulder pain or shoulder joint problems?' },
  { key: 'wristElbowProblems', label: 'Do you have wrist or elbow pain?' },
  { key: 'ankleHipProblems', label: 'Do you have ankle or hip joint problems?' },
  { key: 'recentSurgery', label: 'Have you undergone any recent surgery or medical treatment?' },
  { key: 'activityRestrictions', label: 'Has your doctor or physiotherapist restricted any physical activities?' },
  { key: 'currentSymptoms', label: 'Do you currently experience pain, swelling, stiffness or reduced mobility?' },
  { key: 'raActiveDisease', label: 'If you have RA: is your disease currently active or flaring?' },
  { key: 'significantFatigue', label: 'Do you currently experience significant fatigue that affects activity?' },
  { key: 'severeAcutePain', label: 'Do you have severe or sudden/acute pain right now?' },
] as const

export type HealthQuestionKey = typeof healthQuestions[number]['key']

export const jointAreas = [
  'Back or spine',
  'Shoulder',
  'Elbow, wrist or hand',
  'Hip',
  'Knee',
  'Ankle or foot',
  'Other area',
] as const

export interface HealthAssessment {
  completedAt: string
  answers: Record<HealthQuestionKey, HealthAnswer>
  affectedJoints: string[]
  jointInvolvement: 'specified' | 'none-known' | 'unsure'
  medicalClearance: HealthAnswer
  restrictionDetails: string
}

export type ExerciseScreening =
  | { status: 'recommend'; reasons: [] }
  | { status: 'needs-clearance'; reasons: string[] }
  | { status: 'blocked'; reasons: string[] }

const noIssues: Record<HealthQuestionKey, HealthAnswer> = {
  rheumatoidArthritis: 'No',
  otherArthritis: 'No',
  osteoporosis: 'No',
  previousFracture: 'No',
  backPain: 'No',
  kneeProblems: 'No',
  shoulderProblems: 'No',
  wristElbowProblems: 'No',
  ankleHipProblems: 'No',
  recentSurgery: 'No',
  activityRestrictions: 'No',
  currentSymptoms: 'No',
  raActiveDisease: 'No',
  significantFatigue: 'No',
  severeAcutePain: 'No',
}

export const emptyHealthAssessment: Omit<HealthAssessment, 'completedAt'> = {
  answers: noIssues,
  affectedJoints: [],
  jointInvolvement: 'unsure',
  medicalClearance: 'Not sure',
  restrictionDetails: '',
}

function answerApplies(answer: HealthAnswer) {
  return answer !== 'No'
}

function traitsForExercise(exercise: {
  name: string
  primaryMuscles: string[]
  secondaryMuscles: string[]
  instructions: string[]
  movementSequence: string[]
  healthRestrictionTags: string[]
}) {
  const text = [
    exercise.name,
    ...exercise.primaryMuscles,
    ...exercise.secondaryMuscles,
    ...exercise.instructions,
    ...exercise.movementSequence,
    ...exercise.healthRestrictionTags,
  ].join(' ').toLowerCase()
  const has = (pattern: RegExp) => pattern.test(text)
  return {
    knee: has(/knee|squat|lunge|leg press|step-up|calf raise/),
    shoulder: has(/shoulder|chest|bench press|push.?up|dip|pulldown|pull-up|row|overhead/),
    wrist: has(/wrist|grip|barbell|dumbbell|kettlebell|push.?up|plank|pull-up|pulldown|farmer|plate pinch/),
    elbow: has(/elbow|curl|triceps|dip|pull-up|pulldown|row|press/),
    back: has(/back|spine|deadlift|hinge|bent.over|windmill|hyperextension|row/),
    hip: has(/hip|squat|lunge|leg|deadlift|hinge|step-up|knee raise/),
    ankle: has(/ankle|calf|standing|squat|lunge|step-up|walking/),
    highImpact: has(/plyo|jump|explosive|impact/),
    spinalFlexion: has(/crunch|sit-up|spinal flexion|round your back|rounding/),
    twisting: has(/twist|windmill|rotation|rotational/),
    overhead: has(/overhead|shoulder press|pulldown|pull-up|raise overhead/),
    jointLoading: has(/barbell|dumbbell|kettlebell|weighted|loaded|press|curl|squat|lunge|pull-up|pulldown|row|plank|push.?up|dip/),
  }
}

function jointRiskReasons(exercise: Parameters<typeof traitsForExercise>[0], area: string) {
  const traits = traitsForExercise(exercise)
  if (area === 'Back or spine' && (traits.back || traits.spinalFlexion || traits.twisting)) return 'spinal loading, bending or twisting'
  if (area === 'Shoulder' && traits.shoulder) return 'shoulder loading or range of motion'
  if (area === 'Elbow, wrist or hand' && (traits.elbow || traits.wrist)) return 'arm-joint loading or gripping'
  if (area === 'Hip' && traits.hip) return 'hip loading or range of motion'
  if (area === 'Knee' && traits.knee) return 'knee loading or bending'
  if (area === 'Ankle or foot' && traits.ankle) return 'ankle loading or balance demands'
  if (area === 'Other area' && traits.jointLoading) return 'loaded joint movement with an unspecified affected area'
  return null
}

export function screenExercise(exercise: Parameters<typeof traitsForExercise>[0], assessment: HealthAssessment): ExerciseScreening {
  const { answers } = assessment
  const traits = traitsForExercise(exercise)
  const reasons = new Set<string>()

  if (answers.severeAcutePain === 'Yes') {
    return { status: 'blocked', reasons: ['Severe or acute pain needs medical evaluation before exercise recommendations.'] }
  }
  if (answers.severeAcutePain === 'Not sure') {
    reasons.add('Uncertainty about severe or acute pain requires medical review before exercise.')
  }
  if (answerApplies(answers.previousFracture)) {
    reasons.add('Fracture location and healing status are unknown; obtain clinician clearance for exercise.')
  }
  if (answerApplies(answers.recentSurgery)) {
    reasons.add('Recovery needs after surgery or medical treatment require individualized clinician clearance.')
  }
  if (answerApplies(answers.activityRestrictions)) {
    reasons.add('Your clinician’s activity restrictions need to be reviewed against this exercise.')
  }
  if (answers.currentSymptoms === 'Not sure') {
    reasons.add('Current symptoms are uncertain; seek clinician guidance before exercising.')
  }
  if (answers.significantFatigue === 'Not sure' || answers.raActiveDisease === 'Not sure') {
    reasons.add('Uncertain disease activity or fatigue needs individualized guidance.')
  }

  if (answerApplies(answers.osteoporosis)) {
    if (traits.highImpact) reasons.add('High-impact movement may need modification with low bone density.')
    if (traits.spinalFlexion) reasons.add('Loaded or repeated spinal flexion may need modification with low bone density.')
    if (traits.twisting) reasons.add('Loaded spinal twisting may need modification with low bone density.')
  }
  if (answerApplies(answers.backPain) && (traits.back || traits.spinalFlexion || traits.twisting)) {
    reasons.add('This movement involves spinal loading, bending or twisting relevant to your back symptoms.')
  }
  if (answerApplies(answers.kneeProblems) && traits.knee) {
    reasons.add('This movement involves knee loading or bending relevant to your knee symptoms.')
  }
  if (answerApplies(answers.shoulderProblems) && (traits.shoulder || traits.overhead)) {
    reasons.add('This movement loads or moves the shoulder relevant to your shoulder symptoms.')
  }
  if (answerApplies(answers.wristElbowProblems) && (traits.wrist || traits.elbow)) {
    reasons.add('This movement may load the wrist or elbow or require gripping.')
  }
  if (answerApplies(answers.ankleHipProblems)) {
    if (traits.hip) reasons.add('This movement involves hip loading or range of motion.')
    if (traits.ankle) reasons.add('This movement involves ankle loading, balance or weight bearing.')
  }

  const arthritisPresent = answerApplies(answers.rheumatoidArthritis) || answerApplies(answers.otherArthritis)
  if (arthritisPresent) {
    if (assessment.jointInvolvement === 'unsure' && traits.jointLoading) {
      reasons.add('Affected joint involvement is uncertain; a clinician should review this loaded movement.')
    } else if (assessment.jointInvolvement === 'specified') {
      for (const area of assessment.affectedJoints) {
        const risk = jointRiskReasons(exercise, area)
        if (risk) reasons.add(`This exercise involves ${risk} in an area you identified.`)
      }
    }
    if (answers.rheumatoidArthritis !== 'No' && traits.jointLoading &&
      (answers.raActiveDisease !== 'No' || answers.currentSymptoms !== 'No' || answers.significantFatigue !== 'No')) {
      reasons.add('RA activity, symptoms or fatigue may change exercise tolerance; confirm an appropriate modification with your clinician.')
    }
  }

  if (answers.currentSymptoms === 'Yes') {
    for (const area of assessment.affectedJoints) {
      const risk = jointRiskReasons(exercise, area)
      if (risk) reasons.add(`This exercise involves ${risk} in an area you identified as symptomatic.`)
    }
  }

  if (answers.currentSymptoms === 'Yes' && assessment.affectedJoints.length === 0 && traits.jointLoading) {
    reasons.add('The area affected by your current symptoms is unspecified; obtain guidance before loaded movement.')
  }

  return reasons.size
    ? { status: 'needs-clearance', reasons: [...reasons] }
    : { status: 'recommend', reasons: [] }
}
