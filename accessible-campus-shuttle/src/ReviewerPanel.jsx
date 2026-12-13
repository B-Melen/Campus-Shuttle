// Reviewer controls sit OUTSIDE the phone. They are not part of the rider
// app: they start each use case and switch the simulated conditions.
const CASES = [
  {
    id: 'uc1', title: 'UC-1 · Book a ride (routine)', rider: 'Maya, power-wheelchair user',
    task: 'It is 2:00 pm at Parkside Hall. Book a ride to the Science Complex, leaving now, that gets you there before your 2:30 lab.',
  },
  {
    id: 'uc2', title: 'UC-2 · Find and board the right shuttle', rider: 'David, blind screen-reader user',
    task: 'Your ride on S-12 is booked. When the app says it is time to leave, walk to Library North pickup and board your shuttle, not a different one.',
  },
  {
    id: 'uc3', title: 'UC-3 · Ramp fails at pickup (high stress)', rider: 'Maya, power-wheelchair user',
    task: 'Your shuttle S-12 is booked and on its way. Watch the trip status. If something goes wrong, still get to class before 2:30.',
  },
];

const startOpen = (() => { try { return !window.matchMedia('(max-width: 520px)').matches; } catch { return true; } })();

export default function ReviewerPanel({ scenario, start, variants, setVariants, settings, setSettings, screenName, rider, resetNeeds }) {
  const toggle = (k) => setVariants({ ...variants, [k]: !variants[k] });
  const toggleS = (k) => setSettings({ ...settings, [k]: !settings[k] });
  return (
    <aside className="panel" aria-label="Reviewer controls">
      <h1 className="panel-title">Accessible Campus Shuttle</h1>
      <p className="panel-lede">CECS 448 · Group 6 · Assignment 4. A working rider app with fictional data and simulated shuttles. Nothing here connects to real vehicles, locations, payments or people.</p>
      <details className="panel-box" open={startOpen}>
        <summary>Reviewer controls <span className="muted">(not part of the rider app)</span></summary>
        <p className="muted small">Pick a use case to reset the app to its starting point. Currently: {rider.fullName}, {screenName} screen.</p>
        {CASES.map((c) => (
          <div key={c.id} className={`case${scenario === c.id ? ' case-on' : ''}`}>
            <h2>{c.title}</h2>
            <p className="small"><strong>Rider:</strong> {c.rider}</p>
            <p className="small">{c.task}</p>
            {c.id === 'uc2' && (
              <label className="check"><input type="checkbox" checked={variants.wrongShuttleFirst} onChange={() => toggle('wrongShuttleFirst')} /> A different shuttle (S-04) arrives first</label>
            )}
            {c.id === 'uc3' && (
              <>
                <label className="check"><input type="checkbox" checked={variants.noReplacement} onChange={() => toggle('noReplacement')} /> No replacement shuttle within 15 min</label>
                <label className="check"><input type="checkbox" checked={variants.offline} onChange={() => toggle('offline')} /> Rider's phone has no signal</label>
              </>
            )}
            <button type="button" className="btn btn-panel" onClick={() => start(c.id)}>
              {scenario === c.id ? 'Restart' : 'Start'} {c.id.toUpperCase().replace('UC', 'UC-')}
            </button>
          </div>
        ))}
        <h2 className="panel-sub">Simulation settings</h2>
        <label className="check"><input type="checkbox" checked={settings.sound} onChange={() => toggleS('sound')} /> Play speech and chimes aloud (uses your device's speaker)</label>
        <label className="check"><input type="checkbox" checked={settings.fast} onChange={() => toggleS('fast')} /> Fast mode: shorten simulated waits</label>
        <label className="check"><input type="checkbox" checked={settings.autoWalk} onChange={() => toggleS('autoWalk')} /> UC-2: advance walking directions automatically</label>
        <button type="button" className="btn btn-panel-secondary" onClick={resetNeeds}>Restore sample saved needs</button>
        <p className="muted small">Vibration patterns play on phones that support them (most Android browsers). On other devices, the black banner under the app bar shows each vibration and spoken message.</p>
      </details>
    </aside>
  );
}
