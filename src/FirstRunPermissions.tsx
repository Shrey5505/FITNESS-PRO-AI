import { useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import { Health } from '@capgo/capacitor-health'
import { Bell, Check, Footprints, ShieldCheck } from 'lucide-react'

const FIRST_RUN_KEY = 'fpa-first-run-permissions-v1'
type PermissionStatus = 'pending' | 'granted' | 'denied' | 'unavailable'
type PermissionChoices = { steps: PermissionStatus; notifications: PermissionStatus; dismissed: boolean }
const initial: PermissionChoices = { steps: 'pending', notifications: 'pending', dismissed: false }
function loadChoices(): PermissionChoices {
  try { return { ...initial, ...JSON.parse(localStorage.getItem(FIRST_RUN_KEY) ?? '{}') as Partial<PermissionChoices> } }
  catch { return initial }
}

/** Explains device access before invoking Android's permission dialogs. Each OS permission is requested only after an explicit user action. */
export default function FirstRunPermissions() {
  const [choices, setChoices] = useState(loadChoices)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const save = (next: PermissionChoices) => { setChoices(next); localStorage.setItem(FIRST_RUN_KEY, JSON.stringify(next)) }

  if (choices.dismissed || !Capacitor.isNativePlatform()) return null

  async function connectSteps() {
    setBusy(true); setMessage('')
    try {
      const available = await Health.isAvailable()
      if (!available) { save({ ...choices, steps: 'unavailable' }); setMessage('Health Connect is unavailable. You can install or enable Health Connect, then connect a supported app that syncs step records. No step count will be fabricated.'); return }
      await Health.requestAuthorization({ read: ['steps'] })
      save({ ...choices, steps: 'granted' })
      setMessage('Step permission requested. FITNESS PRO will display steps only when Health Connect has records; connect a compatible tracker/source in Health Connect.')
    } catch (error) {
      save({ ...choices, steps: 'denied' })
      setMessage(error instanceof Error ? `Step access was not granted: ${error.message}` : 'Step access was not granted. You can change permission in Android settings.')
    } finally { setBusy(false) }
  }

  async function enableNotifications() {
    setBusy(true); setMessage('')
    try {
      const current = await LocalNotifications.checkPermissions()
      const result = current.display === 'granted' ? current : await LocalNotifications.requestPermissions()
      const granted = result.display === 'granted'
      save({ ...choices, notifications: granted ? 'granted' : 'denied' })
      setMessage(granted ? 'Notification permission granted. You can enable scheduled water reminders in the tracker.' : 'Notifications were not allowed. You can enable them later in Android settings.')
    } catch (error) {
      save({ ...choices, notifications: 'denied' })
      setMessage(error instanceof Error ? error.message : 'Could not request notification permission.')
    } finally { setBusy(false) }
  }

  const complete = () => save({ ...choices, dismissed: true })
  return <div className="device-onboarding-backdrop">
    <section className="device-onboarding" role="dialog" aria-modal="true" aria-labelledby="device-onboarding-title">
      <span className="device-onboarding-mark"><ShieldCheck size={23} /></span>
      <p className="eyebrow"><span className="eyebrow-line" /> DEVICE SETUP</p>
      <h1 id="device-onboarding-title">Connect your fitness tools</h1>
      <p className="device-onboarding-intro">Choose what FITNESS PRO may access. Android will show its own permission prompt. You can skip either option; these permissions are not required to use the app.</p>
      <article className="device-permission-option"><span><Footprints size={18} /></span><div><b>Step count</b><small>Reads step records from Health Connect only. A compatible source app must sync its data to Health Connect; not every phone's built-in pedometer shares data. No step values are invented.</small><em>Status: {choices.steps}</em></div><button disabled={busy || choices.steps === 'granted'} onClick={() => void connectSteps()}>{choices.steps === 'granted' ? <><Check size={14} /> Allowed</> : 'Connect'}</button></article>
      <article className="device-permission-option"><span><Bell size={18} /></span><div><b>Notifications</b><small>Allows scheduled water reminders and snooze notifications. Android may restrict delivery when notifications or background activity are disabled.</small><em>Status: {choices.notifications}</em></div><button disabled={busy || choices.notifications === 'granted'} onClick={() => void enableNotifications()}>{choices.notifications === 'granted' ? <><Check size={14} /> Allowed</> : 'Allow'}</button></article>
      {message && <p className="device-onboarding-message" role="status">{message}</p>}
      <button className="save-button" disabled={busy} onClick={complete}>Continue to FITNESS PRO</button>
      <button className="device-onboarding-skip" disabled={busy} onClick={complete}>Skip for now — permissions can be enabled later</button>
      <p className="device-onboarding-privacy">Permission choices and fitness records are stored on this device. The app does not upload health data to a cloud account.</p>
    </section>
  </div>
}
