const listeners = new Set();
const state = { activePhaseId: null, openPhaseId: null };

export const getState = () => ({ ...state });

export const setState = (patch) => {
  Object.assign(state, patch);
  listeners.forEach((listener) => listener(getState()));
};

export const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
