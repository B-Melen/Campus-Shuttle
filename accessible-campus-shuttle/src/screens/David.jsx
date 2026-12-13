import { useEffect, useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { ScreenTitle, Button, Hero, Steps } from '../components.jsx';
import { DAVID_TRIP, WALK_STEPS, OTHER_SHUTTLE } from '../data/mockData.js';
import { chime } from '../sim/simulator.js';

// UC-2 step b: spoken, step-by-step walking guidance to the pickup point.
export function Walk() {
  const { go, cue, settings, runSteps } = useApp();
  const [i, setI] = useState(0);
  const last = WALK_STEPS.length - 1;
  useEffect(() => { cue({ said: WALK_STEPS[i], pattern: i === last ? [500, 150, 150, 150, 500] : [150], vib: i === last ? 'long, short, long: you have arrived' : 'one short pulse' }); }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!settings.autoWalk || i >= last) return undefined;
    return runSteps([{ after: 3200 }], () => setI((x) => Math.min(x + 1, last)));
  }, [i, settings.autoWalk]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <ScreenTitle>Walking to {DAVID_TRIP.stop}</ScreenTitle>
      <Hero kind={i === last ? 'ok' : 'info'} title={`Step ${i + 1} of ${WALK_STEPS.length}`}>
        <p className="big-instruction" aria-live="polite">{WALK_STEPS[i]}</p>
      </Hero>
      <Steps label="Route" current={i} items={WALK_STEPS.map((s, n) => `Step ${n + 1}`)} />
      {i < last ? (
        <>
          <Button onClick={() => setI(i + 1)}>Next instruction</Button>
          <Button variant="secondary" onClick={() => cue({ said: WALK_STEPS[i], vib: '', pattern: null, force: true })}>Repeat instruction</Button>
        </>
      ) : (
        <Button onClick={() => go('stop', null, false)}>I'm at the stop</Button>
      )}
    </>
  );
}

// UC-2 steps c to f, with alternate path A (a different shuttle arrives first).
export function AtStop() {
  const { variants, go, cue, setTrip, trip, runSteps, settings } = useApp();
  const [atStop, setAtStop] = useState(null); // null | 'other' | 'mine'
  const [phase, setPhase] = useState('waiting'); // waiting | wrong | confirmed
  const playChime = () => { if (settings.sound) chime(); };

  useEffect(() => {
    cue({ said: `Your shuttle, ${DAVID_TRIP.shuttle}, arrives in 1 minute. Listen for the ${DAVID_TRIP.chime}.`, pattern: [150], vib: 'one short pulse' });
    const seq = [];
    if (variants.wrongShuttleFirst) {
      seq.push({ after: 3500, ev: 'other' });
      seq.push({ after: 6500, ev: 'otherLeaves' });
    }
    seq.push({ after: variants.wrongShuttleFirst ? 2500 : 4000, ev: 'mine' });
    return runSteps(seq, ({ ev }) => {
      if (ev === 'other') {
        setAtStop('other');
        cue({ said: `Shuttle ${OTHER_SHUTTLE.shuttle} to ${OTHER_SHUTTLE.route} is at the stop. This is not your shuttle.`, pattern: null, vib: 'No vibration: not your shuttle' });
      }
      if (ev === 'otherLeaves') setAtStop(null);
      if (ev === 'mine') {
        setAtStop('mine');
        playChime();
        cue({ said: `${DAVID_TRIP.shuttle} to ${DAVID_TRIP.route}. This is your shuttle.`, pattern: [500, 150, 150, 150, 500], vib: 'long, short, long (your trip pattern)' });
      }
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const confirmMine = () => {
    if (atStop !== 'mine') {
      setPhase('wrong');
      cue({ said: `This is not your shuttle. Yours is ${DAVID_TRIP.shuttle}, about 20 seconds away.`, pattern: [300, 100, 300], vib: 'two firm pulses: not yours', alert: true });
      return;
    }
    setPhase('confirmed');
    cue({ said: `Door is on your ${DAVID_TRIP.door}, opening now.`, pattern: [120, 80, 120], vib: 'two short pulses' });
  };

  const stopText = atStop === 'mine' ? `${DAVID_TRIP.shuttle} to ${DAVID_TRIP.route} is at the stop` : atStop === 'other' ? `${OTHER_SHUTTLE.shuttle} to ${OTHER_SHUTTLE.route} is at the stop` : 'No shuttle at the stop yet';

  return (
    <>
      <ScreenTitle>At {DAVID_TRIP.stop}</ScreenTitle>
      <Hero kind={atStop === 'mine' ? 'ok' : 'info'} title={atStop === 'mine' ? 'Your shuttle is here' : `${DAVID_TRIP.shuttle} arrives in about 1 minute`}>
        <p aria-live="polite">{stopText}.</p>
        <p>Listen for the {DAVID_TRIP.chime}. Your phone vibrates long, short, long only for your shuttle.</p>
      </Hero>
      {phase === 'wrong' && (
        <Hero kind="bad" role="alert" title="This is not your shuttle.">
          <p>Yours is {DAVID_TRIP.shuttle}, about 20 seconds away. Stay where you are. We'll vibrate when it arrives.</p>
        </Hero>
      )}
      {phase === 'confirmed' ? (
        <>
          <Hero kind="ok" role="status" title={`Door is on your ${DAVID_TRIP.door}, opening now.`}>
            <p>The shuttle will wait until you are seated.</p>
          </Hero>
          <Button onClick={() => { setTrip({ ...trip, status: 'onboard' }); go('onboard', null, true); }}>I'm on board</Button>
        </>
      ) : (
        <>
          <Button onClick={confirmMine}>This is my shuttle</Button>
          <Button variant="secondary" onClick={() => { if (settings.sound) chime(); cue({ said: `Your shuttle plays a ${DAVID_TRIP.chime}.`, pattern: null, vib: '', force: true }); }}>Hear my shuttle's chime</Button>
          <Button variant="secondary" onClick={() => go('agent', { reason: 'stop' })}>Get help at the stop</Button>
        </>
      )}
      <p className="fallback">If your phone dies: the shuttle still plays its chime and speaks its number and route. Press the help point one step to your left to hear the next arrivals and talk to a person.</p>
    </>
  );
}
