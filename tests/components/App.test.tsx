import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/App.js';

describe('App full user triage flow', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders first-screen Action Bridge, switches presets/Signal Dock/tabs/languages, and validates empty inputs', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Local test offline'));
    render(<App />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Fuse scattered crisis/i);
    expect(screen.getByRole('link', { name: /Call 108/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Flood' }));
    await waitFor(() => {
      expect(screen.getByRole('link', { name: /Call 1078/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('tab', { name: /Gaps & Citations/i }));
    expect(screen.getByText(/All critical triage fields are present/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Share Handoff/i }));
    expect(screen.getByRole('button', { name: /Copy Dispatch Card/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'हिन्दी' }));
    expect(document.documentElement.lang).toBe('hi');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/बिखरे हुए आपातकालीन/);

    await user.click(screen.getByRole('button', { name: 'English' }));
    await user.click(screen.getByRole('tab', { name: /F2/i }));
    await user.click(screen.getByRole('button', { name: 'Remove F2' }));

    const firstTextarea = screen.getByLabelText('F1 report text');
    await user.clear(firstTextarea);
    await user.click(screen.getByRole('button', { name: /Lock Signal/i }));

    expect(
      screen.getByText(/Please fix before locking signal/i).closest('[role="alert"]'),
    ).toBeInTheDocument();
    expect(firstTextarea).toHaveAttribute('aria-invalid', 'true');
  });

  it('submits context + fragments to /api/triage, moves focus, and supports handoff/dock controls', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          category: 'public_safety',
          severityScore: 86,
          priority: 'P0',
          urgencyWindowMinutes: 20,
          humanImpactMetric: '20-min response window · 1 critical gaps · 5 resources matched',
          situationBrief: {
            headline: 'Gas leak perimeter evacuation required',
            who: '10 people affected · reported by volunteer',
            where: 'Laxmi Nagar Gate 2',
            when: 'Just now',
            summary: 'Evacuate 50m upwind immediately.',
            extractedFacts: ['LPG leak'],
            verbatimQuotes: [{ fragmentId: 'F1', quote: 'Strong LPG gas leak' }],
          },
          missingFacts: [
            { id: 'g1', question: 'Is main breaker off?', whyItMatters: 'Prevents spark.' },
          ],
          contradictions: ['Conflicting injury count reported'],
          actionSteps: [
            {
              id: 's1',
              horizon: 'now',
              title: 'Evacuate area',
              instruction: 'Do not toggle switches.',
              reason: 'Prevents ignition.',
              sourceTag: 'gemini',
            },
          ],
          resources: [
            {
              id: 'erss-112',
              name: 'National Emergency Response (ERSS 112)',
              category: 'Unified Dispatch',
              contact: '112',
              actionType: 'call',
              rationale: 'Unified dispatch',
              priority: 'P0',
            },
          ],
          handoffSummary: '[LIFEBridge P0] Gas leak at Laxmi Nagar Gate 2',
          provenance: {
            mode: 'gemini_plus_rules',
            modelUsed: 'gemini-2.5-flash-lite',
            cached: false,
            analyzedAt: new Date().toISOString(),
            fragmentCount: 2,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    render(<App />);
    await user.click(screen.getByRole('radio', { name: 'Volunteer' }));
    await user.click(screen.getByRole('button', { name: 'Increase people affected' }));
    await user.click(screen.getByRole('button', { name: /Lock Signal/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
    const payload = JSON.parse(fetchMock.mock.calls[0]?.[1]?.body as string) as {
      context: { role: string; peopleAffected: number };
    };
    expect(payload.context.role).toBe('volunteer');
    expect(payload.context.peopleAffected).toBe(3);

    const resultHeading = screen.getByRole('heading', {
      name: 'Gas leak perimeter evacuation required',
    });
    expect(resultHeading).toHaveFocus();

    await user.click(screen.getByRole('tab', { name: /Gaps & Citations/i }));
    expect(screen.getByText(/Is main breaker off\?/i)).toBeInTheDocument();
    expect(screen.getByText(/Conflicting injury count reported/i)).toBeInTheDocument();
    expect(screen.getByText(/Verified Signal Citations/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Share Handoff/i }));
    vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    Object.defineProperty(URL, 'createObjectURL', {
      value: vi.fn(() => 'blob:card'),
      configurable: true,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      value: vi.fn(() => undefined),
      configurable: true,
    });
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => undefined);

    await user.click(screen.getByRole('button', { name: /Copy Dispatch Card/i }));
    expect(screen.getByRole('button', { name: /Copied to Clipboard/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Download \.txt/i }));
    await user.click(screen.getByRole('button', { name: /Print Card/i }));
    expect(printSpy).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /Add Signal/i }));
    await user.click(screen.getByRole('radio', { name: 'Photo' }));
    await user.selectOptions(screen.getByLabelText('Situation / Mobility'), 'trapped');
    await user.type(screen.getByLabelText('Location / Landmark Hint'), 'Gate 3');
    await user.click(screen.getByRole('button', { name: /Child \/ Elder \/ Injured present/i }));
  });

  it('falls back gracefully to deterministic rules when /api/triage network fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network offline'));

    render(<App />);
    await user.click(screen.getByRole('button', { name: /Lock Signal/i }));
    await waitFor(() => {
      expect(screen.getByText(/Offline safety rules applied/i)).toBeInTheDocument();
    });
  });

  it('maintains unique monotonic fragment IDs, supports roving tab focus, and handles clipboard errors', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Offline test'));
    render(<App />);

    const tabF1 = screen.getByRole('tab', { name: /F1/i });
    tabF1.focus();
    await user.keyboard('{ArrowRight}');
    const tabF2 = screen.getByRole('tab', { name: /F2/i });
    expect(tabF2).toHaveFocus();

    await user.keyboard('{ArrowLeft}');
    expect(tabF1).toHaveFocus();
    await user.keyboard('{End}');
    expect(tabF2).toHaveFocus();
    await user.keyboard('{Home}');
    expect(tabF1).toHaveFocus();
    await user.keyboard('a');
    await user.click(screen.getByRole('button', { name: 'Remove F1' }));
    await user.click(screen.getByRole('button', { name: /Add Signal/i }));
    expect(screen.getByRole('tab', { name: /F3/i })).toBeInTheDocument();

    const bystanderRadio = screen.getByRole('radio', { name: 'Bystander' });
    bystanderRadio.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'Family' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Decrease people affected' }));

    const textKindRadio = screen.getByRole('radio', { name: 'Text' });
    textKindRadio.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'Voice' })).toHaveFocus();

    await user.click(screen.getByRole('tab', { name: /Share Handoff/i }));
    await user.keyboard('{Home}');
    expect(screen.getByRole('tab', { name: /Actions & Helplines/i })).toHaveFocus();
    await user.click(screen.getByRole('tab', { name: /Share Handoff/i }));
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('Permission denied'));
    await user.click(screen.getByRole('button', { name: /Copy Dispatch Card/i }));
    expect(await screen.findByText(/Clipboard unavailable/i)).toBeInTheDocument();

    const photoInput = document.querySelector<HTMLInputElement>('input[accept^="image/"]');
    expect(photoInput).not.toBeNull();
    if (!photoInput) throw new Error('Missing photo input');
    const badPhoto = new File(['bad'], 'broken.jpg', { type: 'image/jpeg' });
    Object.defineProperty(URL, 'createObjectURL', {
      value: vi.fn(() => 'blob:fail-ui'),
      configurable: true,
    });
    Object.defineProperty(URL, 'revokeObjectURL', { value: vi.fn(), configurable: true });
    class FailingImg {
      onerror: (() => void) | null = null;
      set src(_v: string) {
        queueMicrotask(() => {
          this.onerror?.();
        });
      }
    }
    vi.stubGlobal('Image', FailingImg);
    Object.defineProperty(photoInput, 'files', { value: [badPhoto], configurable: true });
    photoInput.dispatchEvent(new Event('change', { bubbles: true }));
    expect(await screen.findByText(/Could not decode attached image/i)).toBeInTheDocument();

    const audioInput = document.querySelector<HTMLInputElement>('input[accept^="audio/"]');
    expect(audioInput).not.toBeNull();
    if (!audioInput) throw new Error('Missing audio input');
    const badAudio = {
      name: 'bad.bin',
      type: 'application/octet-stream',
      arrayBuffer: () => Promise.resolve(new ArrayBuffer(2)),
    } as unknown as File;
    Object.defineProperty(audioInput, 'files', { value: [badAudio], configurable: true });
    audioInput.dispatchEvent(new Event('change', { bubbles: true }));
    expect(await screen.findByText(/Unsupported audio format/i)).toBeInTheDocument();

    const mockAudio = {
      name: 'note.mp3',
      type: 'audio/mp3',
      arrayBuffer: () => Promise.resolve(new Uint8Array([72, 105]).buffer),
    } as unknown as File;
    Object.defineProperty(audioInput, 'files', { value: [mockAudio], configurable: true });
    audioInput.dispatchEvent(new Event('change', { bubbles: true }));
    expect(await screen.findByText(/audio clip attached for Gemini analysis/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Remove media/i }));
    expect(screen.queryByText(/audio clip attached for Gemini analysis/i)).not.toBeInTheDocument();
  });
});
