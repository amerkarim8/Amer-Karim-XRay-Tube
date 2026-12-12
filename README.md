# Amer Karim — X-Ray Tube

A working page for the X-ray tube part of the Thanawiya Amma modern physics course: the voltage across the tube fixes the shortest wavelength it can produce, and everything else follows from that.

**Live page:** https://amerkarim8.github.io/Amer-Karim-XRay-Tube/

## What it does

- **Voltage to cutoff wavelength.** The tube voltage gives the shortest wavelength the tube can emit, the energy of the most energetic photon in keV and in joules, the highest frequency, and the speed of the electrons that produce the rays, as a fraction of the speed of light.
- **Wavelength to voltage.** Turn it round: a wavelength you want tells you the tube voltage it needs, the photon energy and the frequency.
- **The spectrum.** A plot of photon energy against wavelength from the cutoff outwards, drawn from the same function the tests run, with the cutoff marked, and a table of the usual teaching tube voltages from 20 kV to 100 kV.

Every number on the page comes from `lib.js`, the same file the test suite runs.

## The physics

An electron accelerated through a voltage V has kinetic energy eV. If it loses all of it in one collision it produces one photon of that energy, and that is the most energetic photon the tube can make:

    E(max) = eV        λ(min) = hc / eV        f(max) = c / λ(min)

The constant `hc/e` is 1.2398 × 10⁻⁶ V m, which is why a tube reads straight off in nanometres: at 30 kV the cutoff is 1240 / 30000 = 0.0413 nm. Every wavelength longer than that is possible, every wavelength shorter is not, and that is the sharp edge at the left of the spectrum.

The page is honest about one thing that most textbook sums quietly ignore: at 30 kV the electron is already 33 percent of the speed of light, so ½mv² overstates its speed by about 4 percent. The tool computes the speed from the relativistic energy, shows the fraction of c, and says so when the simple formula starts to drift. Below about a tenth of c it reports that the simple formula is fine.

## Worked cases

- 30 kV: cutoff 0.04133 nm, top photon 30 keV = 4.81 × 10⁻¹⁵ J, frequency 7.25 × 10¹⁸ Hz, electrons at 0.328 c.
- 2 kV: cutoff 0.61992 nm, and the electrons slow enough that ½mv² is exact for teaching purposes.
- 0.05 nm: needs 24.80 kV, a 24.80 keV photon.

## What it does not do

No characteristic line spectrum of the target metal, no intensity model, no absorption by filters. The curve is the energy a photon of that wavelength carries, not a measured intensity, and it is labelled that way on the page.

## Why the numbers can be trusted

The suite in `test/xray.test.mjs` covers 12 cases: the `hc/e` constant, the 30 kV cutoff, the top photon energy in keV and joules, the frequency matching the wavelength, the round trip from cutoff wavelength back to voltage, the electron speed and its relativistic correction, a slow tube at 2 kV, every refusal (no voltage, a negative voltage, a word, an absurd voltage, a zero wavelength), the spectrum starting at the cutoff with the top energy and falling away from it, the table of common tubes, the library in a bare context with no `module` object, and that the page loads the same library with no second copy of the constants.

```bash
npm test
```

## Files

- `lib.js` — the physics, no DOM, works in the page and in Node.
- `index.html` — the page, three sections, Arabic labels, numbers isolated left to right.
- `test/xray.test.mjs` — the suite.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22.

MIT licensed.
