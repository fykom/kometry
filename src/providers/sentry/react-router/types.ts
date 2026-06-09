/** Minimal hooks surface for Sentry React Router library mode (no @sentry/* import here). */
export interface ReactRouterTracingHooks {
  useEffect: (effect: () => void | (() => void), deps?: unknown[]) => void;
  useLocation: () => unknown;
  useNavigationType: () => unknown;
  matchRoutes: (...args: unknown[]) => unknown;
  createRoutesFromChildren?: (...args: unknown[]) => unknown;
}

export interface ReactRouterClientInitExtras {
  readonly hydrationProps: { instrumentations: unknown[] };
  readonly initLibrarySentry?: (
    hooks?: ReactRouterTracingHooks,
  ) => Promise<void>;
}

export interface ReactRouterServerInitExtras {
  readonly serverInstrumentations: () => Promise<unknown[]>;
}
