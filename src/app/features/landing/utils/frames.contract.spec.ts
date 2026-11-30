import {
  frameIndexForProgress,
  framePath,
  calloutIndexForProgress,
} from './frames';

describe('frames contract', () => {
  describe('frameIndexForProgress', () => {
    it('should map progress in [0, 1] to rounded frame indices for 96 frames', () => {
      expect(frameIndexForProgress(0, 96)).toBe(0);
      expect(frameIndexForProgress(0.5, 96)).toBe(48);
      expect(frameIndexForProgress(1, 96)).toBe(95);
    });

    it('should clamp out-of-range progress and treat NaN as 0', () => {
      expect(frameIndexForProgress(-1, 96)).toBe(0);
      expect(frameIndexForProgress(2, 96)).toBe(95);
      expect(frameIndexForProgress(NaN, 96)).toBe(0);
    });

    it('should return 0 when frameCount is 0 or negative', () => {
      for (const progress of [-1, 0, 0.5, 1, 2, NaN]) {
        expect(frameIndexForProgress(progress, 0))
          .withContext(`progress=${progress}, frameCount=0`)
          .toBe(0);
      }
      expect(frameIndexForProgress(0.5, -5)).toBe(0);
    });

    it('should always return 0 when frameCount is 1', () => {
      for (const progress of [-1, 0, 0.5, 1, 2, NaN]) {
        expect(frameIndexForProgress(progress, 1))
          .withContext(`progress=${progress}, frameCount=1`)
          .toBe(0);
      }
    });
  });

  describe('framePath', () => {
    it('should build 1-based 3-digit padded frame paths from a baseDir with trailing slash', () => {
      expect(framePath('assets/x/', 0)).toBe('assets/x/frame-001.webp');
      expect(framePath('assets/x/', 95)).toBe('assets/x/frame-096.webp');
    });

    it('should build identical frame paths when baseDir has no trailing slash', () => {
      expect(framePath('assets/x', 0)).toBe('assets/x/frame-001.webp');
      expect(framePath('assets/x', 95)).toBe('assets/x/frame-096.webp');
    });

    it('should pad indices properly across 1, 2, and 3 digit frame numbers', () => {
      expect(framePath('assets/landing/rotacion/desktop/', 9)).toBe(
        'assets/landing/rotacion/desktop/frame-010.webp'
      );
      expect(framePath('assets/landing/rotacion/mobile', 99)).toBe(
        'assets/landing/rotacion/mobile/frame-100.webp'
      );
    });
  });

  describe('calloutIndexForProgress', () => {
    it('should return -1 when count is 0 or negative', () => {
      for (const progress of [0, 0.249, 0.25, 1]) {
        expect(calloutIndexForProgress(progress, 0))
          .withContext(`progress=${progress}, count=0`)
          .toBe(-1);
      }
      expect(calloutIndexForProgress(0.5, -2)).toBe(-1);
    });

    it('should divide [0, 1] evenly across 4 callouts and clamp progress=1 to last index', () => {
      expect(calloutIndexForProgress(0, 4)).toBe(0);
      expect(calloutIndexForProgress(0.249, 4)).toBe(0);
      expect(calloutIndexForProgress(0.25, 4)).toBe(1);
      expect(calloutIndexForProgress(0.5, 4)).toBe(2);
      expect(calloutIndexForProgress(0.75, 4)).toBe(3);
      expect(calloutIndexForProgress(1, 4)).toBe(3);
    });

    it('should clamp out-of-range progress and treat NaN as 0', () => {
      expect(calloutIndexForProgress(-1, 4)).toBe(0);
      expect(calloutIndexForProgress(2, 4)).toBe(3);
      expect(calloutIndexForProgress(NaN, 4)).toBe(0);
    });
  });
});
