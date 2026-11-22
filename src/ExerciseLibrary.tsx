import { useEffect, useMemo, useState } from 'react'
import { Activity, Clock3, Dumbbell, Filter, RotateCcw, Search, ShieldAlert } from 'lucide-react'
import type { HealthAssessment } from './health'
import { screenExercise } from './health'
import type { Goal } from './data'
import RAWorkoutPlanner from './RAWorkoutPlanner'
import {
  exerciseDifficulties, healthRestrictionOptions, loadExerciseLibrary, muscleGroups, workoutLocations,
} from './exerciseLibraryData'
import type {
  ExerciseDifficulty, ExerciseLibraryItem, ExerciseMuscleGroup, HealthRestrictionTag, WorkoutLocation,
} from './exerciseLibraryData'

interface ExerciseLibraryProps {
  healthAssessment: HealthAssessment
  goal: Goal
  onLogWorkout: (minutes: number, cardioMinutes: number, includesStrength: boolean, intensity: 'Low' | 'Moderate') => void
}

const allFilter = 'All'

export default function ExerciseLibrary({ healthAssessment, goal, onLogWorkout }: ExerciseLibraryProps) {
  const [libraryData, setLibraryData] = useState<ExerciseLibraryItem[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [query, setQuery] = useState('')
  const [muscleFilter, setMuscleFilter] = useState<ExerciseMuscleGroup | typeof allFilter>(allFilter)
  const [locationFilter, setLocationFilter] = useState<WorkoutLocation | typeof allFilter>(allFilter)
  const [equipmentFilter, setEquipmentFilter] = useState(allFilter)
  const [difficultyFilter, setDifficultyFilter] = useState<ExerciseDifficulty | typeof allFilter>(allFilter)
  const [healthFilter, setHealthFilter] = useState<HealthRestrictionTag | typeof allFilter>(allFilter)
  const [showFilteredReasons, setShowFilteredReasons] = useState(false)

  useEffect(() => {
    let active = true
    setLoadError(null)
    void loadExerciseLibrary()
      .then(records => {
        if (active) setLibraryData(records)
      })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : 'Exercise library could not be loaded.')
      })
    return () => { active = false }
  }, [loadAttempt])

  const exercises = libraryData ?? []
  const screenedExercises = useMemo(
    () => exercises.map(exercise => ({ exercise, screening: screenExercise(exercise, healthAssessment) })),
    [exercises, healthAssessment],
  )
  const recommendations = screenedExercises.filter(item => item.screening.status === 'recommend')
  const flaggedExercises = screenedExercises.filter(item => item.screening.status !== 'recommend')
  const equipmentOptions = useMemo(
    () => [...new Set(exercises.map(exercise => exercise.equipment))].sort(),
    [exercises],
  )

  const filteredExercises = useMemo(() => {
    const searchTerm = query.trim().toLowerCase()
    return recommendations.filter(({ exercise }) =>
      (!searchTerm || [
        exercise.name,
        exercise.equipment,
        ...exercise.muscleGroups,
        ...exercise.primaryMuscles,
        ...exercise.secondaryMuscles,
      ].some(value => value.toLowerCase().includes(searchTerm))) &&
      (muscleFilter === allFilter || exercise.muscleGroups.includes(muscleFilter)) &&
      (locationFilter === allFilter || exercise.locations.includes(locationFilter)) &&
      (equipmentFilter === allFilter || exercise.equipment === equipmentFilter) &&
      (difficultyFilter === allFilter || exercise.difficulty === difficultyFilter) &&
      (healthFilter === allFilter || !exercise.healthRestrictionTags.includes(healthFilter)),
    )
  }, [difficultyFilter, equipmentFilter, healthFilter, locationFilter, muscleFilter, query, recommendations])

  function resetFilters() {
    setQuery('')
    setMuscleFilter(allFilter)
    setLocationFilter(allFilter)
    setEquipmentFilter(allFilter)
    setDifficultyFilter(allFilter)
    setHealthFilter(allFilter)
  }

  if (loadError) return <section className="exercise-library" aria-label="Exercise library">
    <div className="empty-state library-empty" role="alert">
      <Dumbbell size={24} />
      <b>Exercise library could not be loaded</b>
      <span>{loadError}</span>
      <button className="filter-reset" onClick={() => { setLibraryData(null); setLoadAttempt(current => current + 1) }}>Try again</button>
    </div>
  </section>

  if (!libraryData) return <div className="library-loading" role="status">Loading exercise library…</div>

  return <section className="exercise-library" aria-label="Exercise library">
    {healthAssessment.answers.rheumatoidArthritis === 'Yes' && <RAWorkoutPlanner
      assessment={healthAssessment}
      goal={goal}
      onLogWorkout={onLogWorkout}
    />}
    <div className="library-summary">
      <div>
        <div className="eyebrow"><span className="eyebrow-line" /> EXERCISE LIBRARY</div>
        <h2>{filteredExercises.length} recommended · {flaggedExercises.length} withheld for review</h2>
        <p>All {libraryData.length} catalog exercises are screened against your saved health assessment before recommendations are shown.</p>
      </div>
      <span className="library-profile"><Activity size={15} /> Health screening active</span>
    </div>

    {flaggedExercises.some(item => item.screening.status === 'blocked') && <div className="health-stop-banner" role="alert">
      <ShieldAlert size={18} />
      <span><b>Pause exercise recommendations.</b> Your assessment reports severe or acute pain. Please seek medical evaluation instead of starting a workout.</span>
    </div>}

    <div className="location-category-tabs" role="group" aria-label="Workout location categories">
      <span>WORKOUT LOCATION</span>
      <div>
        <button className={locationFilter === allFilter ? 'selected' : ''} aria-pressed={locationFilter === allFilter} onClick={() => setLocationFilter(allFilter)}>All locations</button>
        {workoutLocations.map(location => <button
          key={location}
          className={locationFilter === location ? 'selected' : ''}
          aria-pressed={locationFilter === location}
          onClick={() => setLocationFilter(location)}
        >{location}</button>)}
      </div>
    </div>

    <div className="library-filters" aria-label="Exercise filters">
      <label className="library-search">
        <Search size={16} aria-hidden="true" />
        <span className="visually-hidden">Search exercises</span>
        <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search exercise, muscle, equipment…" />
      </label>
      <label className="library-filter">
        <span>Muscle group</span>
        <select value={muscleFilter} onChange={event => setMuscleFilter(event.target.value as ExerciseMuscleGroup | typeof allFilter)}>
          <option value={allFilter}>All muscle groups</option>
          {muscleGroups.map(group => <option key={group}>{group}</option>)}
        </select>
      </label>
      <label className="library-filter">
        <span>Equipment</span>
        <select value={equipmentFilter} onChange={event => setEquipmentFilter(event.target.value)}>
          <option value={allFilter}>All equipment</option>
          {equipmentOptions.map(equipment => <option key={equipment}>{equipment}</option>)}
        </select>
      </label>
      <label className="library-filter">
        <span>Difficulty</span>
        <select value={difficultyFilter} onChange={event => setDifficultyFilter(event.target.value as ExerciseDifficulty | typeof allFilter)}>
          <option value={allFilter}>All levels</option>
          {exerciseDifficulties.map(difficulty => <option key={difficulty}>{difficulty}</option>)}
        </select>
      </label>
      <label className="library-filter">
        <span>Health restrictions</span>
        <select value={healthFilter} onChange={event => setHealthFilter(event.target.value as HealthRestrictionTag | typeof allFilter)}>
          <option value={allFilter}>Show all (review notes)</option>
          {healthRestrictionOptions.map(option => <option value={option.value} key={option.value}>Hide: {option.label}</option>)}
        </select>
      </label>
      <button className="filter-reset" onClick={resetFilters}><RotateCcw size={14} /> Reset filters</button>
    </div>

    <p className="health-filter-note"><Filter size={14} /> Exercises with a possible conflict or uncertain fit are withheld; “recommended” is not a medical-safety claim. Changing your saved health answers recalculates this list immediately.</p>

    {flaggedExercises.length > 0 && <div className="health-filtered-explanation">
      <button type="button" aria-expanded={showFilteredReasons} onClick={() => setShowFilteredReasons(value => !value)}>
        {showFilteredReasons ? 'Hide' : 'Review'} filtered exercise explanations ({flaggedExercises.length})
      </button>
      {showFilteredReasons && <ul>
        {flaggedExercises.map(({ exercise, screening }) => <li key={exercise.id}>
          <b>{exercise.name}</b>
          <span>{screening.status === 'blocked' ? 'Not recommended while you report severe or acute pain.' : screening.reasons.join(' ')}</span>
        </li>)}
      </ul>}
    </div>}

    {filteredExercises.length
      ? <div className="exercise-card-grid">
        {filteredExercises.map(({ exercise }) => <ExerciseCard
          key={exercise.id}
          exercise={exercise}
        />)}
      </div>
      : <div className="empty-state library-empty"><Dumbbell size={24} /><b>No exercises match these filters</b><span>Try changing a filter or clearing the search.</span></div>}
  </section>
}

interface ExerciseCardProps {
  exercise: ExerciseLibraryItem
}

function ExerciseCard({ exercise }: ExerciseCardProps) {
  const [failedFrames, setFailedFrames] = useState<number[]>([])

  return <article className="exercise-card" aria-labelledby={`exercise-${exercise.id}`}>
    <div className="exercise-card-demo">
      <div className="exercise-video-placeholder">
        <h4 className="demo-section-label">Video demonstration</h4>
        <p>No exercise-specific licensed motion video is available in this library. Static images are not presented as animation.</p>
      </div>
      <h4 className="demo-section-label">Photo instructions</h4>
      <div className="exercise-demo-frames">
        {exercise.demonstration.frames.map((frame, index) => <figure key={frame}>
          {failedFrames.includes(index)
            ? <div className="exercise-frame-error" role="alert">This demonstration frame could not be loaded.</div>
            : <img
              src={frame}
              alt={`${exercise.demonstration.frameLabels[index]} for ${exercise.name}`}
              loading="lazy"
              decoding="async"
              onError={() => setFailedFrames(current => [...new Set([...current, index])])}
            />}
          <figcaption><span>{index + 1}</span>{exercise.demonstration.frameLabels[index]}</figcaption>
        </figure>)}
      </div>
      <span className="demo-sequence-label">NO LICENSED VIDEO DEMONSTRATION AVAILABLE · PHOTOS ARE NOT ANIMATION</span>
    </div>

    <div className="exercise-card-content">
      <div className="exercise-card-title">
        <div>
          <span className={`difficulty-badge difficulty-${exercise.difficulty.toLowerCase()}`}>{exercise.difficulty}</span>
          <h3 id={`exercise-${exercise.id}`}>{exercise.name}</h3>
        </div>
        <Dumbbell size={17} aria-hidden="true" />
      </div>
      <div className="exercise-card-tags">
        <span><Dumbbell size={13} /> {exercise.equipment}</span>
        <span><Activity size={13} /> {exercise.muscleGroups.join(', ')}</span>
      </div>
      <div className="exercise-card-stats">
        <span>{exercise.sets} sets</span>
        <span>{exercise.reps}</span>
        <span><Clock3 size={13} /> Rest {exercise.restSeconds}s</span>
      </div>
      <div className="exercise-location-list" aria-label="Available locations">
        {exercise.locations.map(location => <span key={location}>{location}</span>)}
      </div>
      <p className="exercise-gender-note">{exercise.demonstration.note}</p>

      <details className="exercise-technique">
        <summary>Technique, variations &amp; safety</summary>
        <div className="exercise-detail-section">
          <h4>Starting position</h4>
          <p>{exercise.startingPosition}</p>
          <h4>Movement sequence</h4>
          <ol>{exercise.movementSequence.map((step, index) => <li key={`${exercise.id}-step-${index}`}>{step}</li>)}</ol>
          <h4>Common mistakes</h4>
          <ul>{exercise.commonMistakes.map(mistake => <li key={mistake}>{mistake}</li>)}</ul>
          <h4>Difficulty variations</h4>
          <ul className="exercise-variations">
            <li><b>Beginner:</b> {exercise.variations.beginner}</li>
            <li><b>Intermediate:</b> {exercise.variations.intermediate}</li>
            <li><b>Advanced:</b> {exercise.variations.advanced}</li>
          </ul>
          <h4>Safety &amp; health considerations</h4>
          <ul>{exercise.safetyInstructions.map(instruction => <li key={instruction}>{instruction}</li>)}</ul>
          <p className="exercise-health-note">{exercise.healthNote}</p>
          {exercise.healthRestrictionTags.length > 0 && <p className="exercise-caution-tags">Review tags: {exercise.healthRestrictionTags.join(', ')}</p>}
        </div>
      </details>

      <a className="exercise-source" href={exercise.demonstration.sourceUrl} target="_blank" rel="noreferrer">
        Source: {exercise.demonstration.source} · {exercise.demonstration.license}
      </a>
    </div>
  </article>
}