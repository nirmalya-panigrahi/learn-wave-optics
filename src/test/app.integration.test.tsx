import {fireEvent, render, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it} from 'vitest';
import App from '../App';
import {MathTex, RichMathText} from '../components/MathTex';

describe('Optica integration flows', () => {
  it('lands on Overview hero page with optics basics and full 6-chapter progression', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(
      screen.getByRole('heading', {level: 1, name: /From Snell’s law to wavefronts/i})
    ).toBeInTheDocument();
    expect(screen.getByText(/The essentials in four equations/i)).toBeInTheDocument();
    expect(screen.getByText(/Learning progression/i)).toBeInTheDocument();

    // Launch Lesson 01 via primary hero button
    await user.click(screen.getByRole('button', {name: /Start Lesson 01/i}));
    expect(
      screen.getByRole('heading', {level: 1, name: /Snell’s Law, Fresnel Equations/i})
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Interactive unified optics simulation canvas/i)).toBeInTheDocument();
  });

  it('expands Olympiad practice hint and full solution accordions on concept pages', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', {name: /Start Lesson 01/i}));
    expect(screen.getByText(/Olympiad practice problems/i)).toBeInTheDocument();

    const hintBtn = screen.getAllByRole('button', {name: /Show Hint/i})[0];
    expect(hintBtn).toHaveAttribute('aria-expanded', 'false');
    await user.click(hintBtn);
    expect(hintBtn).toHaveAttribute('aria-expanded', 'true');

    const solBtn = screen.getAllByRole('button', {name: /Show Solution/i})[0];
    expect(solBtn).toHaveAttribute('aria-expanded', 'false');
    await user.click(solBtn);
    expect(solBtn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/Answer:/i)).toBeInTheDocument();
  });

  it('preserves shared optical geometry parameters when switching chapters and tabs', async () => {
    const user = userEvent.setup();
    render(<App />);

    const desktopNav = screen.getByRole('navigation', {name: 'Optics chapters'});
    await user.click(within(desktopNav).getByRole('button', {name: 'Variational'}));
    expect(
      screen.getByRole('heading', {level: 1, name: /Fermat Stationary-Path Deformation/i})
    ).toBeInTheDocument();

    // Adjust shared boundary curvature kappa on Fermat page
    const kappaSlider = screen.getByLabelText(/Boundary curvature/i) as HTMLInputElement;
    fireEvent.change(kappaSlider, {target: {value: '0.92'}});
    expect(kappaSlider.value).toBe('0.92');

    // Switch to Malus-Dupin tab in same chapter -> kappa should persist
    await user.click(screen.getByRole('tab', {name: /Malus-Dupin/i}));
    expect(
      screen.getByRole('heading', {level: 1, name: /Malus-Dupin Wavefront Orthogonality/i})
    ).toBeInTheDocument();
    const mdKappa = screen.getByLabelText(/Interface curvature/i) as HTMLInputElement;
    expect(mdKappa.value).toBe('0.92');

    // Switch to Caustics chapter -> kappa should still persist
    await user.click(within(desktopNav).getByRole('button', {name: 'Caustics'}));
    expect(
      screen.getByRole('heading', {level: 1, name: /Fold Caustics and Jacobian Degeneracy/i})
    ).toBeInTheDocument();
    const foldKappa = screen.getByLabelText(/Mirror curvature/i) as HTMLInputElement;
    expect(foldKappa.value).toBe('0.92');

    // Reset Optics restores default shared geometry (0.45)
    await user.click(screen.getAllByRole('button', {name: /Reset Optics/i})[0]);
    expect(foldKappa.value).toBe('0.45');
  });

  it('supports boundary probes and overlay toggles', async () => {
    const user = userEvent.setup();
    render(<App />);

    const desktopNav = screen.getByRole('navigation', {name: 'Optics chapters'});
    await user.click(within(desktopNav).getByRole('button', {name: 'Variational'}));

    const probeBtn = screen.getByRole('button', {name: /Post-conjugate saddle/i});
    await user.click(probeBtn);
    const zSlider = screen.getByLabelText(/Receiver position/i) as HTMLInputElement;
    expect(Number(zSlider.value)).toBeGreaterThan(1.5);

    const causticToggle = screen.getByRole('button', {name: 'Caustic'});
    expect(causticToggle).toHaveAttribute('aria-pressed', 'true');
    await user.click(causticToggle);
    expect(causticToggle).toHaveAttribute('aria-pressed', 'false');
  });

  it('navigates linearly via footer Next and Previous lesson buttons back to Overview', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', {name: /Start Lesson 01/i}));
    await user.click(screen.getByRole('button', {name: /Next.*Paraxial/i}));
    expect(
      screen.getByRole('heading', {level: 1, name: /Paraxial Imaging, ABCD Matrices/i})
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', {name: /Previous.*Snell & Fresnel/i}));
    expect(
      screen.getByRole('heading', {level: 1, name: /Snell’s Law, Fresnel Equations/i})
    ).toBeInTheDocument();

    await user.click(
      within(screen.getByRole('contentinfo')).getByRole('button', {name: /Overview/i})
    );
    expect(
      screen.getByRole('heading', {level: 1, name: /From Snell’s law to wavefronts/i})
    ).toBeInTheDocument();
  });

  it('renders valid and malformed LaTeX safely without throwing (Red Pill)', () => {
    const {container} = render(
      <div>
        <MathTex latex="\int_\gamma n\,\mathrm{d}s" />
        <MathTex latex="\undefinedmacro{bad" />
        <RichMathText text="Phase shift $\Delta\Phi = k S$ across fold." />
      </div>
    );
    expect(container.textContent).toContain('across fold.');
  });

  it('navigates to Anisotropic chapter and verifies live cross-checks and Cusp multiplicity', async () => {
    const user = userEvent.setup();
    render(<App />);

    const desktopNav = screen.getByRole('navigation', {name: 'Optics chapters'});
    await user.click(within(desktopNav).getByRole('button', {name: 'Anisotropic'}));
    expect(screen.getByRole('heading', {level: 1, name: /Uniaxial Double Refraction/i})).toBeInTheDocument();
    expect(screen.getByText(/Physics cross-checks/i)).toBeInTheDocument();
    expect(screen.getByText(/Tangential kₜ continuity/i)).toBeInTheDocument();
    expect(screen.getByText(/Poynting flux direction/i)).toBeInTheDocument();

    // Switch to Dispersion tab inside Anisotropic chapter
    await user.click(screen.getByRole('tab', {name: /Dispersion/i}));
    expect(screen.getByRole('heading', {level: 1, name: /Chromatic Dispersion/i})).toBeInTheDocument();

    // Switch to Caustics -> Cusp (A3) and verify Multiplicity overlay is active
    await user.click(within(desktopNav).getByRole('button', {name: 'Caustics'}));
    await user.click(screen.getByRole('tab', {name: /Cusp/i}));
    const multBtn = screen.getByRole('button', {name: 'Multiplicity'});
    expect(multBtn).toHaveAttribute('aria-pressed', 'true');
  });
});
