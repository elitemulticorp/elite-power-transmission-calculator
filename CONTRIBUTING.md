# Contributing

Thank you for helping improve the Elite Power Transmission Calculator.

## Good contributions

- Verified formula corrections with a reliable engineering reference.
- New preliminary calculators relevant to couplings, belts, pulleys, chains, sprockets, bearings, conveyors or elevators.
- Additional unit conversions and worked examples.
- Accessibility, mobile usability and translation improvements.
- Tests for edge cases and invalid inputs.

## Before opening a pull request

1. Keep the calculation core in `src/calculations.js` free of DOM and network code.
2. State units clearly in every input and result.
3. Add or update automated tests in `test/calculations.test.js`.
4. Run `npm test` and make sure all tests pass.
5. Document the formula and its assumptions in `README.md`.
6. Do not add manufacturer catalogue data unless you have permission to redistribute it and can cite its source and revision.

## Reporting a calculation issue

Please include:

- Calculator used
- All input values and units
- Result shown by the tool
- Result you expected
- Formula or catalogue/reference supporting the expected result

This makes it possible to verify the issue and add a regression test.
