# Elite Power Transmission Calculator

A free, open-source calculator for everyday industrial power-transmission work, created and maintained by [Elite Multicorp](https://www.elitemulticorp.com), Miraj, Maharashtra, India.

It is designed for maintenance engineers, plant teams, purchase engineers, fabricators and mechanical-engineering students who need a quick preliminary calculation before selecting or enquiring about a product.

## Calculators included

- **Coupling torque** — nominal torque, service factor and minimum coupling rating from motor kW and rpm.
- **Belt & pulley drive** — ratio, driven speed, belt speed, exact open-belt length and small-pulley wrap angle.
- **Roller chain & sprocket** — ratio, driven speed, pitch diameters, chain speed and recommended even number of links.
- **Bearing basic rating life** — ISO 281 L10 and L10h for ball and roller bearings.
- **Conveyor / elevator speed** — head-pulley surface speed and optional throughput estimate from material loading.

Results can be copied, printed, or sent to Elite Multicorp on WhatsApp for product-selection help.

## Use it

Open `index.html` in any modern browser. There is no build step, account, tracking script or external dependency.

For a local web server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Run the tests

Node.js 18 or newer:

```bash
npm test
```

The calculation functions live in [`src/calculations.js`](src/calculations.js) and have no DOM dependency, so they can also be reused in another web page, Node.js service or engineering tool.

```js
const { couplingTorque } = require("./src/calculations.js");

const result = couplingTorque({
  powerKw: 75,
  speedRpm: 1480,
  serviceFactor: 1.5,
});

console.log(result.minimumCouplingRatingNm);
```

## Formulas and assumptions

- Coupling torque: `T(N·m) = 9550 × P(kW) ÷ n(rpm)`; design torque multiplies nominal torque by the selected service factor.
- Belt drive: pitch/datum pulley diameters should be entered. Open-belt length uses exact two-pulley geometry. Slip is optional.
- Chain drive: sprocket pitch diameter is `pitch ÷ sin(180° ÷ teeth)`. Recommended links are rounded up to an even number.
- Bearing life: ISO 281 basic rating life, `L10 = (C ÷ P)^p`, with `p = 3` for ball bearings and `p = 10/3` for roller bearings. Lubrication, contamination, temperature and reliability modification factors are not included.
- Conveyor throughput uses the user-entered material loading in kg/m; it does not estimate bulk density, belt fill or incline.

## Important engineering note

This tool provides **preliminary calculations for guidance and product enquiry**. Final selection must be confirmed against the manufacturer's catalogue and the real application: duty cycle, starting and peak torque, shaft sizes, bore and keyway, alignment, speed limits, environment, lubrication, temperature and safety requirements.

## Contributing

Corrections, additional calculators, translations and accessibility improvements are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md). If you report a formula issue, include the inputs, expected result and a reliable reference so it can be verified and added as a test.

## About Elite Multicorp

Elite Multicorp supplies transmission and industrial products including couplings, bearings, belts, pulleys, chains, sprockets, elevator buckets, conveyor components, welding rods, nuts and bolts.

- Website: https://www.elitemulticorp.com
- Instagram: https://www.instagram.com/elitemulticorp
- Enquiries: +91 91588 55885 / +91 99606 46414
- Email: elitemulticorp@gmail.com

## Licence

MIT — see [LICENSE](LICENSE). You may use, copy, modify and distribute this software, including commercially, provided the copyright and licence notice are retained.
