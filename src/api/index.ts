import { createSampleApi } from './sample/sample-api';
import type { SoundHomeApi } from './types';

/** The one place that chooses the backend. Swap this for the real API client when it is ready. */
export const api: SoundHomeApi = createSampleApi();

export * from './types';
