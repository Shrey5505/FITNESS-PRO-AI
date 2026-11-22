export const muscleGroups = ['Chest', 'Back', 'Biceps', 'Triceps', 'Legs', 'Abs', 'Forearm', 'Lats'] as const
export type ExerciseMuscleGroup = typeof muscleGroups[number]

export const workoutLocations = ['Gym', 'Home', 'Garden / Outdoor'] as const
export type WorkoutLocation = typeof workoutLocations[number]

export const exerciseDifficulties = ['Beginner', 'Intermediate', 'Advanced'] as const
export type ExerciseDifficulty = typeof exerciseDifficulties[number]

export const healthRestrictionOptions = [
  { value: 'wrist', label: 'Wrist loading' },
  { value: 'shoulder', label: 'Shoulder loading' },
  { value: 'knee', label: 'Knee loading' },
  { value: 'lower-back', label: 'Lower-back loading' },
] as const
export type HealthRestrictionTag = typeof healthRestrictionOptions[number]['value']

export interface ExerciseLibraryItem {
  id: string
  name: string
  muscleGroups: ExerciseMuscleGroup[]
  primaryMuscles: string[]
  secondaryMuscles: string[]
  equipment: string
  locations: WorkoutLocation[]
  difficulty: ExerciseDifficulty
  sets: number
  reps: string
  restSeconds: number
  startingPosition: string
  movementSequence: string[]
  instructions: string[]
  commonMistakes: string[]
  safetyInstructions: string[]
  variations: Record<Lowercase<ExerciseDifficulty>, string>
  healthRestrictionTags: HealthRestrictionTag[]
  healthNote: string
  demonstration: {
    type: 'step-by-step-image-sequence'
    frames: [string, string]
    frameLabels: [string, string]
    durationSeconds: null
    loops: false
    profileGenderSpecific: false
    note: string
    source: string
    sourceUrl: string
    license: string
    licenseUrl: string
  }
  source: {
    dataset: string
    url: string
    license: string
    originalDifficulty: string
    originalEquipment: string | null
    originalPrimaryMuscles: string[]
  }
  legacy3d?: {
    clip: string
    id: string
    name: string
    category: string
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(item => typeof item === 'string')
}

function isExerciseLibraryItem(value: unknown): value is ExerciseLibraryItem {
  if (!isRecord(value) || !isRecord(value.demonstration) || !isRecord(value.source) || !isRecord(value.variations)) return false
  const demo = value.demonstration
  const source = value.source
  const variations = value.variations
  const legacy3d = value.legacy3d

  return typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    isStringArray(value.muscleGroups) &&
    value.muscleGroups.every(group => muscleGroups.includes(group as ExerciseMuscleGroup)) &&
    isStringArray(value.primaryMuscles) &&
    isStringArray(value.secondaryMuscles) &&
    typeof value.equipment === 'string' &&
    isStringArray(value.locations) &&
    value.locations.every(location => workoutLocations.includes(location as WorkoutLocation)) &&
    typeof value.difficulty === 'string' &&
    exerciseDifficulties.includes(value.difficulty as ExerciseDifficulty) &&
    typeof value.sets === 'number' && Number.isInteger(value.sets) &&
    typeof value.reps === 'string' &&
    typeof value.restSeconds === 'number' &&
    typeof value.startingPosition === 'string' &&
    isStringArray(value.movementSequence) &&
    isStringArray(value.instructions) &&
    isStringArray(value.commonMistakes) &&
    isStringArray(value.safetyInstructions) &&
    typeof variations.beginner === 'string' &&
    typeof variations.intermediate === 'string' &&
    typeof variations.advanced === 'string' &&
    isStringArray(value.healthRestrictionTags) &&
    value.healthRestrictionTags.every(tag => healthRestrictionOptions.some(option => option.value === tag)) &&
    typeof value.healthNote === 'string' &&
    demo.type === 'step-by-step-image-sequence' &&
    Array.isArray(demo.frames) && demo.frames.length === 2 && isStringArray(demo.frames) &&
    Array.isArray(demo.frameLabels) && demo.frameLabels.length === 2 && isStringArray(demo.frameLabels) &&
    demo.durationSeconds === null && demo.loops === false && demo.profileGenderSpecific === false &&
    typeof demo.note === 'string' &&
    typeof demo.source === 'string' &&
    typeof demo.sourceUrl === 'string' &&
    typeof demo.license === 'string' &&
    typeof demo.licenseUrl === 'string' &&
    typeof source.dataset === 'string' &&
    typeof source.url === 'string' &&
    typeof source.license === 'string' &&
    typeof source.originalDifficulty === 'string' &&
    (typeof source.originalEquipment === 'string' || source.originalEquipment === null) &&
    isStringArray(source.originalPrimaryMuscles) &&
    (legacy3d === undefined || (isRecord(legacy3d) &&
      typeof legacy3d.clip === 'string' &&
      typeof legacy3d.id === 'string' &&
      typeof legacy3d.name === 'string' &&
      typeof legacy3d.category === 'string'))
}

function isExerciseLibrary(value: unknown): value is ExerciseLibraryItem[] {
  return Array.isArray(value) && value.every(isExerciseLibraryItem)
}

export async function loadExerciseLibrary(): Promise<ExerciseLibraryItem[]> {
  const response = await fetch('/data/exercise-library.json')
  if (!response.ok) {
    throw new Error(`Exercise library request failed with status ${response.status}.`)
  }

  const records: unknown = await response.json()
  if (!isExerciseLibrary(records)) {
    throw new Error('Exercise library data is invalid. Check public/data/exercise-library.json against ExerciseLibraryItem.')
  }
  return records
}
