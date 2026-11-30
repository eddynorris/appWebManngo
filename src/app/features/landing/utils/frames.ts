function clamp01(value: number): number {
  if (Number.isNaN(value) || value <= 0) {
    return 0;
  }
  if (value >= 1) {
    return 1;
  }
  return value;
}

/** Calcula el índice de frame (0-based) correspondiente a un progreso de scroll [0, 1]. */
export function frameIndexForProgress(progress: number, frameCount: number): number {
  if (Number.isNaN(frameCount) || frameCount <= 0) {
    return 0;
  }
  const p = clamp01(progress);
  return Math.round(p * (frameCount - 1));
}

/** Devuelve la ruta del frame WebP (1-based con 3 dígitos) dentro de baseDir. */
export function framePath(baseDir: string, index: number): string {
  const cleanDir = baseDir.replace(/\/+$/, '');
  const safeIndex = Number.isFinite(index) ? Math.max(0, Math.floor(index)) : 0;
  const padded = String(safeIndex + 1).padStart(3, '0');
  return `${cleanDir}/frame-${padded}.webp`;
}

/** Calcula el índice de callout activo (0-based) para un progreso [0, 1], o -1 si count <= 0. */
export function calloutIndexForProgress(progress: number, count: number): number {
  if (Number.isNaN(count) || count <= 0) {
    return -1;
  }
  return Math.min(count - 1, Math.floor(clamp01(progress) * count));
}
