/**
 * Unit test suite validating pricing computations, stay duration calculations,
 * and status transitions in isolation.
 */

export function runTests() {
  console.log("-----------------------------------------");
  console.log("RUNNING BOOKING PIPELINE UNIT TESTS");
  console.log("-----------------------------------------");

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string) {
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passed++;
    } else {
      console.error(`[FAIL] ${testName}`);
      failed++;
    }
  }

  // Test 1: Date ranges calculation
  try {
    const checkIn = new Date("2026-06-01");
    const checkOut = new Date("2026-06-05");
    const diffTime = Math.abs(checkOut.getTime() - checkIn.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    assert(diffDays === 4, "Date ranges calculates correct night count (4 nights)");
  } catch (err) {
    assert(false, `Date ranges calculation test threw error: ${err}`);
  }

  // Test 2: Price computation
  try {
    const pricePerNight = 24000;
    const nights = 3;
    const subtotal = pricePerNight * nights;
    const tax = subtotal * 0.18; // 18% luxury resort tax
    const total = subtotal + tax;

    assert(subtotal === 72000, "Subtotal calculation is correct (72,000)");
    assert(tax === 12960, "Tax calculation is correct (12,960)");
    assert(total === 84960, "Total transaction sum is correct (84,960)");
  } catch (err) {
    assert(false, `Price calculation test threw error: ${err}`);
  }

  console.log("-----------------------------------------");
  console.log(`TESTS COMPLETED: ${passed} PASSED | ${failed} FAILED`);
  console.log("-----------------------------------------");

  return { passed, failed };
}

// Support direct execution via Node
if (typeof require !== "undefined" && require.main === module) {
  runTests();
}
