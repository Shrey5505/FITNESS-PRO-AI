import { useEffect, useMemo, useState } from 'react'
import { ExternalLink, ImageOff, RefreshCw, Search, Wifi } from 'lucide-react'

interface WgerImage {
  image: string
  is_main?: boolean
}

interface WgerExercise {
  id: number
  name: string
  description: string
  category?: { name?: string }
  muscles?: Array<{ name?: string; name_en?: string }>
  muscles_secondary?: Array<{ name?: string; name_en?: string }>
  equipment?: Array<{ name?: string }>
  images?: WgerImage[]
}

interface WgerResponse {
  results: WgerExercise[]
  next: string | null
}

const API = 'https://wger.de/api/v2/exerciseinfo/?language=2&limit=100'

function cleanDescription(description: string) {
  const plain = description.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()
  return plain || 'No detailed description was supplied by the exercise source. Use a comfortable range of motion and stop if you feel pain.'
}

export default function OnlineExerciseCatalog() {
  const [records, setRecords] = useState<WgerExercise[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    fetch(API, { signal: controller.signal, headers: { Accept: 'application/json' } })
      .then(async response => {
        if (!response.ok) throw new Error(`Exercise service returned HTTP ${response.status}.`)
        return await response.json() as WgerResponse
      })
      .then(data => {
        if (!Array.isArray(data.results)) throw new Error('The online exercise service returned an unexpected response.')
        setRecords(data.results)
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return
        setError(reason instanceof Error ? reason.message : 'Unable to load online exercise information.')
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [attempt])

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase()
    return records.filter(item => !term || [item.name, item.category?.name ?? '', ...(item.muscles ?? []).map(m => m.name_en ?? m.name ?? ''), ...(item.equipment ?? []).map(e => e.name ?? '')].join(' ').toLocaleLowerCase().includes(term))
  }, [query, records])

  return <section className="online-exercise-catalog" aria-labelledby="online-exercise-heading">
    <header className="online-exercise-header">
      <div><span className="library-profile"><Wifi size={14} /> LIVE INTERNET CATALOG</span><h2 id="online-exercise-heading">Explore more exercises</h2><p>Exercise descriptions and available images are fetched when you open this section. The source may not provide an image for every movement or gender-specific demonstrations.</p></div>
      <a href="https://wger.de/en/software/api" target="_blank" rel="noreferrer">Source &amp; API <ExternalLink size={13} /></a>
    </header>
    <label className="online-exercise-search"><Search size={16} /><span className="visually-hidden">Filter online exercises</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search exercise, muscle, or equipment…" /></label>
    {loading && <p className="online-exercise-status" role="status">Loading exercise information from wger…</p>}
    {error && <div className="online-exercise-error" role="status"><p>Online catalog unavailable: {error} Your existing exercise library is still available above.</p><button type="button" className="filter-reset" onClick={() => setAttempt(value => value + 1)}><RefreshCw size={14} /> Try again</button></div>}
    {!loading && !error && <>
      <p className="online-exercise-count">{filtered.length} online exercises · data is provided by wger. Images are external and require internet access.</p>
      <div className="online-exercise-grid">{filtered.slice(0, 60).map(exercise => {
        const image = exercise.images?.find(item => item.is_main)?.image ?? exercise.images?.[0]?.image
        const muscles = [...(exercise.muscles ?? []), ...(exercise.muscles_secondary ?? [])].map(muscle => muscle.name_en ?? muscle.name).filter(Boolean)
        const equipment = exercise.equipment?.map(item => item.name).filter(Boolean) ?? []
        return <article className="online-exercise-card" key={exercise.id}>
          {image ? <img src={image} alt={`${exercise.name} demonstration from wger`} loading="lazy" referrerPolicy="no-referrer" onError={event => { event.currentTarget.hidden = true }} /> : <div className="online-exercise-no-image"><ImageOff size={20} /><span>No source image available</span></div>}
          <div className="online-exercise-copy"><span className="difficulty-badge">{exercise.category?.name ?? 'Exercise'}</span><h3>{exercise.name || 'Unnamed exercise'}</h3>
            {!!muscles.length && <p><b>Muscles:</b> {muscles.join(', ')}</p>}
            {!!equipment.length && <p><b>Equipment:</b> {equipment.join(', ')}</p>}
            <details><summary>Instructions and notes</summary><p>{cleanDescription(exercise.description)}</p><p className="exercise-gender-note">Source imagery is not gender-filtered. Exercise availability is not restricted by profile gender. Confirm technique and suitability with a qualified professional.</p></details>
          </div>
        </article>
      })}</div>
      {!filtered.length && <p className="online-exercise-status">No online exercises matched that search.</p>}
    </>}
  </section>
}
