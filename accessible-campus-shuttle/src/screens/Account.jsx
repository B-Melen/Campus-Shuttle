import { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { ScreenTitle, Button, Hero, Steps, Spinner } from '../components.jsx';
import { NEED_LABELS, RIDE_LINE, PAST_TRIPS, REPORT_CATEGORIES, SAVED_PLACES, DAVID_TRIP } from '../data/mockData.js';
import { submitReport } from '../sim/simulator.js';

export function Needs() {
  const { needs, setNeeds, confirm } = useApp();
  const [saved, setSaved] = useState(false);
  const toggle = (k) => { setNeeds({ ...needs, [k]: !needs[k] }); setSaved(true); };
  const any = Object.values(needs).some(Boolean);
  return (
    <>
      <ScreenTitle>My needs</ScreenTitle>
      <p className="muted">Saved once and used in every booking. Functional needs only, never a diagnosis. Only shared with support when you ask for help.</p>
      <ul className="toggles">
        {Object.entries(NEED_LABELS).map(([k, label]) => (
          <li key={k}>
            <label className="toggle" htmlFor={`need-${k}`}>
              <span>{label}</span>
              <input id={`need-${k}`} type="checkbox" role="switch" checked={!!needs[k]} onChange={() => toggle(k)} />
            </label>
          </li>
        ))}
      </ul>
      <p role="status" className="saved">{saved ? '✓ Saved. Changes apply to your next booking.' : ''}</p>
      <Button variant="danger-outline" disabled={!any} onClick={() => confirm({
        title: 'Delete all saved needs?',
        body: 'You will need to tell us your needs again on your next booking. This cannot be undone.',
        confirmLabel: 'Delete all', cancelLabel: 'Keep my needs', danger: true,
        onConfirm: () => { setNeeds(Object.fromEntries(Object.keys(needs).map((k) => [k, false]))); setSaved(true); },
      })}>Delete all saved needs</Button>
    </>
  );
}

export function Help() {
  const { go } = useApp();
  return (
    <>
      <ScreenTitle>Help</ScreenTitle>
      <Button onClick={() => go('agent', { reason: 'help' })}>Talk to a person</Button>
      <Button variant="secondary" onClick={() => go('report')}>Report a problem</Button>
      <p className="fallback">Ride line, 24 hours: <strong>{RIDE_LINE}</strong>. Every stop has a blue help point with a speaker and a button.</p>
    </>
  );
}

// FR-5: report a barrier or problem and see its status.
export function Report() {
  const { params, go } = useApp();
  const [cat, setCat] = useState('');
  const [place, setPlace] = useState(params?.place || SAVED_PLACES[0].name);
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');
  const [state, setState] = useState('form'); // form | sending | sent
  const [ticket, setTicket] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    if (!cat) { setError('Choose what went wrong.'); document.getElementById('cat-0')?.focus(); return; }
    setError(''); setState('sending');
    const r = await submitReport();
    setTicket(r.ticket); setState('sent');
  };
  if (state === 'sending') return (<><ScreenTitle>Report a problem</ScreenTitle><Spinner label="Sending your report…" /></>);
  if (state === 'sent') return (
    <>
      <ScreenTitle>Report sent</ScreenTitle>
      <Hero kind="ok" title={`Reference ${ticket}`}><p>{cat} · {place}</p></Hero>
      <Steps label="Report status" current={1} items={['Report sent', 'Received by Shuttle Support', 'Maintenance and disability services notified']} />
      <p className="muted">You'll get a notification when the status changes. Sample data: this demo stops at "Received".</p>
      <Button variant="secondary" onClick={() => go('help', null, true)}>Back to Help</Button>
    </>
  );
  return (
    <>
      <ScreenTitle>Report a problem</ScreenTitle>
      <form onSubmit={submit} noValidate>
        <fieldset className="radios" aria-describedby={error ? 'cat-err' : undefined}>
          <legend>What went wrong?</legend>
          {error && <p id="cat-err" className="error" role="alert">✕ {error}</p>}
          {REPORT_CATEGORIES.map((c, i) => (
            <label key={c} className="radio"><input id={`cat-${i}`} type="radio" name="cat" value={c} checked={cat === c} onChange={() => setCat(c)} /> {c}</label>
          ))}
        </fieldset>
        <div className="field">
          <label className="field-label" htmlFor="place">Where</label>
          <select id="place" value={place} onChange={(e) => setPlace(e.target.value)}>
            {SAVED_PLACES.map((p) => <option key={p.id}>{p.name}</option>)}
            {params?.place && !SAVED_PLACES.some((p) => p.name === params.place) && <option>{params.place}</option>}
          </select>
        </div>
        <div className="field">
          <label className="field-label" htmlFor="details">Details (optional)</label>
          <textarea id="details" rows={3} value={details} onChange={(e) => setDetails(e.target.value)} />
        </div>
        <Button variant="primary" type="submit">Send report</Button>
      </form>
    </>
  );
}

export function Trips() {
  const { rider, trip, setTrip, go, confirm } = useApp();
  const mayaUpcoming = rider.id === 'maya' && trip && ['booked', 'recovering'].includes(trip.status);
  const davidUpcoming = rider.id === 'david' && trip && ['waiting', 'leave', 'walking'].includes(trip.status);
  return (
    <>
      <ScreenTitle>Trips</ScreenTitle>
      <h2 className="sub">Upcoming</h2>
      {!mayaUpcoming && !davidUpcoming && <p className="empty">No upcoming rides. <button type="button" className="link" onClick={() => go('plan')}>Request a ride</button></p>}
      {mayaUpcoming && (
        <div className="card">
          <strong>{trip.window.time} · {trip.vehicle?.shuttle || trip.window.shuttle}</strong>
          <span className="muted">{trip.window.where} → Science Complex</span>
          <Button onClick={() => go('track')}>Track</Button>
          <Button variant="danger-outline" onClick={() => confirm({
            title: 'Cancel this ride?', body: 'Your wheelchair space will be released for other riders.',
            confirmLabel: 'Cancel ride', cancelLabel: 'Keep ride', danger: true,
            onConfirm: () => setTrip(null),
          })}>Cancel ride</Button>
        </div>
      )}
      {davidUpcoming && (
        <div className="card">
          <strong>{DAVID_TRIP.pickup} · {DAVID_TRIP.shuttle}</strong>
          <span className="muted">{DAVID_TRIP.stop} → {DAVID_TRIP.route}</span>
        </div>
      )}
      <h2 className="sub">Past trips (sample)</h2>
      {PAST_TRIPS.map((t) => (
        <div key={t.id} className="card">
          <strong>{t.from} → {t.to}</strong>
          <span className="muted">{t.when} · {t.note}</span>
          <button type="button" className="link" onClick={() => go('report', { place: t.from })}>Report a problem with this trip</button>
        </div>
      ))}
    </>
  );
}
