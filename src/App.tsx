import { useEffect, useMemo, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import {
  Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from 'recharts'
import type { TooltipProps } from 'recharts'
import {
  Activity, ArrowDownRight, ArrowRight, Award, BarChart3, Check, ChevronDown,
  ChevronRight, CircleHelp, Clock3, Dumbbell, Flame, Footprints, GlassWater,
  HeartPulse, Home, Menu, Plus, Salad, Scale, Settings2, Sparkles, Target,
  TrendingDown, Utensils, X,
} from 'lucide-react'
import {
  fitnessGoals, initialProfile, meals,
} from './data'
import type { DailyLog, Diet, Gender, Goal, Profile, WeightEntry } from './data'
import type { HealthAssessment } from './health'
import ExerciseLibrary from './ExerciseLibrary'
import HealthAssessmentForm from './HealthAssessmentForm'

type Page = 'Overview' | 'Nutrition' | 'Training' | 'Progress'
type MealFilter = 'All' | 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack'
const today = new Date().toISOString().slice(0, 10)
const emptyDailyLog: DailyLog = {
  date: today, water: 0, steps: 0, workouts: 0, calories: 0,
  protein: 0, workoutMinutes: 0, cardioMinutes: 0, strengthWorkouts: 0, caloriesBurned: 0,
}

function readStorage<T>(key: string, fallback: T): T {
  const saved = localStorage.getItem(key)
  return saved ? JSON.parse(saved) as T : fallback
}

function bmiFor(profile: Profile) {
  const height = profile.height / 100
  return profile.weight / (height * height)
}

function bmrFor(profile: Profile) {
  const sexAdjustment = profile.gender === 'Male' ? 5 : -161
  return 10 * profile.weight + 6.25 * profile.height - 5 * profile.age + sexAdjustment
}

function dateLabel(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-IN', { weekday: 'short' })
}

function App() {
  const [profile, setProfile] = useState<Profile>(() => readStorage('fpa-profile', initialProfile))
  const [daily, setDaily] = useState<DailyLog>(() => ({ ...emptyDailyLog, ...readStorage<Partial<DailyLog>>('fpa-daily', {}) }))
  const [dailyHistory, setDailyHistory] = useState<DailyLog[]>(() =>
    readStorage<Partial<DailyLog>[]>('fpa-history', []).map(entry => ({ ...emptyDailyLog, ...entry })),
  )
  const [weightLogs, setWeightLogs] = useState<WeightEntry[]>(() => readStorage('fpa-weight-logs', []))
  const [page, setPage] = useState<Page>('Overview')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [showHealthAssessment, setShowHealthAssessment] = useState(false)
  const [mealFilter, setMealFilter] = useState<MealFilter>('All')

  useEffect(() => { localStorage.setItem('fpa-profile', JSON.stringify(profile)) }, [profile])
  useEffect(() => { localStorage.setItem('fpa-daily', JSON.stringify(daily)) }, [daily])
  useEffect(() => {
    setDailyHistory(current => [...current.filter(item => item.date !== daily.date), daily].sort((a, b) => a.date.localeCompare(b.date)))
  }, [daily])
  useEffect(() => { localStorage.setItem('fpa-history', JSON.stringify(dailyHistory)) }, [dailyHistory])
  useEffect(() => { localStorage.setItem('fpa-weight-logs', JSON.stringify(weightLogs)) }, [weightLogs])
  useEffect(() => {
    if (daily.date !== today) setDaily({ ...emptyDailyLog, date: today })
  }, [daily])

  const bmi = bmiFor(profile)
  const bmr = bmrFor(profile)
  const maintenance = Math.round(bmr * profile.activity)
  const weightLossGoal = ['Lose weight', 'Weight Loss', 'Fat Loss'].includes(profile.goal)
  const targetCalories = weightLossGoal ? maintenance - 350 : ['Build muscle', 'Muscle Strength'].includes(profile.goal) ? maintenance + 250 : maintenance
  const weightDifference = Math.abs(profile.weight - profile.targetWeight)
  const weeklyRate = profile.goal === 'Build muscle' ? 0.25 : 0.45
  const goalWeeks = Math.max(1, Math.ceil(weightDifference / weeklyRate))
  const bmiLabel = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Healthy range' : bmi < 30 ? 'Overweight' : 'Obesity range'
  const bmiPercent = Math.min(100, Math.max(5, ((bmi - 15) / 25) * 100))
  const filteredMeals = meals.filter(meal =>
    (profile.diet === 'Vegetarian' ? meal.kind === 'Vegetarian' : profile.diet === 'Eggetarian' ? meal.kind !== 'Non-vegetarian' : true) &&
    (mealFilter === 'All' || meal.meal === mealFilter))
  function updateDaily(key: keyof Omit<DailyLog, 'date'>, amount: number) {
    setDaily(current => ({ ...current, [key]: Math.max(0, current[key] + amount) }))
  }

  function logWorkout(minutes: number, cardioMinutes: number, includesStrength: boolean, intensity: 'Low' | 'Moderate') {
    const estimatedBurn = Math.round((intensity === 'Moderate' ? 4 : 3) * 3.5 * profile.weight / 200 * minutes)
    setDaily(current => ({
      ...current,
      workouts: current.workouts + 1,
      workoutMinutes: current.workoutMinutes + minutes,
      cardioMinutes: current.cardioMinutes + cardioMinutes,
      strengthWorkouts: current.strengthWorkouts + (includesStrength ? 1 : 0),
      caloriesBurned: current.caloriesBurned + estimatedBurn,
    }))
  }

  function logWeight() {
    const entry = { date: today, weight: profile.weight }
    setWeightLogs(current => [...current.filter(item => item.date !== today), entry].sort((a, b) => a.date.localeCompare(b.date)))
  }

  const navItems: { name: Page; icon: typeof Home }[] = [
    { name: 'Overview', icon: Home },
    { name: 'Nutrition', icon: Utensils },
    { name: 'Training', icon: Dumbbell },
    { name: 'Progress', icon: BarChart3 },
  ]

  if (!profile.healthAssessment?.completedAt) {
    return <HealthAssessmentForm
      firstTime
      onSave={healthAssessment => setProfile(current => ({ ...current, healthAssessment }))}
    />
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
        <a className="brand" href="#" onClick={event => { event.preventDefault(); setPage('Overview') }}>
          <span className="brand-mark"><Activity size={21} strokeWidth={2.6} /></span>
          <span>FITNESS<span className="brand-light">PRO</span><small>YOUR PERSONAL COACH</small></span>
        </a>
        <div className="side-label">MENU</div>
        <nav className="side-nav">
          {navItems.map(item => {
            const Icon = item.icon
            return <button key={item.name} className={page === item.name ? 'active' : ''} onClick={() => { setPage(item.name); setMobileMenu(false) }}><Icon size={18} /><span>{item.name}</span>{page === item.name && <span className="nav-indicator" />}</button>
          })}
        </nav>
        <div className="side-label tools-label">YOUR PROFILE</div>
        <button className="side-profile" onClick={() => setShowProfile(true)}>
          <span className="avatar">{profile.gender === 'Female' ? 'S' : 'A'}</span><span><b>{profile.name}</b><small>{profile.goal}</small></span><Settings2 size={16} />
        </button>
        <div className="sidebar-bottom">
          <div className="coach-card">
            <span className="coach-glow"><Sparkles size={16} /></span>
            <strong>Small steps. Stronger you.</strong>
            <p>Consistency beats perfection. Show up for yourself today.</p>
            <span className="coach-signoff">— Your coach <HeartPulse size={13} /></span>
          </div>
          <div className="sidebar-foot">MADE FOR YOUR EVERYDAY <span>✦</span></div>
        </div>
      </aside>

      {mobileMenu && <button className="scrim" aria-label="Close menu" onClick={() => setMobileMenu(false)} />}
      <main className="main-area">
        <header className="topbar">
          <button className="menu-toggle" onClick={() => setMobileMenu(value => !value)} aria-label="Toggle navigation">{mobileMenu ? <X size={21} /> : <Menu size={21} />}</button>
          <div className="breadcrumb"><span>Workspace</span><ChevronRight size={14} /><b>{page}</b></div>
          <div className="topbar-actions">
            <span className="date-pill"><span className="live-dot" />{new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
            <button className="profile-button" onClick={() => setShowProfile(true)}><span className="avatar">{profile.gender === 'Female' ? 'S' : 'A'}</span><span className="profile-name">{profile.name}</span><ChevronDown size={14} /></button>
          </div>
        </header>

        <div className="content">
          {page === 'Overview' && <Overview
            profile={profile} setProfile={setProfile} bmi={bmi} bmiLabel={bmiLabel} bmiPercent={bmiPercent}
            targetCalories={targetCalories} maintenance={maintenance} goalWeeks={goalWeeks} daily={daily} updateDaily={updateDaily}
            weightLogs={weightLogs} logWeight={logWeight} meals={filteredMeals} onOpenProfile={() => setShowProfile(true)}
            onNavigate={setPage} healthAssessment={profile.healthAssessment}
          />}
          {page === 'Nutrition' && <NutritionPage meals={filteredMeals} filter={mealFilter} setFilter={setMealFilter} diet={profile.diet} setDiet={diet => setProfile(current => ({ ...current, diet }))} targetCalories={targetCalories} onLogMeal={(calories, protein) => setDaily(current => ({ ...current, calories: current.calories + calories, protein: current.protein + protein }))} />}
          {page === 'Training' && <TrainingPage healthAssessment={profile.healthAssessment} goal={profile.goal} onLogWorkout={logWorkout} />}
          {page === 'Progress' && <ProgressPage daily={daily} dailyHistory={dailyHistory} weightLogs={weightLogs} profile={profile} onLogWeight={logWeight} />}
        </div>
        <footer className="mobile-footer">FITNESS PRO <span>·</span> BUILT FOR YOUR EVERYDAY</footer>
      </main>
      {showProfile && <ProfileModal
        profile={profile}
        onSave={setProfile}
        onClose={() => setShowProfile(false)}
        onEditHealth={() => { setShowProfile(false); setShowHealthAssessment(true) }}
      />}
      {showHealthAssessment && <HealthAssessmentForm
        initialValue={profile.healthAssessment}
        onSave={healthAssessment => {
          setProfile(current => ({ ...current, healthAssessment }))
          setShowHealthAssessment(false)
        }}
        onClose={() => setShowHealthAssessment(false)}
      />}
    </div>
  )
}

interface OverviewProps {
  profile: Profile
  setProfile: React.Dispatch<React.SetStateAction<Profile>>
  bmi: number
  bmiLabel: string
  bmiPercent: number
  targetCalories: number
  maintenance: number
  goalWeeks: number
  daily: DailyLog
  updateDaily: (key: keyof Omit<DailyLog, 'date'>, amount: number) => void
  weightLogs: WeightEntry[]
  logWeight: () => void
  meals: typeof meals
  onOpenProfile: () => void
  onNavigate: (page: Page) => void
  healthAssessment: HealthAssessment
}

function Overview(props: OverviewProps) {
  const { profile, setProfile, bmi, bmiLabel, bmiPercent, targetCalories, maintenance, goalWeeks, daily, updateDaily, weightLogs, logWeight, meals: todayMeals, onOpenProfile, onNavigate, healthAssessment } = props
  const greetings = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening'
  return <>
    <section className="welcome-row">
      <div><div className="eyebrow"><span className="eyebrow-line" /> YOUR DAILY CHECK-IN</div><h1>{greetings}, {profile.name}<span className="wave">✦</span></h1><p>Your next level is built one good choice at a time.</p></div>
      <button className="gender-switch" onClick={() => setProfile(current => ({ ...current, gender: current.gender === 'Male' ? 'Female' : 'Male' }))}><span className={profile.gender === 'Male' ? 'gender-active' : ''}>Male</span><span className={profile.gender === 'Female' ? 'gender-active' : ''}>Female</span><ChevronDown size={13} /></button>
    </section>
    <section className="hero-card">
      <div className="hero-content">
        <span className="hero-tag"><Sparkles size={13} /> YOUR PERSONAL FITNESS PLAN</span>
        <h2>Progress, not<br /><em>perfection.</em></h2>
        <p>Stay consistent with a plan made for your goals, your routine, and your plate.</p>
        <button className="hero-cta" onClick={onOpenProfile}>Explore your plan <ArrowRight size={16} /></button>
      </div>
      <div className="hero-metric"><span className="metric-ring"><Flame size={25} fill="currentColor" /></span><span className="hero-metric-num">{targetCalories.toLocaleString()}</span><span className="hero-metric-label">DAILY KCAL GOAL</span><span className="hero-metric-divider" /><span className="hero-metric-note">A steady, sustainable pace</span></div>
      <div className="hero-decoration hero-circle-one" /><div className="hero-decoration hero-circle-two" /><div className="hero-noise" />
    </section>

    <section className="metric-grid">
      <MetricCard icon={<Scale size={17} />} label="BODY MASS INDEX" value={bmi.toFixed(1)} unit="BMI" note={bmiLabel} trend="In a healthy direction" kind="lime" progress={bmiPercent} />
      <MetricCard icon={<Flame size={17} />} label="BASAL METABOLIC RATE" value={Math.round(10 * profile.weight + 6.25 * profile.height - 5 * profile.age + (profile.gender === 'Male' ? 5 : -161)).toLocaleString()} unit="KCAL" note="At complete rest" trend="Personalized estimate" kind="orange" />
      <MetricCard icon={<Target size={17} />} label="TARGET WEIGHT" value={profile.targetWeight.toFixed(1)} unit="KG" note={`${Math.abs(profile.weight - profile.targetWeight).toFixed(1)} kg to go`} trend={`About ${goalWeeks} weeks at a steady pace`} kind="blue" />
     <MetricCard icon={<Flame size={17} />} label="ESTIMATED DAILY EXPENDITURE" value={maintenance.toLocaleString()} unit="KCAL" note="Based on your profile and activity" trend="Estimate, not a measured value" kind="orange" />
    </section>

    <section className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> TODAY, AT A GLANCE</div><h2>Your daily rhythm</h2></div><button className="text-button" onClick={() => onNavigate('Progress')}>View progress <ArrowRight size={15} /></button></section>
    <section className="tracker-grid">
      <TrackerCard icon={<GlassWater size={18} />} title="Water intake" value={`${daily.water}`} unit="/ 8 glasses" percent={Math.min(100, daily.water / 8 * 100)} color="aqua" onAdd={() => updateDaily('water', 1)} onRemove={() => updateDaily('water', -1)} />
      <TrackerCard icon={<Footprints size={18} />} title="Logged steps" value={daily.steps.toLocaleString()} unit="manual entries" percent={Math.min(100, daily.steps / 10000 * 100)} color="violet" onAdd={() => updateDaily('steps', 500)} onRemove={() => updateDaily('steps', -500)} />
      <TrackerCard icon={<Dumbbell size={18} />} title="Workouts" value={`${daily.workouts}`} unit="/ 1 session" percent={Math.min(100, daily.workouts * 100)} color="lime" onAdd={() => updateDaily('workouts', 1)} onRemove={() => updateDaily('workouts', -1)} />
      <TrackerCard icon={<Flame size={18} />} title="Calories eaten" value={daily.calories.toLocaleString()} unit={`/ ${targetCalories.toLocaleString()} kcal`} percent={Math.min(100, daily.calories / targetCalories * 100)} color="orange" onAdd={() => updateDaily('calories', 100)} onRemove={() => updateDaily('calories', -100)} />
      <TrackerCard icon={<Dumbbell size={18} />} title="Protein intake" value={`${daily.protein}`} unit="g from logged meals" percent={Math.min(100, daily.protein / 100 * 100)} color="lime" />
      <TrackerCard icon={<Clock3 size={18} />} title="Workout duration" value={`${daily.workoutMinutes}`} unit="min logged" percent={Math.min(100, daily.workoutMinutes / 60 * 100)} color="aqua" />
      <TrackerCard icon={<HeartPulse size={18} />} title="Cardio duration" value={`${daily.cardioMinutes}`} unit="min logged" percent={Math.min(100, daily.cardioMinutes / 150 * 100)} color="violet" />
      <TrackerCard icon={<Dumbbell size={18} />} title="Strength sessions" value={`${daily.strengthWorkouts}`} unit="sessions logged" percent={Math.min(100, daily.strengthWorkouts / 3 * 100)} color="lime" />
      <TrackerCard icon={<Flame size={18} />} title="Workout calories" value={`${daily.caloriesBurned}`} unit="estimated kcal" percent={Math.min(100, daily.caloriesBurned / 500 * 100)} color="orange" />
    </section>
    <p className="dashboard-data-note">Steps are manually logged; this app does not currently connect to a device. Workout calorie burn and daily expenditure are estimates, not measurements.</p>

    <section className="two-column">
      <div className="panel weight-panel">
        <PanelHeading icon={<TrendingDown size={16} />} title="Weight journey" action={<button className="tiny-action" onClick={logWeight}><Plus size={14} /> Log today</button>} />
        <div className="weight-summary"><strong>{profile.weight.toFixed(1)}<small> kg</small></strong><span>Current weight</span><button className="change-weight" onClick={onOpenProfile}>Update <ArrowRight size={13} /></button></div>
        <MiniWeightChart logs={weightLogs} currentWeight={profile.weight} targetWeight={profile.targetWeight} />
        <div className="chart-footnote"><span><i className="legend-dot green" /> Your weight</span><span><i className="legend-dot muted" /> Target {profile.targetWeight} kg</span></div>
      </div>
      <div className="panel meal-panel">
        <PanelHeading icon={<Salad size={16} />} title="On your plate" action={<button className="tiny-action" onClick={() => onNavigate('Nutrition')}>Meal planner <ArrowRight size={14} /></button>} />
        <div className="meal-preview-list">{todayMeals.slice(0, 3).map((meal, index) => <div className="meal-preview" key={meal.name}><span className={`meal-emoji meal-${index}`}>{meal.emoji}</span><span className="meal-preview-info"><b>{meal.name}</b><small>{meal.meal} · {meal.time}</small></span><span className="meal-calories">{meal.calories}<small> kcal</small></span></div>)}</div>
        <div className="meal-note"><Sparkles size={14} /> Built around your {profile.diet.toLowerCase()} preference</div>
      </div>
    </section>

    <section className="training-section">
      <div className="section-heading compact"><div><div className="eyebrow"><span className="eyebrow-line" /> MOVE WITH PURPOSE</div><h2>Your assessed exercise library</h2></div><button className="text-button" onClick={() => onNavigate('Training')}>Browse recommendations <ArrowRight size={15} /></button></div>
      <div className="overview-health-card">
        <span className="overview-health-icon"><HeartPulse size={19} /></span>
        <span><b>Health screening is active</b><small>Your saved answers are applied to all 90 library exercises. Exercises needing review are kept out of recommendations.</small></span>
        <button onClick={onOpenProfile}>Review health preferences <ArrowRight size={14} /></button>
        {healthAssessment.answers.severeAcutePain === 'Yes' && <p role="alert">Your assessment reports severe or acute pain. Seek medical evaluation rather than starting a workout.</p>}
      </div>
    </section>
    <section className="goal-note"><span className="goal-note-icon"><Award size={19} /></span><span><b>Healthy habits, sustainable results.</b><small>Your target is a guide, not a deadline. Adjust your plan any time.</small></span><button onClick={onOpenProfile}>Edit goals <ArrowRight size={14} /></button></section>
  </>
}

function MetricCard({ icon, label, value, unit, note, trend, kind, progress }: { icon: ReactNode; label: string; value: string; unit: string; note: string; trend: string; kind: string; progress?: number }) {
  return <article className={`metric-card ${kind}`}><div className="metric-top"><span className="metric-icon">{icon}</span><span className="metric-label">{label}</span><CircleHelp size={14} className="help-icon" /></div><div className="metric-value">{value}<small>{unit}</small></div><div className="metric-bottom"><span className="metric-note">{note}</span><span className="metric-trend"><ArrowDownRight size={13} />{trend}</span></div>{progress !== undefined && <div className="bmi-track"><span style={{ left: `${progress}%` }} /></div>}</article>
}

function TrackerCard({ icon, title, value, unit, percent, color, onAdd, onRemove }: { icon: ReactNode; title: string; value: string; unit: string; percent: number; color: string; onAdd?: () => void; onRemove?: () => void }) {
  return <article className={`tracker-card ${color}`}><div className="tracker-top"><span className="tracker-icon">{icon}</span><span className="tracker-title">{title}</span>{onAdd && <button className="tracker-add" onClick={onAdd} aria-label={`Add to ${title}`}><Plus size={16} /></button>}</div><div className="tracker-number">{value}<small>{unit}</small></div><div className="tracker-progress"><span style={{ width: `${percent}%` }} /></div><div className="tracker-bottom"><span>{Math.round(percent)}% of daily goal</span>{onRemove && <button onClick={onRemove} aria-label={`Subtract from ${title}`}>−</button>}</div></article>
}

function PanelHeading({ icon, title, action }: { icon: ReactNode; title: string; action?: ReactNode }) {
  return <div className="panel-heading"><span className="panel-heading-icon">{icon}</span><h3>{title}</h3>{action}</div>
}

function MiniWeightChart({ logs, currentWeight, targetWeight }: { logs: WeightEntry[]; currentWeight: number; targetWeight: number }) {
  const data = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date()
      date.setDate(date.getDate() - (6 - index))
      const key = date.toISOString().slice(0, 10)
      return { label: dateLabel(key), entry: logs.find(log => log.date === key) }
    })
    return days.map(day => ({ label: day.label, weight: day.entry?.weight ?? null }))
  }, [logs])
  const recorded = data.filter(item => item.weight !== null)
  const min = Math.min(targetWeight - 1, ...recorded.map(item => item.weight as number), currentWeight) - 1
  const max = Math.max(targetWeight + 1, ...recorded.map(item => item.weight as number), currentWeight) + 1
  const points = data.map((item, index) => {
    const x = 8 + index * (284 / 6)
    const y = item.weight === null ? null : 78 - ((item.weight - min) / (max - min)) * 62
    return { ...item, x, y }
  })
  return <div className="mini-chart"><svg viewBox="0 0 300 94" role="img" aria-label="Weight entries for the last seven days">
    <line x1="7" x2="293" y1={78 - ((targetWeight - min) / (max - min)) * 62} y2={78 - ((targetWeight - min) / (max - min)) * 62} stroke="#3b443b" strokeDasharray="4 5" />
    {points.slice(0, -1).map((point, index) => {
      const next = points[index + 1]
      return point.y !== null && next.y !== null ? <line key={`line-${index}`} x1={point.x} y1={point.y} x2={next.x} y2={next.y} stroke="#c3ff5a" strokeWidth="2.5" strokeLinecap="round" /> : null
    })}
    {points.map(point => point.y !== null ? <circle key={point.label} cx={point.x} cy={point.y} r="3.5" fill="#c3ff5a" stroke="#181c18" strokeWidth="2" /> : null)}
    {points.map(point => <text key={`text-${point.label}`} x={point.x} y="93" textAnchor="middle" fill="#727a72" fontSize="9">{point.label}</text>)}
  </svg></div>
}

function NutritionPage({ meals: food, filter, setFilter, diet, setDiet, targetCalories, onLogMeal }: { meals: typeof meals; filter: MealFilter; setFilter: (filter: MealFilter) => void; diet: Diet; setDiet: (diet: Diet) => void; targetCalories: number; onLogMeal: (calories: number, protein: number) => void }) {
  const filters: MealFilter[] = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Snack']
  return <>
    <PageIntro eyebrow="FUEL YOUR GOALS" title="Good food. Good energy." description="Familiar Indian favourites, balanced to help you feel your best." />
    <div className="nutrition-hero"><span className="nutrition-art">🥗</span><div><span className="hero-tag"><Sparkles size={13} /> YOUR DAILY NUTRITION</span><h2>Eat well, feel well.</h2><p>Personalized ideas for your food preference and calorie target.</p></div><div className="nutrition-kcal"><b>{targetCalories.toLocaleString()}</b><small>DAILY KCAL GOAL</small></div></div>
    <div className="filter-toolbar"><div className="diet-picker"><span>YOUR FOOD STYLE</span>{(['Vegetarian', 'Eggetarian', 'Non-vegetarian'] as Diet[]).map(item => <button className={diet === item ? 'selected' : ''} key={item} onClick={() => setDiet(item)}>{item === 'Vegetarian' ? '🌿' : item === 'Eggetarian' ? '🥚' : '🍗'} {item}</button>)}</div><div className="meal-filters">{filters.map(item => <button key={item} className={filter === item ? 'selected' : ''} onClick={() => setFilter(item)}>{item}</button>)}</div></div>
    <div className="meal-grid">{food.length ? food.map((meal, index) => <article className="food-card" key={meal.name}><div className={`food-visual food-bg-${index % 4}`}><span>{meal.emoji}</span><span className="food-time"><Clock3 size={12} /> {meal.time}</span><span className="food-meal">{meal.meal}</span></div><div className="food-info"><h3>{meal.name}</h3><p>{meal.ingredients}</p><div className="food-macros"><span><Flame size={14} /> {meal.calories} <small>kcal</small></span><span><Dumbbell size={14} /> {meal.protein}<small>g protein</small></span><button aria-label={`Add ${meal.name} to today's tracker`} onClick={() => onLogMeal(meal.calories, meal.protein)}><Plus size={15} /></button></div></div></article>) : <div className="empty-state"><Salad size={24} /><b>No meals in this category yet</b><span>Try another meal or food-style filter.</span></div>}</div>
    <div className="nutrition-tip"><Sparkles size={16} /><span><b>A little reminder</b> — Meals are suggestions, not rules. Adjust portions to your appetite and health needs.</span></div>
  </>
}

function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <section className="page-intro"><div className="eyebrow"><span className="eyebrow-line" /> {eyebrow}</div><h1>{title}</h1><p>{description}</p></section>
}

function TrainingPage({ healthAssessment, goal, onLogWorkout }: { healthAssessment: HealthAssessment; goal: Goal; onLogWorkout: (minutes: number, cardioMinutes: number, includesStrength: boolean, intensity: 'Low' | 'Moderate') => void }) {
  return <>
    <PageIntro eyebrow="TRAIN WITH INTENTION" title="Find your strength." description="Browse exercise-specific photo instructions. Your health preferences screen the recommendation list." />
    <ExerciseLibrary healthAssessment={healthAssessment} goal={goal} onLogWorkout={onLogWorkout} />
  </>
}

function ProfileModal({ profile, onSave, onClose, onEditHealth }: { profile: Profile; onSave: React.Dispatch<React.SetStateAction<Profile>>; onClose: () => void; onEditHealth: () => void }) {
  const [draft, setDraft] = useState(profile)
  function submit(event: FormEvent) {
    event.preventDefault()
    onSave(draft)
    onClose()
  }
  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}><section className="profile-modal" role="dialog" aria-modal="true" aria-labelledby="profile-title"><div className="modal-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> YOUR STARTING POINT</span><h2 id="profile-title">Make it yours.</h2><p>Your details shape your estimates and recommendations.</p></div><button className="close-button" onClick={onClose} aria-label="Close profile"><X size={20} /></button></div><form onSubmit={submit}><label className="form-field"><span>Your name</span><input value={draft.name} onChange={event => setDraft({ ...draft, name: event.target.value })} required maxLength={30} /></label><div className="form-two"><label className="form-field"><span>Gender for BMR estimate</span><select value={draft.gender} onChange={event => setDraft({ ...draft, gender: event.target.value as Gender })}><option>Male</option><option>Female</option></select></label><label className="form-field"><span>Age</span><input type="number" min="14" max="100" value={draft.age} onChange={event => setDraft({ ...draft, age: Number(event.target.value) })} required /></label></div><div className="form-two"><label className="form-field"><span>Height (cm)</span><input type="number" min="120" max="230" value={draft.height} onChange={event => setDraft({ ...draft, height: Number(event.target.value) })} required /></label><label className="form-field"><span>Current weight (kg)</span><input type="number" min="30" max="300" step="0.1" value={draft.weight} onChange={event => setDraft({ ...draft, weight: Number(event.target.value) })} required /></label></div><div className="form-two"><label className="form-field"><span>Target weight (kg)</span><input type="number" min="30" max="300" step="0.1" value={draft.targetWeight} onChange={event => setDraft({ ...draft, targetWeight: Number(event.target.value) })} required /></label><label className="form-field"><span>Daily activity</span><select value={draft.activity} onChange={event => setDraft({ ...draft, activity: Number(event.target.value) })}><option value={1.2}>Mostly seated</option><option value={1.375}>Light activity (1–3 days)</option><option value={1.45}>Moderate activity (3–5 days)</option><option value={1.725}>Very active (6–7 days)</option></select></label></div><label className="form-field"><span>Fitness goal</span><select value={draft.goal} onChange={event => setDraft({ ...draft, goal: event.target.value as Goal })}>{fitnessGoals.map(goal => <option key={goal}>{goal}</option>)}</select></label><label className="form-field"><span>Food preference</span><select value={draft.diet} onChange={event => setDraft({ ...draft, diet: event.target.value as Diet })}><option>Vegetarian</option><option>Eggetarian</option><option>Non-vegetarian</option></select></label><section className="profile-health-preferences"><span><b>Health &amp; exercise screening</b><small>Saved with your profile and used to recalculate exercise recommendations.</small></span><button type="button" className="health-edit-button" onClick={onEditHealth}>Update health assessment</button></section><p className="form-disclaimer">Your estimates are general wellness guidance, not a substitute for medical advice.</p><button className="save-button" type="submit">Save my profile <Check size={16} /></button></form></section></div>
}

function ProgressPage({ daily, dailyHistory, weightLogs, profile, onLogWeight }: { daily: DailyLog; dailyHistory: DailyLog[]; weightLogs: WeightEntry[]; profile: Profile; onLogWeight: () => void }) {
  const week = Array.from({ length: 7 }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - index))
    const key = date.toISOString().slice(0, 10)
    return {
      date: key,
      day: dateLabel(key),
      steps: dailyHistory.find(item => item.date === key)?.steps ?? 0,
      weight: weightLogs.find(item => item.date === key)?.weight ?? null,
    }
  })
  const daysLogged = week.filter(day => day.weight !== null).length
  const averageSteps = Math.round(week.reduce((total, day) => total + day.steps, 0) / 7)
  const customTooltip = ({ active, payload, label }: TooltipProps<number, string | number>) => {
    const value = payload?.[0]?.value
    return active && typeof value === 'number'
      ? <div className="chart-tooltip"><b>{label}</b><span>{value.toLocaleString()}</span></div>
      : null
  }
  return <>
    <PageIntro eyebrow="YOUR CONSISTENCY, IN FOCUS" title="Progress that adds up." description="A week at a time. Your entries stay private on this device." />
    <section className="progress-summary">
      <article><span className="summary-icon lime"><TrendingDown size={18} /></span><span><small>CURRENT WEIGHT</small><b>{profile.weight.toFixed(1)} <i>kg</i></b><em>Target {profile.targetWeight.toFixed(1)} kg</em></span></article>
      <article><span className="summary-icon violet"><Footprints size={18} /></span><span><small>7-DAY STEP AVERAGE</small><b>{averageSteps.toLocaleString()} <i>steps</i></b><em>Based on your daily logs</em></span></article>
      <article><span className="summary-icon orange"><Flame size={18} /></span><span><small>CALORIES TODAY</small><b>{daily.calories.toLocaleString()} <i>kcal</i></b><em>Goal {Math.round(bmrFor(profile) * profile.activity).toLocaleString()} kcal</em></span></article>
2      <article><span className="summary-icon orange"><Activity size={18} /></span><span><small>ESTIMATED DAILY EXPENDITURE</small><b>{Math.round(bmrFor(profile) * profile.activity).toLocaleString()} <i>kcal</i></b><em>Profile-based estimate</em></span></article>
      <article><span className="summary-icon orange"><Flame size={18} /></span><span><small>WORKOUT CALORIES</small><b>{daily.caloriesBurned.toLocaleString()} <i>kcal</i></b><em>Estimated from logged sessions</em></span></article>
      <article><span className="summary-icon lime"><Clock3 size={18} /></span><span><small>WORKOUT DURATION</small><b>{daily.workoutMinutes} <i>min</i></b><em>Logged today</em></span></article>
      <article><span className="summary-icon violet"><HeartPulse size={18} /></span><span><small>CARDIO DURATION</small><b>{daily.cardioMinutes} <i>min</i></b><em>Logged today</em></span></article>
      <article><span className="summary-icon lime"><Dumbbell size={18} /></span><span><small>STRENGTH WORKOUTS</small><b>{daily.strengthWorkouts} <i>sessions</i></b><em>Logged today</em></span></article>
      <article><span className="summary-icon violet"><GlassWater size={18} /></span><span><small>WATER INTAKE</small><b>{daily.water} <i>glasses</i></b><em>Logged today</em></span></article>
      <article><span className="summary-icon lime"><Dumbbell size={18} /></span><span><small>PROTEIN INTAKE</small><b>{daily.protein} <i>g</i></b><em>From logged meals</em></span></article>
    </section>
    <p className="dashboard-data-note">Steps are manually logged; this app does not currently connect to a device. Calories burned and daily expenditure are estimates, not measurements.</p>
    <section className="charts-grid">
      <article className="panel progress-chart-card"><PanelHeading icon={<Scale size={16} />} title="Weight trend" action={<button className="tiny-action" onClick={onLogWeight}><Plus size={14} /> Log today</button>} /><p className="chart-description">Your weigh-ins over the last 7 days</p><div className="rechart-wrap"><ResponsiveContainer width="100%" height="100%"><LineChart data={week} margin={{ top: 12, right: 12, left: -18, bottom: 0 }}><CartesianGrid stroke="#272d27" vertical={false} /><XAxis dataKey="day" tick={{ fill: '#858c84', fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis domain={['dataMin - 2', 'dataMax + 2']} tick={{ fill: '#858c84', fontSize: 10 }} axisLine={false} tickLine={false} /><Tooltip content={customTooltip} /><Line type="monotone" dataKey="weight" stroke="#c3ff5a" strokeWidth={2.5} dot={{ fill: '#c3ff5a', stroke: '#171b17', strokeWidth: 3, r: 4 }} activeDot={{ r: 6 }} connectNulls /></LineChart></ResponsiveContainer></div><div className="chart-legend"><span><i className="legend-dot green" /> Weight (kg)</span><span>{daysLogged} {daysLogged === 1 ? 'entry' : 'entries'} this week</span></div></article>
      <article className="panel progress-chart-card"><PanelHeading icon={<Footprints size={16} />} title="Daily movement" action={<span className="workout-count">MANUAL LOGS</span>} /><p className="chart-description">Your manually logged steps, day by day</p><div className="rechart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={week} margin={{ top: 12, right: 12, left: -18, bottom: 0 }}><CartesianGrid stroke="#272d27" vertical={false} /><XAxis dataKey="day" tick={{ fill: '#858c84', fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis tick={{ fill: '#858c84', fontSize: 10 }} axisLine={false} tickLine={false} /><Tooltip content={customTooltip} /><Bar dataKey="steps" fill="#9ad34d" radius={[4, 4, 0, 0]} maxBarSize={27} /></BarChart></ResponsiveContainer></div><div className="chart-legend"><span><i className="legend-dot green" /> Steps</span><span>Today: {daily.steps.toLocaleString()}</span></div></article>
    </section>
    <div className="progress-tip"><span><Sparkles size={16} /></span><p><b>Progress isn’t always a straight line.</b> Use these trends as a helpful snapshot, not a score. A single day never defines your journey.</p></div>
  </>
}

export default App
