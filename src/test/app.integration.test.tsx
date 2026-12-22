import {fireEvent, render, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it} from 'vitest';
import App from '../App';
import {MathTex, RichMathText} from '../components/MathTex';

describe('Optica integration flows', () => {
  it('renders focused single-concept page with interactive canvas and math guide', () => {
    render(<App />);
    expect(screen.getByRole('heading', {level: 1, name: /Fermat Stationary-Path Deformation/i})).toBeInTheDocument();
    expect(screen.getByLabelText(/Interactive unified optics simulation canvas/i)).toBeInTheDocument();
    expect(screen.getByText(/Central statement/i)).toBeInTheDocument();
  });

  it('preserves shared optical geometry parameters when switching chapters and tabs', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Adjust shared boundary curvature kappa on Fermat page
    const kappaSlider = screen.getByLabelText(/Boundary curvature/i) as HTMLInputElement;
    fireEvent.change(kappaSlider, {target: {value: '0.92'}});
    expect(kappaSlider.value).toBe('0.92');

    // Switch to Malus-Dupin tab in same chapter -> kappa should persist
    await user.click(screen.getByRole('tab', {name: /Malus-Dupin/i}));
    expect(screen.getByRole('heading', {level: 1, name: /Malus-Dupin Wavefront Orthogonality/i})).toBeInTheDocument();
    const mdKappa = screen.getByLabelText(/Interface curvature/i) as HTMLInputElement;
    expect(mdKappa.value).toBe('0.92');

    // Switch to Caustics chapter -> kappa should still persist
    const desktopNav = screen.getByRole('navigation', {name: 'Optics chapters'});
    await user.click(within(desktopNav).getByRole('button', {name: 'Caustics'}));
    expect(screen.getByRole('heading', {level: 1, name: /Fold Caustics and Jacobian Degeneracy/i})).toBeInTheDocument();
    const foldKappa = screen.getByLabelText(/Mirror curvature/i) as HTMLInputElement;
    expect(foldKappa.value).toBe('0.92');

    // Reset Optics restores default shared geometry (0.45)
    await user.click(screen.getAllByRole('button', {name: /Reset Optics/i})[0]);
    expect(foldKappa.value).toBe('0.45');
  });

  it('supports boundary probes and overlay toggles', async () => {
    const user = userEvent.setup();
    render(<App />);

    const probeBtn = screen.getByRole('button', {name: /Post-conjugate saddle/i});
    await user.click(probeBtn);
    const zSlider = screen.getByLabelText(/Receiver position/i) as HTMLInputElement;
    expect(Number(zSlider.value)).toBeGreaterThan(1.5);

    const causticToggle = screen.getByRole('button', {name: 'Caustic'});
    expect(causticToggle).toHaveAttribute('aria-pressed', 'true');
    await user.click(causticToggle);
    expect(causticToggle).toHaveAttribute('aria-pressed', 'false');
  });

  it('navigates linearly via footer Next and Previous lesson buttons', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', {name: /Next.*Malus-Dupin/i}));
    expect(screen.getByRole('heading', {level: 1, name: /Malus-Dupin Wavefront Orthogonality/i})).toBeInTheDocument();

    await user.click(screen.getByRole('button', {name: /Previous.*Fermat Paths/i}));
    expect(screen.getByRole('heading', {level: 1, name: /Fermat Stationary-Path Deformation/i})).toBeInTheDocument();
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

  it('navigates to new Anisotropic chapter and renders live verification cross-checks', async () => {
    const user = userEvent.setup();
    render(<App />);

    const desktopNav = screen.getByRole('navigation', {name: 'Optics chapters'});
    await user.click(within(desktopNav).getByRole('button', {name: 'Anisotropic'}));
    expect(screen.getByRole('heading', {level: 1, name: /Uniaxial Double Refraction/i})).toBeInTheDocument();
    expect(screen.getByText(/Physics cross-checks/i)).toBeInTheDocument();
    expect(screen.getByText(/Tangential kₜ continuity/i)).toBeInTheDocument();
    expect(screen.getByText(/Poynting flux direction/i)).toBeInTheDocument();

    // Switch to Caustics -> Cusp (A3) and verify Multiplicity overlay is active
    await user.click(within(desktopNav).getByRole('button', {name: 'Caustics'}));
    await user.click(screen.getByRole('tab', {name: /Cusp/i}));
    const multBtn = screen.getByRole('button', {name: 'Multiplicity'});
    expect(multBtn).toHaveAttribute('aria-pressed', 'true');
  });
});
