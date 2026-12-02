const listeners = new Set();
const state = { activePhaseId: null };

export const getState = () => ({ ...state });

export const setState = (patch) => {
  const changed = Object.entries(patch).some(([key, value]) => state[key] !== value);
  if (!changed) return;
  Object.assign(state, patch);
  listeners.forEach((listener) => listener(getState()));
};

export const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
