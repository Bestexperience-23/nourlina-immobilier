export const OPEN_CONCIERGE_EVENT = 'nourlina:open-concierge';

export interface OpenConciergeDetail {
  initialPrompt?: string;
}

export function triggerOpenConcierge(detail?: OpenConciergeDetail): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<OpenConciergeDetail>(OPEN_CONCIERGE_EVENT, {
      detail: detail ?? {},
    })
  );
}
