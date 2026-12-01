// Sample an explicitly described route in metre space. No path finding or
// colliders are inferred from material, object names or registration flags.
import { Vector3 } from 'three';

const point = value => Array.isArray(value) && value.length === 3 && value.every(Number.isFinite);
const round = value => Number(value.toFixed(4));
const vec = xyz => new Vector3(...xyz);

function routeSamples(route, cast) {
  const { points, width, height, maxStep = 0.22, floorBand = 0.3, scanWidth = width } = route;
  if (!Array.isArray(points) || points.length < 2 || !points.every(point) ||
      ![width, height, maxStep, floorBand, scanWidth].every(x => Number.isFinite(x) && x > 0) ||
      scanWidth < width || scanWidth > 12) throw Error('Provide feet XYZ points, positive width/height and scanWidth ≤12 m');
  if (!route.start || !route.destination) throw Error('Name the start and open destination or landing');
  const half = width / 2;
  // Include both claimed width boundaries alongside the measurement grid.
  const offsets = [-half, -half / 2, 0, half / 2, half];
  const across = Math.ceil(scanWidth / 0.25);
  for (let i = 0; i <= across; i++) offsets.push(-scanWidth / 2 + i * scanWidth / across);
  const lanes = [...new Set(offsets)].sort((a, b) => a - b);
  const segments = [];
  const feet = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = vec(points[i]), b = vec(points[i + 1]);
    const heading = b.clone().sub(a);
    const distance = Math.hypot(heading.x, heading.z);
    if (distance < 0.001) throw Error('Consecutive waypoints need distinct XZ. Include the stair or ramp turn.');
    const across = new Vector3(-heading.z / distance, 0, heading.x / distance);
    const stops = Math.ceil(distance / 0.15);
    if (stops > 1000) throw Error('Route segment too long. Split the proof into shorter segments.');
    const issues = new Map();
    let minHeight = Infinity, minWidth = Infinity, firstFloor, lastFloor;
    let previous;
    function issue(kind, at, hit, detail) {
      if (!issues.has(kind)) issues.set(kind, { kind, at: at.toArray().map(round), hit, detail });
    }

    for (let step = 0; step <= stops; step++) {
      const centre = a.clone().lerp(b, step / stops);
      const row = lanes.map((offset, index) => {
        const here = centre.clone().addScaledVector(across, offset);
        const above = (loc, amount) => loc.clone().add(new Vector3(0, amount, 0));
        const required = Math.abs(offset) <= half + 1e-6;
        const floor = cast(above(here, floorBand), above(here, -floorBand));
        if (offset === 0) {
          feet.push(floor?.at ?? null);
          if (step === 0) firstFloor = floor;
          if (step === stops) lastFloor = floor;
        }
        if (!floor) {
          if (required) {
            const atStart = i === 0 && step === 0;
            const atEnd = i === points.length - 2 && step === stops;
            issue(atStart ? 'start-floor-missing' : atEnd ? 'landing-floor-missing' : 'missing-floor',
              here, null, 'No surface in feet band ±' + floorBand + ' m; inspect gap or correct the feet points');
          }
          return { floor: null, clear: false };
        }
        const foot = vec(floor.at);
        const top = cast(above(foot, 0.025), above(foot, height + 1));
        const clearance = top ? top.at[1] - floor.at[1] : height + 1;
        if (required) minHeight = Math.min(minHeight, clearance);
        if (clearance < height - 0.005) {
          if (required) issue('low-clearance', foot, top, 'Headroom ' + round(clearance) + ' m; need ' + height + ' m');
        }
        let wall = null;
        const prior = previous?.[index]?.floor;
        if (prior) {
          const rise = Math.abs(prior.at[1] - floor.at[1]);
          if (required && rise > maxStep + 0.005) issue('step', foot, floor, 'Sampled height change ' + round(rise) + ' m; limit ' + maxStep + ' m');
          for (const y of [Math.min(maxStep + 0.04, height * 0.35), height * 0.55, height - 0.025]) {
            wall = cast(above(vec(prior.at), y), above(foot, y));
            if (wall) break;
          }
          if (wall && required) issue('blocked', foot, wall, 'Body-height ray hits ' + wall.part + '; inspect passage at these coordinates');
        }
        const stepFits = !prior || Math.abs(prior.at[1] - floor.at[1]) <= maxStep + 0.005;
        return { floor, clear: clearance >= height - 0.005 && !wall && stepFits };
      });
      const mid = lanes.indexOf(0);
      for (let lane = 1; lane < lanes.length; lane++) {
        const left = row[lane - 1].floor, right = row[lane].floor;
        if (!left || !right) continue;
        for (const y of [Math.min(maxStep + 0.04, height * 0.35), height * 0.55, height - 0.025]) {
          const h = Math.max(left.at[1], right.at[1]) + y;
          const hit = cast(new Vector3(left.at[0], h, left.at[2]), new Vector3(right.at[0], h, right.at[2]));
          if (!hit) continue;
          if (lane <= mid) row[lane - 1].clear = false;
          else row[lane].clear = false;
          if (lanes[lane - 1] >= -half - 1e-6 && lanes[lane] <= half + 1e-6)
            issue('blocked-across-width', centre, hit, 'Cross-width ray hits ' + hit.part + ' at standing height');
          break;
        }
      }
      let left = mid, right = mid;
      if (row[mid].clear) {
        while (left > 0 && row[left - 1].clear) left--;
        while (right < row.length - 1 && row[right + 1].clear) right++;
      }
      minWidth = Math.min(minWidth, lanes[right] - lanes[left]);
      previous = row;
    }
    segments.push({ from: points[i], to: points[i + 1], stations: stops + 1, firstFloor, lastFloor,
      sampledClearWidth: round(minWidth), sampledHeadroomAtLeast: Number.isFinite(minHeight) ? round(minHeight) : null,
      issues: [...issues.values()] });
  }
  return { start: route.start, destination: route.destination,
    turnWaypoints: points.slice(1, -1), envelope: { width, height, maxStep, floorBand }, scanWidth,
    status: segments.some(segment => segment.issues.length) ? 'check-model' : 'sampled', segments, feet };
}

function contactSample({ at, above, below, reach, maxGap = 0.05 }, cast, partBounds) {
  if (!point(at) || typeof above !== 'string' || !above || typeof below !== 'string' || !below ||
      above === below || !Array.isArray(reach) || reach.length !== 2 ||
      ![...reach, maxGap].every(value => Number.isFinite(value) && value > 0))
    throw Error('Contact requires at XYZ, two named part paths, reach [up, down] and positive maxGap');
  const start = vec(at);
  const top = start.clone(); top.y += reach[0];
  const bottom = start.clone(); bottom.y -= reach[1];
  const matches = part => path => path.split('/').includes(part) || path === part;
  const upperBounds = partBounds(matches(above));
  const lowerBounds = partBounds(matches(below));
  const verticalSeparation = upperBounds && lowerBounds ? round(upperBounds.min[1] - lowerBounds.max[1]) : null;
  const upper = cast(bottom, top, matches(above));
  const lower = cast(top, bottom, matches(below));
  // Disjoint Y extents prove a gap between named solids even when the two
  // castable sections do not overlap in XZ. Overlapping extents alone prove nothing.
  const gap = upper && lower ? round(upper.at[1] - lower.at[1]) : null;
  const status = verticalSeparation > maxGap || gap > maxGap ? 'check-model' : gap === null ? 'unknown' : 'sampled';
  return { at, above, below, upper, lower, gap, maxGap, verticalSeparation, upperBounds, lowerBounds, status };
}

export function checkUseEvidence(model, evidence, withMeshRays, entrances = []) {
  const feedback = [];
  const observations = { routes: [], contacts: [] };
  const feetByRoute = new Map();
  for (const [kind, sample] of [['routes', routeSamples], ['contacts', contactSample]]) {
    const items = evidence?.[kind];
    if (!Array.isArray(items) || !items.length) {
      feedback.push({ id: kind, status: 'unknown', detail: 'No ' + kind + ' declared. Identify the use or state why it does not apply.' });
      continue;
    }
    const ids = new Set();
    for (const item of items) {
      const { id, status, reason, seconds = model.referenceSeconds, night = 0 } = item;
      if (typeof id !== 'string' || !id || ids.has(id)) throw Error(kind + ' needs distinct nonempty ids');
      ids.add(id);
      if (status === 'unknown' || status === 'not-applicable') {
        if (!reason) throw Error(id + ': give a reason for ' + status);
        observations[kind].push({ id, status, reason });
        if (status === 'unknown') feedback.push({ id, status, detail: reason });
        continue;
      }
      if (!Number.isFinite(seconds) || seconds < 0 || seconds > model.cycleSeconds || ![0, 1].includes(night))
        throw Error(id + ': seconds must be in model range and night 0 or 1');
      model.seek(seconds);
      model.setNight(night);
      const { feet, ...observed } = withMeshRays(model.object, (cast, partBounds) => sample({ ...item, seconds, night }, cast, partBounds));
      if (feet) feetByRoute.set(id, feet);
      if (kind === 'routes' && item.entranceId) {
        const gate = entrances.find(gate => gate.id === item.entranceId);
        const start = item.points[0];
        const offset = gate ? round(Math.hypot(start[0] - gate.at[0], start[2] - gate.at[2])) : null;
        observed.declaredEntrance = { id: item.entranceId, at: gate?.at, start, horizontalOffset: offset };
        if (offset === null || offset > 0.05) {
          observed.status = 'check-model';
          observed.segments[0].issues.unshift({ kind: 'start-uncovered', at: start,
            detail: gate ? 'Start is ' + offset + ' m from the declared gate; include the boundary connection'
              : 'Entrance ID was not found in META.entrances' });
        }
      }
      observations[kind].push({ id, seconds, night, ...observed });
      if (observed.status !== 'sampled') {
        const detail = kind === 'routes' ? observed.segments.flatMap(segment => segment.issues)
          : observed.status === 'unknown' ? 'Named contact faces were not both found; check section position and part paths'
            : 'Gap ' + (observed.gap ?? observed.verticalSeparation) + ' m between the declared parts; allowed ' + observed.maxGap + ' m';
        feedback.push({ id, status: observed.status, detail });
      }
    }
  }
  return { observations, feedback, feetByRoute };
}

// The brief/maintainer supplies the use requirements. Match an observed route
// against that independent list without inferring use from a label or mesh.
function orderedCoverage(checkpoints, segments) {
  let progress = 0;
  const covered = [];
  for (const { id, at, radius = 0.25 } of checkpoints) {
    const target = vec(at);
    let witness;
    for (let i = Math.floor(progress); i < segments.length; i++) {
      const start = vec(segments[i].from);
      const direction = vec(segments[i].to).sub(start);
      const earliest = Math.max(0, progress - i);
      const projection = target.clone().sub(start).dot(direction) / direction.lengthSq();
      const t = Math.min(1, Math.max(earliest, projection));
      const closest = start.addScaledVector(direction, t);
      if (closest.distanceTo(target) > radius) continue;
      progress = i + t + 1e-6;
      witness = { id, at: closest.toArray().map(round) };
      break;
    }
    if (!witness) return { covered, missing: id };
    covered.push(witness);
  }
  return { covered };
}

export function checkRequiredUse(required, routes, cycleSeconds, feetByRoute) {
  if (required == null) return [{ id: 'scope', status: 'unknown',
    reason: 'No brief or maintainer itinerary supplied. Observations describe author-selected sections only.' }];
  if (!Array.isArray(required.routes) || !required.routes.length)
    throw Error('Required use needs a routes list. Declare unknown or not-applicable with a reason when appropriate.');
  const records = [];
  const ids = new Set();
  for (const requirement of required.routes) {
    const { id, status = 'required', reason, checkpoints, width, height, maxStep = 0.22, seconds, night } = requirement;
    if (typeof id !== 'string' || !id || ids.has(id)) throw Error('Required routes need distinct nonempty IDs');
    ids.add(id);
    if (status === 'unknown' || status === 'not-applicable') {
      if (typeof reason !== 'string' || !reason.trim()) throw Error(id + ': supply a reason');
      records.push({ id, status, reason });
      continue;
    }
    if (status !== 'required' || ![width, height, maxStep].every(n => Number.isFinite(n) && n > 0) ||
        !Array.isArray(checkpoints) || checkpoints.length < 2 ||
        !checkpoints.every(({ id, at, radius = 0.25 }) => typeof id === 'string' && id && point(at) && Number.isFinite(radius) && radius > 0) ||
        new Set(checkpoints.map(item => item.id)).size !== checkpoints.length ||
        (seconds !== undefined && (!Number.isFinite(seconds) || seconds < 0 || seconds > cycleSeconds)) ||
        (night !== undefined && ![0, 1].includes(night)))
      throw Error(id + ': required route needs distinct ordered checkpoints with XYZ, width, height and valid optional state');
    const attempts = routes.filter(route => route.segments).map(route => {
      const { covered, missing } = orderedCoverage(checkpoints, route.segments);
      const mismatch = [];
      if (route.envelope.width < width) mismatch.push('width');
      if (route.envelope.height < height) mismatch.push('height');
      if (route.envelope.maxStep > maxStep) mismatch.push('maxStep');
      if (seconds !== undefined && Math.abs(route.seconds - seconds) > 1e-6) mismatch.push('seconds');
      if (night !== undefined && route.night !== night) mismatch.push('night');
      return { routeId: route.id, status: route.status, covered, missing, mismatch };
    });
    const applicable = attempts.filter(attempt => !attempt.missing && !attempt.mismatch.length);
    for (const attempt of applicable.filter(attempt => attempt.status === 'sampled')) {
      const feet = feetByRoute.get(attempt.routeId) ?? [];
      let station = 0;
      attempt.measured = [];
      for (const { id, at, radius = 0.25 } of checkpoints) {
        const target = vec(at);
        const index = feet.findIndex((foot, i) => i >= station && foot && vec(foot).distanceTo(target) <= radius);
        if (index < 0) { attempt.missingMeasured = id; break; }
        attempt.measured.push({ id, at: feet[index].map(round) });
        station = index + 1;
      }
    }
    const supported = applicable.filter(attempt => !attempt.missingMeasured);
    const selected = supported.find(attempt => attempt.status === 'sampled') ?? supported[0];
    records.push({ id, checkpoints, envelope: { width, height, maxStep }, state: { seconds, night },
      status: selected?.status ?? 'unknown', selected: selected?.routeId, attempts,
      unmeasured: routes.filter(route => !route.segments).map(({ id, status, reason }) => ({ id, status, reason })),
      reason: selected ? undefined : 'No single measured route covers the ordered checkpoints, clearance and state. Check missing or missingMeasured, extend the real path or ask the brief owner to clarify.' });
  }
  return records;
}
