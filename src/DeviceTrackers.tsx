import { useCallback, useEffect, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import { Health } from '@capgo/capacitor-health'
import { Bell, Footprints, GlassWater, RefreshCw, Smartphone } from 'lucide-react'

const WATER_COUNT_ID = 48100
const WATER_SNOOZE_ID = 48101
const WATER_ACTIONS = 'water-actions'
const STEP_KEY = 'fpa-device-steps'
const WATER_KEY = 'fpa-water-settings'
const WATER_ML = 250

type WaterState = { date: string; ml: number; target: number; reminderEnabled: boolean }
type StepResult = { buckets?: Array<{ startDate?: string; endDate?: string; value?: number }>; value?: number }
const localDateKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
function getSavedWater(): WaterState {
  try {
    const saved = JSON.parse(localStorage.getItem(WATER_KEY) ?? 'null') as Partial<WaterState> | null
    return { date: saved?.date === localDateKey() ? saved.date : localDateKey(), ml: saved?.date === localDateKey() ? saved.ml ?? 0 : 0, target: saved?.target ?? 2000, reminderEnabled: saved?.reminderEnabled ?? false }
  } catch { return { date: localDateKey(), ml: 0, target: 2000, reminderEnabled: false } }
}

/** Android device integrations. Health Connect permissions and notifications are only requested after the user taps the relevant action. */
export default function DeviceTrackers({ weightKg = 70 }: { weightKg?: number }) {
  const [water, setWater] = useState(getSavedWater)
  const [steps, setSteps] = useState<number | null>(() => {
    try { const saved = JSON.parse(localStorage.getItem(STEP_KEY) ?? 'null') as { date?: string; count?: number } | null; return saved?.date === localDateKey() && Number.isFinite(saved.count) ? saved.count! : null } catch { return null }
  })
  const [status, setStatus] = useState('')
  const [permission, setPermission] = useState('Not connected')

  useEffect(() => { localStorage.setItem(WATER_KEY, JSON.stringify(water)) }, [water])
  useEffect(() => {
    const rollover = window.setInterval(() => {
      if (water.date !== localDateKey()) setWater(current => ({ ...current, date: localDateKey(), ml: 0 }))
    }, 60_000)
    return () => window.clearInterval(rollover)
  }, [water.date])

  const readSteps = useCallback(async () => {
    if (!Capacitor.isNativePlatform()) { setStatus('Health Connect step sync is available in the Android app. You can enter steps manually here.'); return }
    setStatus('Checking Health Connect…')
    try {
      const available = await Health.isAvailable()
      if (!available) { setPermission('Unavailable'); setStatus('Health Connect is not available on this device. Install/enable Health Connect and connect a step source such as Google Fit or Samsung Health if it supports syncing.'); return }
      await Health.requestAuthorization({ read: ['steps'] })
      const start = new Date(); start.setHours(0, 0, 0, 0)
      const end = new Date(); end.setHours(23, 59, 59, 999)
      const result = await Health.queryAggregated({ dataType: 'steps', startDate: start.toISOString(), endDate: end.toISOString(), bucket: 'day', operation: 'sum' }) as StepResult
      const today = localDateKey()
      const total = result.buckets?.filter(item => item.startDate && localDateKey(new Date(item.startDate)) === today).reduce((sum, item) => sum + (Number(item.value) || 0), 0) ?? Number(result.value) || 0
      if (!Number.isFinite(total) || total < 0) throw new Error('Health Connect returned an invalid step total.')
      setSteps(Math.round(total)); localStorage.setItem(STEP_KEY, JSON.stringify({ date: today, count: Math.round(total), source: 'Health Connect' }))
      setPermission('Connected'); setStatus(total ? 'Today’s step total read from Health Connect.' : 'No step records found for today. Connect a supported step source in Health Connect or enter steps manually; no steps have been invented.')
    } catch (error) {
      setStatus(error instanceof Error ? `Could not read steps: ${error.message}` : 'Could not read Health Connect steps. Check permissions in Android settings.')
    }
  }, [])

  const ensureNotificationPermission = async () => {
    let result = await LocalNotifications.checkPermissions()
    if (result.display !== 'granted') result = await LocalNotifications.requestPermissions()
    if (result.display !== 'granted') throw new Error('Notification permission was not granted. Enable it from Android Settings to use reminders.')
  }

  const scheduleWaterDay = useCallback(async () => {
    await ensureNotificationPermission()
    await LocalNotifications.registerActionTypes({ types: [{ id: WATER_ACTIONS, actions: [
      { id: 'drink', title: 'PANI PILO (पाणी पिलो)', foreground: false },
      { id: 'snooze', title: 'ATA PITO (आता पितो)', foreground: false },
    ] }] })
    const now = new Date()
    const notifications = [10, 12, 14, 16, 18, 20, 22].map((hour, index) => {
      const at = new Date(); at.setHours(hour, 0, 0, 0)
      return at > now ? { id: 48200 + index, title: 'Water break', body: 'Time to hydrate. Choose an action below.', schedule: { at }, actionTypeId: WATER_ACTIONS, ongoing: false } : null
    }).filter(Boolean)
    await LocalNotifications.cancel({ notifications: [{ id: WATER_COUNT_ID }, { id: WATER_SNOOZE_ID }] })
    if (notifications.length) await LocalNotifications.schedule({ notifications: notifications as NonNullable<typeof notifications[number]>[] })
    setWater(current => ({ ...current, reminderEnabled: true }))
    setStatus(notifications.length ? 'Water reminders set for the remaining 10:00 AM–10:00 PM slots today.' : 'Today’s reminder window has passed; reminders will be set when you enable them tomorrow.')
  }, [])

  useEffect(() => {
    const listener = LocalNotifications.addListener('localNotificationActionPerformed', async event => {
      const actionId = event.actionId
      if (actionId === 'drink') {
        await LocalNotifications.cancel({ notifications: [{ id: WATER_SNOOZE_ID }] })
        setWater(current => ({ ...current, date: localDateKey(), ml: current.date === localDateKey() ? current.ml + WATER_ML : WATER_ML }))
        setStatus(`Logged ${WATER_ML} ml of water.`)
      } else if (actionId === 'snooze') {
        const at = new Date(Date.now() + 5 * 60_000)
        await LocalNotifications.schedule({ notifications: [{ id: WATER_SNOOZE_ID, title: 'Water reminder', body: 'You asked to be reminded. Have some water when ready.', schedule: { at }, actionTypeId: WATER_ACTIONS }] })
        setStatus('Reminder snoozed for five minutes. Water is not counted until you confirm.')
      }
    })
    return () => { void listener.then(handle => handle.remove()) }
  }, [])

  const walkingCalories = steps === null ? null : Math.round((steps * 0.0007) * weightKg * 0.5)

  return <section className="device-trackers" aria-label="Device steps and water reminders">
    <article className="panel device-tracker-card">
      <header><span className="tracker-icon violet"><Footprints size={18} /></span><div><h2>Steps today</h2><p>Reads phone step records through Health Connect when available.</p></div></header>
      <strong className="device-tracker-value">{steps === null ? '—' : steps.toLocaleString()} <small>steps</small></strong>
      <p className="dashboard-data-note">{steps === null ? 'No step data loaded. The app will not assume or fabricate a count.' : `Walking energy estimate: about ${walkingCalories} kcal · rough estimate, not a measured value.`} Source: {permission}.</p>
      <div className="device-actions"><button className="filter-reset" onClick={() => void readSteps()}><RefreshCw size={14} /> Connect / refresh Health Connect</button><button className="filter-reset" onClick={() => { const raw = window.prompt('Enter today’s step count (manual fallback):', String(steps ?? '')); if (raw === null) return; const value = Number(raw); if (!Number.isInteger(value) || value < 0) { setStatus('Enter a non-negative whole number of steps.'); return }; setSteps(value); setPermission('Manual entry'); localStorage.setItem(STEP_KEY, JSON.stringify({ date: localDateKey(), count: value, source: 'Manual' })) }}>Manual steps</button></div>
      <p className="device-help"><Smartphone size={13} /> Google Fit, Samsung Health, or another tracker must write records to Health Connect; direct manufacturer-app access is not assumed. Choose one preferred source in Health Connect to reduce duplicates.</p>
    </article>
    <article className="panel device-tracker-card">
      <header><span className="tracker-icon aqua"><GlassWater size={18} /></span><div><h2>Water reminders</h2><p>Local notifications, subject to Android battery and notification settings.</p></div></header>
      <strong className="device-tracker-value">{water.ml.toLocaleString()} <small>ml / {water.target.toLocaleString()} ml</small></strong>
      <div className="tracker-progress"><span style={{ width: `${Math.min(100, water.ml / water.target * 100)}%` }} /></div>
      <label className="device-water-target">Daily target (ml)<input type="number" min="250" max="10000" step="250" value={water.target} onChange={event => setWater(current => ({ ...current, target: Math.max(250, Number(event.target.value) || 250) }))} /></label>
      <label className="device-water-target">Water per confirmation (ml)<input type="number" min="50" max="1000" step="50" defaultValue={WATER_ML} disabled aria-label="Water intake per reminder confirmation (fixed at 250 ml)" /></label>
      <div className="device-actions"><button className="filter-reset" onClick={() => void scheduleWaterDay().catch(error => setStatus(error instanceof Error ? error.message : 'Unable to enable reminders.'))}><Bell size={14} /> Enable today’s reminders</button><button className="filter-reset" onClick={() => setWater(current => ({ ...current, ml: current.ml + WATER_ML }))}>Log {WATER_ML} ml now</button></div>
      <p className="device-help"><Bell size={13} /> Scheduled at 10 AM, then every 2 hours through 10 PM. Snooze creates a five-minute reminder; it does not add water. Confirming adds {WATER_ML} ml.</p>
    </article>
    {status && <p className="device-tracker-status" role="status">{status}</p>}
  </section>
}
