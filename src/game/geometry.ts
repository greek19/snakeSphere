export type Point = {
  x: number;
  y: number;
};

export type PathPoint = Point & {
  distance: number;
};

export function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function scalePoint(point: Point, width: number, height: number): Point {
  return {
    x: point.x * width,
    y: point.y * height
  };
}

export function buildPath(points: Point[], width: number, height: number) {
  const scaled = points.map((point) => scalePoint(point, width, height));
  const path: PathPoint[] = [];
  let total = 0;

  scaled.forEach((point, index) => {
    if (index > 0) {
      total += distance(scaled[index - 1], point);
    }
    path.push({ ...point, distance: total });
  });

  return {
    points: path,
    length: total,
    svg: scaled.map((point) => `${point.x},${point.y}`).join(" ")
  };
}

export function pointAt(path: PathPoint[], targetDistance: number): Point {
  if (targetDistance <= 0) {
    return path[0];
  }

  const last = path[path.length - 1];
  if (targetDistance >= last.distance) {
    return last;
  }

  for (let index = 1; index < path.length; index += 1) {
    const previous = path[index - 1];
    const current = path[index];

    if (targetDistance <= current.distance) {
      const segmentLength = current.distance - previous.distance;
      const t = segmentLength === 0 ? 0 : (targetDistance - previous.distance) / segmentLength;
      return {
        x: lerp(previous.x, current.x, t),
        y: lerp(previous.y, current.y, t)
      };
    }
  }

  return last;
}

export function nearestPathDistance(path: PathPoint[], point: Point) {
  let bestDistance = 0;
  let bestScreenDistance = Number.POSITIVE_INFINITY;

  for (let index = 1; index < path.length; index += 1) {
    const start = path[index - 1];
    const end = path[index];
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const lengthSquared = dx * dx + dy * dy;
    const rawT = lengthSquared === 0 ? 0 : ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared;
    const t = Math.max(0, Math.min(1, rawT));
    const projection = {
      x: start.x + dx * t,
      y: start.y + dy * t
    };
    const screenDistance = distance(point, projection);

    if (screenDistance < bestScreenDistance) {
      bestScreenDistance = screenDistance;
      bestDistance = start.distance + Math.sqrt(lengthSquared) * t;
    }
  }

  return {
    pathDistance: bestDistance,
    screenDistance: bestScreenDistance
  };
}
