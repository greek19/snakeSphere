import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { orbColors } from "../theme";
import { buildPath, distance, nearestPathDistance, pointAt, scalePoint, type Point } from "./geometry";
import { levels } from "./levels";

export type Marble = {
  id: string;
  color: string;
  distance: number;
};

export type Projectile = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
};

export type ShotLog = {
  id: number;
  message: string;
};

type ProjectileHit = {
  impact: Point;
  marble: Marble;
  screenDistance: number;
  travel: number;
};

const marbleRadius = 12;
const spacing = marbleRadius * 2.05;
const projectileSpeed = 520;
const gapCloseSpeed = 220;
const contactTolerance = spacing * 0.2;
let marbleSequence = 0;

const colorNames: Record<string, string> = {
  "#e54f4d": "rosso",
  "#f2cf4a": "giallo",
  "#45be63": "verde",
  "#45a4e8": "blu",
  "#a55be6": "viola"
};

const colorCodes: Record<string, string> = {
  "#e54f4d": "R",
  "#f2cf4a": "Gi",
  "#45be63": "Ve",
  "#45a4e8": "B",
  "#a55be6": "Vi"
};

function randomColor() {
  return orbColors[Math.floor(Math.random() * orbColors.length)];
}

function colorName(color: string) {
  return colorNames[color] ?? color;
}

function colorCode(color: string) {
  return colorCodes[color] ?? "?";
}

function createChain(count: number): Marble[] {
  const chain: Marble[] = [];

  for (let index = 0; index < count; index += 1) {
    let color = randomColor();

    while (
      index >= 2 &&
      chain[index - 1].color === color &&
      chain[index - 2].color === color
    ) {
      color = randomColor();
    }

    chain.push({
      id: `m-${marbleSequence += 1}`,
      color,
      distance: -index * spacing
    });
  }

  return chain;
}

function sortChain(marbles: Marble[]) {
  return [...marbles].sort((a, b) => a.distance - b.distance);
}

function chainSummary(marbles: Marble[]) {
  return sortChain(marbles)
    .map((marble, index) => `${index + 1}${marble.distance < 0 ? "*" : ""}:${colorCode(marble.color)}`)
    .join(" ");
}

function pushForwardFrom(marbles: Marble[], startIndex: number) {
  const pushed = [...marbles];

  for (let index = Math.max(1, startIndex); index < pushed.length; index += 1) {
    const minimum = pushed[index - 1].distance + spacing;
    if (pushed[index].distance < minimum) {
      pushed[index] = { ...pushed[index], distance: minimum };
    }
  }

  return pushed;
}

function areTouching(previous: Marble, next: Marble) {
  return next.distance - previous.distance <= spacing + contactTolerance;
}

function smoothCloseGaps(marbles: Marble[], delta: number) {
  const closed = [...marbles];

  for (let index = 1; index < closed.length; index += 1) {
    const target = closed[index - 1].distance + spacing;
    if (closed[index].distance > target) {
      closed[index] = {
        ...closed[index],
        distance: Math.max(target, closed[index].distance - gapCloseSpeed * delta)
      };
    }
  }

  return closed;
}

function matchingRunAt(marbles: Marble[], index: number) {
  const color = marbles[index]?.color;
  let start = index;
  let end = index;

  while (start > 0 && marbles[start - 1].color === color && areTouching(marbles[start - 1], marbles[start])) {
    start -= 1;
  }

  while (end < marbles.length - 1 && marbles[end + 1].color === color && areTouching(marbles[end], marbles[end + 1])) {
    end += 1;
  }

  return {
    end,
    length: end - start + 1,
    start
  };
}

function firstMatchingGroup(marbles: Marble[]) {
  for (let index = 0; index < marbles.length; index += 1) {
    const match = matchingRunAt(marbles, index);
    if (match.length >= 3) {
      return match;
    }
    index = match.end;
  }

  return null;
}

function insertMarble(chain: Marble[], hit: Marble, pathDistance: number, color: string) {
  const ordered = sortChain(chain);
  const hitIndex = ordered.findIndex((marble) => marble.id === hit.id);
  const insertIndex = pathDistance >= hit.distance ? hitIndex + 1 : hitIndex;
  const inserted: Marble = {
    id: `m-${marbleSequence += 1}`,
    color,
    distance: insertIndex <= hitIndex ? hit.distance : hit.distance + spacing
  };
  const withInserted = [...ordered.slice(0, insertIndex), inserted, ...ordered.slice(insertIndex)];

  return {
    insertedIndex: insertIndex,
    marbles: pushForwardFrom(withInserted, insertIndex + 1)
  };
}

function resolveMatchAroundInserted(marbles: Marble[], insertedIndex: number) {
  const match = matchingRunAt(marbles, insertedIndex);

  if (match.length < 3) {
    return {
      marbles,
      removed: 0
    };
  }

  return {
    marbles: marbles.filter((_, index) => index < match.start || index > match.end),
    removed: match.length
  };
}

function findProjectileHit(chain: Marble[], path: ReturnType<typeof buildPath>, from: Point, to: Point): ProjectileHit | null {
  let hit: ProjectileHit | null = null;
  let bestScreenDistance = Number.POSITIVE_INFINITY;
  let bestTravel = Number.POSITIVE_INFINITY;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const lengthSquared = dx * dx + dy * dy;

  for (const marble of chain) {
    if (marble.distance < 0 || marble.distance > path.length) {
      continue;
    }

    const marblePoint = pointAt(path.points, marble.distance);
    const rawTravel = lengthSquared === 0 ? 1 : ((marblePoint.x - from.x) * dx + (marblePoint.y - from.y) * dy) / lengthSquared;
    const travel = Math.max(0, Math.min(1, rawTravel));
    const impact = {
      x: from.x + dx * travel,
      y: from.y + dy * travel
    };
    const screenDistance = distance(marblePoint, impact);

    if (
      screenDistance <= marbleRadius * 1.4 &&
      (travel < bestTravel || (travel === bestTravel && screenDistance < bestScreenDistance))
    ) {
      hit = {
        impact,
        marble,
        screenDistance,
        travel
      };
      bestScreenDistance = screenDistance;
      bestTravel = travel;
    }
  }

  return hit;
}

export function useGameEngine(width: number, height: number) {
  const [levelIndex, setLevelIndex] = useState(0);
  const [marbles, setMarbles] = useState<Marble[]>([]);
  const [projectile, setProjectile] = useState<Projectile | null>(null);
  const [aimAngle, setAimAngle] = useState(-Math.PI / 2);
  const [currentColor, setCurrentColor] = useState(randomColor);
  const [nextColor, setNextColor] = useState(randomColor);
  const [debugLogs, setDebugLogs] = useState<ShotLog[]>([]);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<"ready" | "playing" | "won" | "lost">("ready");
  const frameRef = useRef<number | null>(null);
  const lastTickRef = useRef<number | null>(null);
  const initializedLevelRef = useRef<number | null>(null);

  const level = levels[levelIndex];
  const path = useMemo(() => buildPath(level.path, width, height), [height, level.path, width]);
  const cannon = useMemo(() => scalePoint(level.cannon, width, height), [height, level.cannon, width]);

  const addDebugLog = useCallback((message: string) => {
    console.info(`[zuma-log] ${message}`);
    setDebugLogs((current) => [
      {
        id: Date.now(),
        message
      },
      ...current
    ].slice(0, 8));
  }, []);

  const resetLevel = useCallback(() => {
    const chain = createChain(level.spawnCount);
    setMarbles(chain);
    setProjectile(null);
    setCurrentColor(randomColor());
    setNextColor(randomColor());
    setDebugLogs([
      {
        id: Date.now(),
        message: `Reset livello: ${chainSummary(chain)}`
      }
    ]);
    setStatus("playing");
  }, [level.spawnCount]);

  useEffect(() => {
    if (width > 0 && height > 0 && initializedLevelRef.current !== levelIndex) {
      initializedLevelRef.current = levelIndex;
      resetLevel();
    }
  }, [height, levelIndex, resetLevel, width]);

  const setAimFromPoint = useCallback(
    (point: Point) => {
      setAimAngle(Math.atan2(point.y - cannon.y, point.x - cannon.x));
    },
    [cannon.x, cannon.y]
  );

  const fire = useCallback(() => {
    if (status !== "playing" || projectile) {
      return;
    }

    setProjectile({
      x: cannon.x,
      y: cannon.y,
      vx: Math.cos(aimAngle) * projectileSpeed,
      vy: Math.sin(aimAngle) * projectileSpeed,
      color: currentColor
    });
    addDebugLog(`Sparo ${colorName(currentColor)}. Prossima caricata: ${colorName(nextColor)}`);
    setCurrentColor(nextColor);
    setNextColor(randomColor());
  }, [addDebugLog, aimAngle, cannon.x, cannon.y, currentColor, nextColor, projectile, status]);

  const nextLevel = useCallback(() => {
    setLevelIndex((current) => {
      const next = (current + 1) % levels.length;
      initializedLevelRef.current = null;
      return next;
    });
    setScore((current) => current + 500);
  }, []);

  const tick = useCallback(
    (delta: number) => {
      setMarbles((previous) => {
        if (status !== "playing") {
          return previous;
        }

        const moved = previous.map((marble) => ({
          ...marble,
          distance: marble.distance + level.speed * delta
        }));
        const closed = smoothCloseGaps(moved, delta);
        const combo = firstMatchingGroup(closed);

        if (combo) {
          const removed = combo.end - combo.start + 1;
          setScore((current) => current + removed * 120);
          addDebugLog(
            `Combo automatica: eliminate ${removed}. Prima: [${chainSummary(closed)}]. Dopo: [${chainSummary(closed.filter((_, index) => index < combo.start || index > combo.end))}]`
          );
          return closed.filter((_, index) => index < combo.start || index > combo.end);
        }

        if (closed.some((marble) => marble.distance > path.length - marbleRadius)) {
          setStatus("lost");
        }

        return closed;
      });

      setProjectile((previous) => {
        if (!previous || status !== "playing") {
          return previous;
        }

        const next = {
          ...previous,
          x: previous.x + previous.vx * delta,
          y: previous.y + previous.vy * delta
        };

        if (next.x < -40 || next.x > width + 40 || next.y < -40 || next.y > height + 40) {
          return null;
        }

        let hitDistance: number | null = null;
        setMarbles((chain) => {
          const hit = findProjectileHit(chain, path, previous, next);

          if (!hit) {
            return chain;
          }

          const nearest = nearestPathDistance(path.points, hit.impact);
          hitDistance = hit.marble.distance;
          const orderedBefore = sortChain(chain);
          const hitIndex = orderedBefore.findIndex((marble) => marble.id === hit.marble.id);
          const beforeSummary = chainSummary(orderedBefore);
          const inserted = insertMarble(chain, hit.marble, nearest.pathDistance, next.color);
          const afterInsertSummary = chainSummary(inserted.marbles);
          const resolved = resolveMatchAroundInserted(inserted.marbles, inserted.insertedIndex);
          const afterResolveSummary = chainSummary(resolved.marbles);

          if (resolved.removed > 0) {
            setScore((current) => current + resolved.removed * 100);
          }

          addDebugLog(
            `Colpo ${colorName(next.color)} su #${hitIndex + 1} ${colorName(hit.marble.color)}. Impatto ${(hit.travel * 100).toFixed(0)}%. Prima: [${beforeSummary}]. Inserita: [${afterInsertSummary}]. Eliminate: ${resolved.removed}. Dopo: [${afterResolveSummary}]`
          );

          return resolved.marbles;
        });

        return hitDistance === null ? next : null;
      });
    },
    [addDebugLog, height, level.speed, path, status, width]
  );

  useEffect(() => {
    function loop(now: number) {
      if (lastTickRef.current === null) {
        lastTickRef.current = now;
      }
      const delta = Math.min(0.05, (now - lastTickRef.current) / 1000);
      lastTickRef.current = now;
      tick(delta);
      frameRef.current = requestAnimationFrame(loop);
    }

    frameRef.current = requestAnimationFrame(loop);
    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
      lastTickRef.current = null;
    };
  }, [tick]);

  useEffect(() => {
    if (status === "playing" && marbles.length === 0) {
      setStatus("won");
    }
  }, [marbles.length, status]);

  return {
    aimAngle,
    cannon,
    currentColor,
    debugLogs,
    fire,
    level,
    levelIndex,
    marbles,
    marbleRadius,
    nextColor,
    nextLevel,
    path,
    projectile,
    resetLevel,
    score,
    setAimFromPoint,
    status
  };
}
