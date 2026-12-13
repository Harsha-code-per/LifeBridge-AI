/**
 * @module components/SignalLockRail
 * Signature Signal Lock progress indicator showing scattered-to-structured triage state.
 */

interface SignalLockRailProps {
  status: 'idle' | 'locking' | 'locked';
  fragmentCount: number;
}

export function SignalLockRail({ status, fragmentCount }: SignalLockRailProps) {
  const description =
    status === 'locking'
      ? `Fusing ${String(fragmentCount)} crisis fragments into structured Action Bridge`
      : `Signal lock active across ${String(fragmentCount)} fragments`;

  return (
    <div className="signal-rail" data-state={status} role="img" aria-label={description}>
      <div className="signal-rail-fill" aria-hidden="true" />
    </div>
  );
}
