import type { HealthAssessment } from './health'

export type Diet = 'Vegetarian' | 'Eggetarian' | 'Non-vegetarian'
export const fitnessGoals = [
  'Weight Loss',
  'Fat Loss',
  'Cardiovascular Fitness',
  'Stamina and Endurance',
  'Muscle Strength',
  'General Fitness',
  'Body Toning',
  'Mobility and Flexibility',
  'Weight Maintenance',
  'Lose weight',
  'Build muscle',
  'Stay active',
] as const
export type Goal = typeof fitnessGoals[number]
export type Focus = 'Weight loss' | 'Lean muscle' | 'Bulking'
export type Gender = 'Male' | 'Female'

export interface Profile {
  name: string
  gender: Gender
  age: number
  height: number
  weight: number
  targetWeight: number
  activity: number
  diet: Diet
  goal: Goal
  healthAssessment?: HealthAssessment
}

export interface DailyLog {
  date: string
  water: number
  steps: number
  workouts: number
  calories: number
  protein: number
  workoutMinutes: number
  cardioMinutes: number
  strengthWorkouts: number
  caloriesBurned: number
}

export interface WeightEntry {
  date: string
  weight: number
}

export const initialProfile: Profile = {
  name: 'Alex',
  gender: 'Male',
  age: 27,
  height: 172,
  weight: 74,
  targetWeight: 68,
  activity: 1.45,
  diet: 'Vegetarian',
  goal: 'Lose weight',
}

export const meals = [
  { name: 'Masala egg bhurji', kind: 'Eggetarian', meal: 'Breakfast', calories: 320, protein: 24, time: '15 min', emoji: '🍳', ingredients: '2 eggs · onion · tomato · 2 multigrain rotis' },
  { name: 'Moong dal chilla', kind: 'Vegetarian', meal: 'Breakfast', calories: 285, protein: 18, time: '20 min', emoji: '🥞', ingredients: 'Yellow moong · paneer filling · mint chutney' },
  { name: 'Sprouts chaat bowl', kind: 'Vegetarian', meal: 'Snack', calories: 210, protein: 14, time: '10 min', emoji: '🥗', ingredients: 'Mixed sprouts · cucumber · pomegranate · lemon' },
  { name: 'Paneer tikka & roti', kind: 'Vegetarian', meal: 'Lunch', calories: 460, protein: 32, time: '30 min', emoji: '🍛', ingredients: '120g paneer · 2 rotis · peppers · hung curd' },
  { name: 'Dal, rice & salad', kind: 'Vegetarian', meal: 'Lunch', calories: 430, protein: 19, time: '25 min', emoji: '🍚', ingredients: 'Toor dal · steamed rice · kachumber salad' },
  { name: 'Tandoori chicken plate', kind: 'Non-vegetarian', meal: 'Dinner', calories: 440, protein: 46, time: '35 min', emoji: '🍗', ingredients: '180g chicken · jeera rice · grilled vegetables' },
  { name: 'Egg curry & brown rice', kind: 'Eggetarian', meal: 'Dinner', calories: 480, protein: 28, time: '30 min', emoji: '🥘', ingredients: '2 eggs · tomato curry · ¾ cup brown rice' },
  { name: 'Chana masala bowl', kind: 'Vegetarian', meal: 'Dinner', calories: 390, protein: 20, time: '25 min', emoji: '🫘', ingredients: 'Chickpeas · tomato masala · 1 whole wheat roti' },
  { name: 'Paneer & spinach wrap', kind: 'Vegetarian', meal: 'Snack', calories: 300, protein: 23, time: '15 min', emoji: '🌯', ingredients: 'Paneer · spinach · whole wheat wrap · yogurt' },
]

export interface Exercise {
  id: string
  name: string
  animationClip: string
  focus: Focus[]
  category: string
  sets: string
  duration: string
  detail: string
}

export const exercises: Exercise[] = [
  { id: 'squats', name: 'Squats', animationClip: 'Squat', focus: ['Weight loss', 'Lean muscle', 'Bulking'], category: 'Strength', sets: '3 × 12 reps', duration: '8 min', detail: 'Sit your hips back, keep your chest lifted, and track your knees over your toes.' },
  { id: 'push-ups', name: 'Push-ups', animationClip: 'Push Up', focus: ['Weight loss', 'Lean muscle'], category: 'Upper body', sets: '3 × 12 reps', duration: '7 min', detail: 'Keep a straight line from shoulders to ankles as you lower and press.' },
  { id: 'lunges', name: 'Lunges', animationClip: 'Lunge', focus: ['Weight loss', 'Lean muscle', 'Bulking'], category: 'Lower body', sets: '3 × 10 each', duration: '9 min', detail: 'Step into a comfortable split stance and lower under control.' },
  { id: 'plank', name: 'Plank', animationClip: 'Plank', focus: ['Weight loss', 'Lean muscle'], category: 'Core', sets: '3 × 30 sec', duration: '5 min', detail: 'Brace your core and keep your shoulders, hips, and heels aligned.' },
  { id: 'jumping-jacks', name: 'Jumping jacks', animationClip: 'Jumping Jacks', focus: ['Weight loss'], category: 'Cardio', sets: '4 × 30 sec', duration: '6 min', detail: 'Land softly and move your arms and legs in a controlled rhythm.' },
  { id: 'stretch', name: 'Stretch', animationClip: 'Stretch', focus: ['Weight loss', 'Lean muscle', 'Bulking'], category: 'Mobility', sets: '1 × 30 sec', duration: '5 min', detail: 'Move through a controlled full-body stretch and stay within a comfortable range.' },
  { id: 'burpees', name: 'Burpees', animationClip: 'Burpees', focus: ['Weight loss', 'Lean muscle'], category: 'Cardio', sets: '3 × 8 reps', duration: '8 min', detail: 'Move from standing through a supported floor position and return to standing with control.' },
  { id: 'crunches', name: 'Crunches', animationClip: 'Crunches', focus: ['Weight loss', 'Lean muscle'], category: 'Core', sets: '3 × 15 reps', duration: '6 min', detail: 'Curl your shoulders off the floor without pulling on your neck.' },
  { id: 'dumbbell-curls', name: 'Dumbbell curls', animationClip: 'DumbbellCurls', focus: ['Lean muscle', 'Bulking'], category: 'Upper body', sets: '3 × 12 reps', duration: '8 min', detail: 'Keep your upper arms close to your sides while curling the weights.' },
  { id: 'shoulder-press', name: 'Shoulder press', animationClip: 'ShoulderPress', focus: ['Lean muscle', 'Bulking'], category: 'Upper body', sets: '4 × 10 reps', duration: '10 min', detail: 'Brace your core and press overhead without arching your lower back.' },
  { id: 'bench-press', name: 'Bench press', animationClip: 'BenchPress', focus: ['Lean muscle', 'Bulking'], category: 'Upper body', sets: '4 × 10 reps', duration: '10 min', detail: 'Keep your upper back supported and lower the bar toward your mid-chest.' },
  { id: 'deadlift', name: 'Deadlift', animationClip: 'Deadlift', focus: ['Lean muscle', 'Bulking'], category: 'Strength', sets: '4 × 8 reps', duration: '10 min', detail: 'Hinge at your hips, keep the load close, and maintain a neutral back.' },
  { id: 'lat-pulldown', name: 'Lat pulldown', animationClip: 'LatPulldown', focus: ['Lean muscle', 'Bulking'], category: 'Upper body', sets: '3 × 12 reps', duration: '8 min', detail: 'Pull the bar toward your upper chest while keeping your torso steady.' },
]
