/**
 * @module components/SignalLockRail
 * Signature Signal Lock progress indicator showing scattered-to-structured triage state.
 */

interface SignalLockRailProps {
  status: 'idle' | 'locking' | 'locked';
}

export function SignalLockRail({ status }: SignalLockRailProps) {
  return (
    <div className="signal-rail" data-state={status} aria-hidden="true">
      <div className="signal-rail-fill" />
    </div>
  );
}
