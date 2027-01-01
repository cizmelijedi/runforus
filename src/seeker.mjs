// Optional Three.js playback adapter. Supply a loaded GLTFLoader result.
// The caller controls world position, navigation, collisions and game events.
const speeds = { Sneak:.4, Idle:0, Seek:.4, Walk:1.30/1.08, Run:2.30/.68 };
// Times in seconds within each clip. These are visual cues, independent of game rules.
export const cues = {
 SuspiciousBrow:[[.16,'glance'],[.60,'lift']],
 SlowTurn:[[.66,'glance'],[2.32,'facing']],
 FakeDeparture:[[1.76,'facingAway'],[2.16,'glanceBack'],[2.48,'turnBack']],
 DeskInspection:[[1.40,'lookUnder'],[2.32,'rise']],
 CloseEncounter:[[1.32,'leanIn'],[1.72,'refocus']],
 MoustacheStroke:[[.96,'stroke'],[2,'stroke']],
 FalseAccusation:[[.76,'point'],[1.64,'doubt'],[2.28,'sheepish']],
 Sneak:[[0,'toeLeft'],[1,'toeRight']],
 VictoryLaugh:[[.68,'laugh'],[1.12,'laugh'],[1.56,'laugh']],
 Surrender:[[.96,'handsUp'],[2.04,'slump']]
};
export function makeSeeker(THREE, gltf, onCue) {
  const object = gltf.scene;
  const mixer = new THREE.AnimationMixer(object);
  const actions = new Map(gltf.animations.map(clip => [clip.name, mixer.clipAction(clip)]));
  const loops = name => Object.prototype.hasOwnProperty.call(speeds, name);
  const timed = new Set();
  let active, next = 'Idle', elapsed = 0;
  function play(name, fade=.16, resume='Idle', restart=false) {
    if (!actions.has(name)) throw new RangeError('Unknown Mr. Saymaz clip ' + name);
    if (!loops(resume)) throw new RangeError('Resume requires a loop');
    const action = actions.get(name);
    if (action === active && !restart) return;
    next = resume;
    elapsed = 0;
    action.reset().setEffectiveTimeScale(1).setEffectiveWeight(1);
    action.clampWhenFinished = !loops(name);
    action.setLoop(loops(name) ? THREE.LoopRepeat : THREE.LoopOnce, loops(name) ? Infinity : 1);
    action.play();
    if (active && action !== active) {
      if (fade > 0) {
        action.crossFadeFrom(active, fade, false);
        timed.add(active);
      } else active.stop();
    }
    active = action;
    timed.delete(action);
  }
  // Finish events run during the mix. Switch only after that update completes.
  let done = null;
  const finished = event => { done = event.action; };
  mixer.addEventListener('finished', finished);
  play('Idle',0);
  return {
    object, play,
    get clip(){return active.getClip().name},
    get speed(){return speeds[active.getClip().name] || 0},
    update(seconds){
      if (!Number.isFinite(seconds) || seconds <= 0) return;
      const {name,duration} = active.getClip();
      const before=elapsed;
      elapsed+=seconds;
      const after=elapsed;
      mixer.update(seconds);
      if (done === active) play(next,.15);
      done = null;
      for (const old of timed) {
        if (old.getEffectiveWeight() <= .0001) {
          old.stop();
          timed.delete(old);
        }
      }
      if (onCue && cues[name]) {
        // Use half-open sample windows so skipped frames do not drop a marker.
        const first = loops(name) ? Math.floor(before/duration) : 0;
        const last = loops(name) ? Math.floor(after/duration) : 0;
        for(let k=first;k<=last;k++) for(const [at,cue] of cues[name]){
          const time = k*duration+at;
          if(time>=before && time<after) onCue({clip:name,cue,seconds:at,cycle:k});
        }
      }
    },
    dispose(){
      mixer.removeEventListener('finished', finished);
      mixer.stopAllAction();
      mixer.uncacheRoot(object);
      timed.clear();
    }
  };
}
