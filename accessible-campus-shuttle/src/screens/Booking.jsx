import { useEffect, useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { ScreenTitle, Button, NeedsChips, Tag, Hero, Spinner, Steps } from '../components.jsx';
import { LATER_TIMES, RIDE_LINE, DAVID_TRIP } from '../data/mockData.js';
import { searchPickupTimes, confirmBooking, PATTERNS } from '../sim/simulator.js';

export function Home() {
  const { rider, trip, go, setTrip } = useApp();
  const active = trip && !['done', 'onboard'].includes(trip.status);
  const booked = active && rider.id === 'maya';
  return (
    <>
      <ScreenTitle>Hi {rider.name}</ScreenTitle>
      {booked && (
        <Hero kind="ok" title={`Ride booked: ${trip.window.shuttle}`}>
          <p>Pickup {trip.window.time} at {trip.window.where}</p>
          <Button onClick={() => go('track')}>Track my shuttle</Button>
        </Hero>
      )}
      {rider.id === 'david' && trip?.status === 'leave' && (
        <Hero kind="info" title="Time to leave" role="alert">
          <p>For {DAVID_TRIP.stop}, {DAVID_TRIP.walk}. Shuttle {DAVID_TRIP.shuttle} picks you up at {DAVID_TRIP.pickup}.</p>
          <Button onClick={() => { setTrip({ ...trip, status: 'walking' }); go('walk'); }}>Start walking directions</Button>
        </Hero>
      )}
      {rider.id === 'david' && trip?.status === 'waiting' && (
        <Hero kind="info" title={`Ride booked: ${DAVID_TRIP.shuttle} to ${DAVID_TRIP.route}`}>
          <p>Pickup {DAVID_TRIP.pickup} at {DAVID_TRIP.stop}. We'll tell you when to leave.</p>
        </Hero>
      )}
      {rider.id === 'david' && trip?.status === 'walking' && (
        <Hero kind="info" title="Walking directions in progress">
          <Button onClick={() => go('walk')}>Continue walking directions</Button>
        </Hero>
      )}
      <NeedsChips />
      {!active && <Button onClick={() => go('plan')}>Request a ride</Button>}
      <Button variant="secondary" onClick={() => go('trips')}>My trips</Button>
      <p className="fallback">No smartphone or no signal? Call the ride line at <strong>{RIDE_LINE}</strong> or press the blue help point at any shuttle stop. Your saved needs follow your campus ID.</p>
    </>
  );
}

export function Plan() {
  const { rider, plan, setPlan, go } = useApp();
  return (
    <>
      <ScreenTitle>Where to?</ScreenTitle>
      <NeedsChips />
      <div className="field"><span className="field-label">Pickup</span><strong>{rider.home}</strong><span className="muted">Current location · step-free stop</span></div>
      <div className="field"><span className="field-label">Destination</span><strong>{rider.destination}</strong><span className="muted">Saved place</span></div>
      <fieldset className="seg">
        <legend>When</legend>
        <button type="button" aria-pressed={plan.when === 'now'} onClick={() => setPlan({ when: 'now' })}>Leave now</button>
        <button type="button" aria-pressed={plan.when !== 'now'} onClick={() => setPlan({ when: plan.when === 'now' ? 't1530' : plan.when })}>Later</button>
      </fieldset>
      {plan.when !== 'now' && (
        <div className="field">
          <label className="field-label" htmlFor="later-time">Pickup time</label>
          <select id="later-time" value={plan.when} onChange={(e) => setPlan({ when: e.target.value })}>
            {LATER_TIMES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
        </div>
      )}
      <Button onClick={() => go('times')}>Find pickup times</Button>
    </>
  );
}

export function PickupTimes() {
  const { rider, needs, plan, search, setSearch, go } = useApp();
  const [why, setWhy] = useState(false);
  useEffect(() => {
    if (search.result && search.when === plan.when && !search.loading) return undefined;
    let live = true;
    setSearch({ loading: true, result: null, selected: null, when: plan.when });
    searchPickupTimes({ when: plan.when, needs }).then((result) => {
      if (live) setSearch({ loading: false, result, selected: null, when: plan.when });
    });
    return () => { live = false; };
  }, [plan.when]); // eslint-disable-line react-hooks/exhaustive-deps

  if (search.loading || !search.result) {
    return (<><ScreenTitle>Pickup times</ScreenTitle><Spinner label="Checking open wheelchair spaces and ramp checks…" /></>);
  }
  const { windows, hidden, noService } = search.result;
  const isMaya = rider.id === 'maya';

  if (noService) {
    const alts = [noService.nextWindow, noService.nearbyWindow];
    return (
      <>
        <ScreenTitle>No suitable shuttle at 5:00 pm</ScreenTitle>
        <Hero kind="warn" title="We couldn't find a shuttle that can board you then.">
          <p>{noService.reason}</p>
        </Hero>
        <h2 className="sub">Other options</h2>
        <WindowList list={alts} showLate={false} />
        <div className="sticky-actions">
          <Button disabled={!search.selected} onClick={() => go('review')}>{search.selected ? 'Continue' : 'Choose a pickup time'}</Button>
          <Button variant="secondary" onClick={() => go('waitlist')}>Join the waitlist for 5:00 pm</Button>
          <Button variant="secondary" onClick={() => go('agent', { reason: 'booking' })}>Talk to a person</Button>
        </div>
      </>
    );
  }

  return (
    <>
      <ScreenTitle>Pickup times</ScreenTitle>
      <p className="muted">Every shuttle listed has an open wheelchair space and passed its last ramp check. Ranked for your needs.{isMaya ? ` Lab starts ${rider.classTime}.` : ''}</p>
      <WindowList list={windows} showLate={isMaya} />
      {hidden.length > 0 && (
        <>
          <button type="button" className="link" aria-expanded={why} onClick={() => setWhy(!why)}>
            Why {hidden.length === 1 ? 'is 1 shuttle' : `are ${hidden.length} shuttles`} not shown?
          </button>
          {why && <p className="note-box">Shuttle {hidden.map((h) => h.shuttle).join(', ')} (pickup {hidden[0].time}) has no open wheelchair space. We never offer a shuttle that cannot board you.</p>}
        </>
      )}
      <div className="sticky-actions">
        <Button disabled={!search.selected} aria-disabled={!search.selected} onClick={() => go('review')}>
          {search.selected ? 'Continue' : 'Choose a pickup time'}
        </Button>
      </div>
    </>
  );
}

function WindowList({ list, showLate }) {
  const { search, setSearch } = useApp();
  return (
    <div role="radiogroup" aria-label="Pickup times" className="options">
      {list.map((w) => {
        const sel = search.selected?.id === w.id;
        return (
          <button key={w.id} type="button" role="radio" aria-checked={sel} className={`opt${sel ? ' opt-sel' : ''}`}
            onClick={() => setSearch({ ...search, selected: w })}>
            <span className="opt-head">
              <span className="opt-time">{w.time}</span>
              {sel ? <span className="opt-picked">✓ Selected</span> : w.rank && <span className="opt-rank">{w.rank}</span>}
            </span>
            <span className="muted">Arrive {w.arrive} · Shuttle {w.shuttle}</span>
            <span className="muted">{w.where} · {w.path}</span>
            <span className="tags">
              <Tag kind="ok">Wheelchair space open</Tag>
              <Tag kind="ok">Ramp check passed {w.rampCheck}</Tag>
              {showLate && w.lateForClass && <Tag kind="bad">Arrives after 2:30 class</Tag>}
              {showLate && w.tight && <Tag kind="warn">Arrives 3 min before class</Tag>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function Waitlist() {
  const { go } = useApp();
  return (
    <>
      <ScreenTitle>You're on the waitlist</ScreenTitle>
      <Hero kind="ok" title="Waitlisted for 5:00 pm">
        <p>If a wheelchair space opens on a shuttle with a passed ramp check, we'll vibrate, say it, and hold it for you for 5 minutes.</p>
      </Hero>
      <p className="muted">Sample data: no space opens in this demo.</p>
      <Button variant="secondary" onClick={() => go('home', null, true)}>Back to home</Button>
    </>
  );
}

export function Review() {
  const { rider, needs, search, setSearch, go, back, setTrip, cue } = useApp();
  const [busy, setBusy] = useState(false);
  const w = search.selected;
  if (!w) return (<><ScreenTitle>Review your ride</ScreenTitle><p>No pickup time chosen.</p><Button onClick={() => go('times')}>Choose a pickup time</Button></>);
  const list = ['ramp', 'space', 'extra'].filter((k) => needs[k]).map((k) => ({ ramp: 'Ramp', space: 'Wheelchair space', extra: 'Extra boarding time' }[k]));
  const confirm = async () => {
    setBusy(true);
    const r = await confirmBooking(w);
    setTrip({ status: 'booked', window: w, bookingId: r.bookingId, armFailure: false });
    setSearch({ loading: false, result: null, selected: null, when: null });
    cue({ pattern: PATTERNS.confirm, vib: 'two short pulses', said: `Booked. ${needs.space ? 'Wheelchair space held' : 'Seat held'} on shuttle ${w.shuttle}.` });
    go('booked', null, true);
  };
  return (
    <>
      <ScreenTitle>Review your ride</ScreenTitle>
      <dl className="kv">
        <dt>Pickup</dt><dd>{w.time}</dd>
        <dt>Where</dt><dd>{w.where}</dd>
        <dt>Arrive</dt><dd>{w.arrive} · {rider.destination}</dd>
        <dt>Shuttle</dt><dd>{w.shuttle}</dd>
        <dt>Your needs</dt><dd>{list.length ? list.join(', ') : 'None saved'}</dd>
        <dt>Fare</dt><dd>$0.00 · free with campus ID</dd>
        <dt>Pay with</dt><dd>Campus ID card ending 4412 (tap to pay, no card details spoken)</dd>
      </dl>
      {busy ? <Spinner label="Confirming your ride…" /> : (
        <>
          <Button onClick={confirm}>Confirm ride</Button>
          <Button variant="secondary" onClick={back}>Change pickup time</Button>
        </>
      )}
    </>
  );
}

export function Booked() {
  const { trip, needs, go } = useApp();
  const w = trip.window;
  return (
    <>
      <ScreenTitle>You're booked</ScreenTitle>
      <Hero kind="ok" title={`${needs.space ? 'Wheelchair space held' : 'Seat held'} on ${w.shuttle}`}>
        <p>Pickup {w.time} at {w.where}</p>
        <p>Arrive {w.arrive}</p>
      </Hero>
      <p>We'll tell you when to leave, and confirm the ramp is deployed before you go to the curb.</p>
      <p className="muted">Booking reference {trip.bookingId}</p>
      <Button onClick={() => go('track')}>Track my shuttle</Button>
      <Button variant="secondary" onClick={() => go('home', null, true)}>Done</Button>
    </>
  );
}

// Live trip status. In UC-1 it runs to "Ramp deployed"; when the reviewer
// starts UC-3 the ramp self-check fails partway and the alert interrupts.
export function Track() {
  const { trip, setTrip, go, cue, runSteps } = useApp();
  const v = trip.vehicle || { shuttle: trip.window.shuttle, arrives: trip.window.time.split(' ')[0], where: trip.window.where };
  const replacement = !!trip.vehicle;
  const [step, setStep] = useState(trip.trackStep ?? (replacement ? 1 : 2));
  const items = [
    replacement ? `Wheelchair space held on ${v.shuttle}` : 'Wheelchair space held',
    replacement ? `${v.shuttle} on the way, arrives ${v.arrives}` : 'Ramp self-check passed 1:58',
    replacement ? `${v.shuttle} ramp check passed` : 'Shuttle on the way',
    'Ramp deployed, ready for you',
  ];
  useEffect(() => {
    if (step >= 4) return undefined;
    if (!replacement && trip.armFailure) {
      return runSteps([{ after: 3500 }], () => {
        setTrip({ ...trip, status: 'recovering' });
        cue({ pattern: [600, 200, 600, 200, 600], vib: 'three long pulses (alert)', said: `Ramp problem on shuttle ${v.shuttle}. It can't board you. You don't need to go to the curb yet.`, alert: true });
        go('alert', null, true);
      });
    }
    const seq = [];
    for (let s = step + 1; s <= 4; s++) seq.push({ after: 2600, s });
    return runSteps(seq, ({ s }) => {
      setStep(s);
      if (s === 4) cue({ pattern: [500, 150, 150, 150, 500], vib: 'long, short, long (your trip)', said: `Ramp deployed on ${v.shuttle}. Ready for you.` });
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const ready = step >= 4;
  return (
    <>
      <ScreenTitle>{ready ? 'Your ramp is ready' : `Shuttle ${v.shuttle} is on the way`}</ScreenTitle>
      <Hero kind={ready ? 'ok' : 'info'} title={ready ? `Ramp deployed on ${v.shuttle}` : `Arrives ${v.arrives}`}>
        <p>{v.where}{v.arriveClass ? ` · arrive Science Complex ${v.arriveClass}, before class` : ''}</p>
      </Hero>
      <Steps items={items} current={step} label="Trip status" />
      {ready ? (
        <>
          <Button onClick={() => { setTrip({ ...trip, status: 'onboard' }); go('onboard', null, true); }}>I'm on board</Button>
          <button type="button" className="link link-strong" onClick={() => go('agent', { reason: 'curb' })}>Still can't board? Talk to a person now</button>
        </>
      ) : (
        <>
          <p className="muted">Stay inside. We'll vibrate and say it when the ramp is deployed.</p>
          {!replacement && <Button variant="secondary" onClick={() => go('repick')}>Change pickup point</Button>}
        </>
      )}
    </>
  );
}

export function OnBoard() {
  const { rider, trip, go, setTrip } = useApp();
  const isDavid = rider.id === 'david';
  const arrive = isDavid ? DAVID_TRIP.arrive : trip?.vehicle?.arriveClass || trip?.window?.arrive;
  return (
    <>
      <ScreenTitle>You're on board</ScreenTitle>
      <Hero kind="ok" title={`Next stop: ${isDavid ? DAVID_TRIP.route : 'Science Complex'}`}>
        <p>{isDavid ? '6 minutes' : `Arrive ${arrive}`} · exit on the {isDavid ? 'right' : 'right'} side</p>
      </Hero>
      <Steps label="Trip progress" current={1} items={['Boarded', `${isDavid ? DAVID_TRIP.route : 'Science Complex'} (next stop)`]} />
      <p>{isDavid ? 'We\'ll announce the stop by voice and vibration one minute before you arrive.' : 'We\'ll remind you to release your securement one stop before you arrive.'}</p>
      <Button variant="secondary" onClick={() => { setTrip({ ...trip, status: 'done' }); go('home', null, true); }}>Finish trip</Button>
    </>
  );
}
