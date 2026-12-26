function createReadySignal() {
  let resolved = false;
  let resolveFn: (() => void) | null = null;
  const promise = new Promise<void>((resolve) => {
    resolveFn = resolve;
  });

  const mark = () => {
    if (resolved) return;
    resolved = true;
    resolveFn?.();
  };

  const wait = (timeoutMs?: number): Promise<void> => {
    if (resolved) return Promise.resolve();
    if (timeoutMs === undefined) return promise;

    return new Promise<void>((resolve) => {
      let settled = false;
      const timer = window.setTimeout(() => {
        if (settled) return;
        settled = true;
        resolve();
      }, timeoutMs);

      promise.then(() => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        resolve();
      });
    });
  };

  return { mark, wait };
}

const heroSignal = createReadySignal();
const jarSignal = createReadySignal();
const loaderRevealSignal = createReadySignal();

export const markHeroReady = heroSignal.mark;
export const waitForHeroReady = heroSignal.wait;

export const markJarReady = jarSignal.mark;
export const waitForJarReady = jarSignal.wait;

export const markLoaderReveal = loaderRevealSignal.mark;
export const waitForLoaderReveal = loaderRevealSignal.wait;

let loaderActive = false;
const loaderListeners = new Set<() => void>();

export function setLoaderActive(active: boolean): void {
  if (loaderActive === active) return;
  loaderActive = active;
  loaderListeners.forEach((listener) => listener());
}

export function isLoaderActive(): boolean {
  return loaderActive;
}

export function subscribeLoaderActive(listener: () => void): () => void {
  loaderListeners.add(listener);
  return () => {
    loaderListeners.delete(listener);
  };
}
