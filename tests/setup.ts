import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

beforeEach(() => {
  localStorage.clear();
  // jsdom has no media playback, speech or scrolling.
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);
  // No approved content unless a test provides some.
  vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))));
  // Current Chrome returns a promise from scrollTo, so an effect must never return its result.
  vi.stubGlobal('scrollTo', vi.fn(() => Promise.resolve()));
});

afterEach(() => cleanup());
