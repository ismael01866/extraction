import { vi } from 'vitest';

import { useColorMode } from './use-color-mode';

import { act, renderHook, waitFor } from '@testing-library/react';

describe('useColorMode', () => {
  beforeEach(() => {
    document.documentElement.className = 'light';

    window.matchMedia = vi.fn().mockReturnValue({
      matches: false,
      media: '',
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    });

    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn((cb) => {
        cb(0);

        return 0;
      }),
    );
  });

  it('returns the DOM color mode', () => {
    document.documentElement.className = 'dark';

    const { result } = renderHook(() => useColorMode());

    expect(result.current.colorMode).toBe('dark');
  });

  it('updates the DOM class list', () => {
    const { result } = renderHook(() => useColorMode());

    act(() => {
      result.current.setColorMode('dark');
    });

    expect(document.documentElement).toHaveClass('dark');
    expect(document.documentElement).not.toHaveClass('light');
  });

  it('calls onChange when provided', () => {
    const onChange = vi.fn();

    const { result } = renderHook(() =>
      useColorMode({
        onChange,
      }),
    );

    act(() => {
      result.current.setColorMode('dark');
    });

    expect(onChange).toHaveBeenCalledWith('dark');
  });

  it('does not update the DOM when useClassList is disabled', () => {
    const { result } = renderHook(() =>
      useColorMode({
        useClassList: false,
      }),
    );

    act(() => {
      result.current.setColorMode('dark');
    });

    expect(document.documentElement).toHaveClass('light');
    expect(document.documentElement).not.toHaveClass('dark');
  });

  it('toggles from light to dark', () => {
    document.documentElement.className = 'light';

    const { result } = renderHook(() => useColorMode());

    act(() => {
      result.current.toggleColorMode();
    });

    expect(document.documentElement).toHaveClass('dark');
  });

  it('toggles from dark to light', () => {
    document.documentElement.className = 'dark';

    const { result } = renderHook(() => useColorMode());

    act(() => {
      result.current.toggleColorMode();
    });

    expect(document.documentElement).toHaveClass('light');
  });

  describe('reactivity', () => {
    it('updates colorMode after setColorMode', async () => {
      const { result } = renderHook(() => useColorMode());

      expect(result.current.colorMode).toBe('light');

      act(() => {
        result.current.setColorMode('dark');
      });

      // MutationObserver callbacks are delivered as microtasks
      await waitFor(() => expect(result.current.colorMode).toBe('dark'));
    });

    it('updates colorMode after toggleColorMode', async () => {
      const { result } = renderHook(() => useColorMode());

      act(() => {
        result.current.toggleColorMode();
      });

      await waitFor(() => expect(result.current.colorMode).toBe('dark'));
    });

    it('reacts to external class changes', async () => {
      const { result } = renderHook(() => useColorMode());

      act(() => {
        document.documentElement.className = 'dark';
      });

      await waitFor(() => expect(result.current.colorMode).toBe('dark'));
    });

    it('keeps multiple hook instances in sync', async () => {
      const first = renderHook(() => useColorMode());
      const second = renderHook(() => useColorMode());

      act(() => {
        first.result.current.setColorMode('dark');
      });

      await waitFor(() => expect(second.result.current.colorMode).toBe('dark'));
    });

    it('updates colorMode when useClassList is disabled', () => {
      const { result } = renderHook(() => useColorMode({ useClassList: false }));

      act(() => {
        result.current.setColorMode('dark');
      });

      expect(result.current.colorMode).toBe('dark');
      expect(document.documentElement).not.toHaveClass('dark');
    });

    it('toggles local state when useClassList is disabled', () => {
      const { result } = renderHook(() => useColorMode({ useClassList: false }));

      act(() => {
        result.current.toggleColorMode();
      });

      expect(result.current.colorMode).toBe('dark');

      act(() => {
        result.current.toggleColorMode();
      });

      expect(result.current.colorMode).toBe('light');
    });

    it('falls back to the OS preference and reacts when it changes', () => {
      document.documentElement.className = '';

      let handler: (() => void) | undefined;

      const media: Record<string, any> = {
        matches: false,
        addEventListener: vi.fn((_event: string, cb: () => void) => {
          handler = cb;
        }),
        removeEventListener: vi.fn(),
      };

      window.matchMedia = vi.fn().mockReturnValue(media);

      const { result } = renderHook(() => useColorMode());

      expect(result.current.colorMode).toBe('light');

      media.matches = true;

      act(() => {
        handler?.();
      });

      expect(result.current.colorMode).toBe('dark');
    });

    it('cleans up the media query listener on unmount', () => {
      const removeEventListener = vi.fn();

      window.matchMedia = vi.fn().mockReturnValue({
        matches: false,
        addEventListener: vi.fn(),
        removeEventListener,
      });

      const { unmount } = renderHook(() => useColorMode());

      unmount();

      expect(removeEventListener).toHaveBeenCalledWith('change', expect.any(Function));
    });
  });
});
