export const WIDTH = 920;
export const HEIGHT = 520;
const OBLIQUE_PITCH = 0.55;
export const WALL_HEIGHT = 2.2;

export function mapBounds(points) {
  return points.reduce(([left, top, right, bottom], [x, y]) =>
    [Math.min(left, x), Math.min(top, y), Math.max(right, x), Math.max(bottom, y)],
    [Infinity, Infinity, -Infinity, -Infinity]);
}

export function floorProjection(points, angle, zoom, pan, elevated, width = WIDTH, height = HEIGHT, margin = 60) {
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  const pitch = elevated ? OBLIQUE_PITCH : 1;
  const elevation = elevated ? WALL_HEIGHT : 0;
  const rotate = ([x, y]) => [x * cosine - y * sine, x * sine + y * cosine];
  const [left, top, right, bottom] = mapBounds(points.map(rotate));
  const scale = zoom * Math.min((width - margin) / (right - left || 1),
    (height - margin) / ((bottom - top) * pitch + elevation || 1));
  const xCenter = (left + right) / 2;
  const yCenter = (top + bottom) / 2;
  const viewX = width / 2 + pan[0];
  const viewY = height / 2 + pan[1] + elevation * scale / 2;
  return {
    project(point) {
      const [x, y] = rotate(point);
      return [viewX + (x - xCenter) * scale, viewY - (y - yCenter) * pitch * scale];
    },
    unproject(screenX, screenY) {
      const x = (screenX - viewX) / scale + xCenter;
      const y = (viewY - screenY) / (pitch * scale) + yCenter;
      return [x * cosine + y * sine, y * cosine - x * sine];
    },
    depth(point) { return rotate(point)[1] - yCenter; },
    rise: (value) => value * scale,
  };
}
