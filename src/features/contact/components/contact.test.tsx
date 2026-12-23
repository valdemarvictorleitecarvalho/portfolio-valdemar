import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enabledLocales } from '@/config/locales';
import { renderPage } from '../../../../tests/render-page';
import { resumeAddress } from '../index.server';
import { Contact } from './contact';

const writeText = vi.fn();

describe('Contact', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    writeText.mockReset();
  });
  const press = () =>
    act(async () => {
      fireEvent.click(screen.getByRole('button'));
    });

  it('copies the address and says so for a moment', async () => {
    renderPage(<Contact />);
    await press();

    expect(writeText).toHaveBeenCalledWith(screen.getByRole('link', { name: /@/ }).textContent);
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByRole('button', { name: 'Copy email' })).toBeInTheDocument();
  });

  it('keeps the address on the page when the browser blocks the copy', async () => {
    writeText.mockRejectedValue(new Error('blocked'));
    renderPage(<Contact />);
    await press();

    expect(screen.getByRole('button', { name: 'Select it instead' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /@/ })).toHaveAttribute(
      'href',
      expect.stringContaining('mailto:'),
    );
  });

  it('only links to the resume when there is one', () => {
    renderPage(<Contact resume={resumeAddress('en', 'a-folder-that-does-not-exist')} />);
    expect(screen.queryByRole('link', { name: 'Resume (PDF)' })).toBeNull();

    renderPage(<Contact resume="/resume.pdf" />);
    expect(screen.getByRole('link', { name: 'Resume (PDF)' })).toHaveAttribute('href', '/resume.pdf');
  });

  it('has a resume in each language', () => {
    const addresses = enabledLocales.map((locale) => resumeAddress(locale));
    expect(addresses.every(Boolean)).toBe(true);
    expect(new Set(addresses).size).toBe(enabledLocales.length);
  });
});
