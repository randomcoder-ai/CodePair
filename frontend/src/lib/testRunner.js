/**
 * Parse and compare test case outputs
 * Handles different output formats across languages
 */
export function parseTestResults(actualOutput, expectedOutput, language) {
  if (!actualOutput || !expectedOutput) {
    return { testCases: [], allPassed: false, passedCount: 0, totalCount: 0 };
  }

  // Normalize outputs
  const normalizeOutput = (str) => {
    return str
      .trim()
      .replace(/\r\n/g, "\n")
      .replace(/\s+/g, " ")
      .toLowerCase();
  };

  const actualLines = actualOutput.trim().split("\n");
  const expectedLines = expectedOutput.trim().split("\n");

  const totalCount = Math.max(actualLines.length, expectedLines.length);
  const testCases = [];
  let passedCount = 0;

  for (let i = 0; i < totalCount; i++) {
    const actual = actualLines[i] ? normalizeOutput(actualLines[i]) : "";
    const expected = expectedLines[i] ? normalizeOutput(expectedLines[i]) : "";

    const passed = actual === expected;
    if (passed) passedCount++;

    testCases.push({
      id: i + 1,
      expected: expectedLines[i] || "",
      actual: actualLines[i] || "",
      passed,
    });
  }

  return {
    testCases,
    allPassed: passedCount === totalCount && totalCount > 0,
    passedCount,
    totalCount,
  };
}

/**
 * Extract test case information from problem data
 */
export function getTestCaseInfo(problemData, selectedLanguage) {
  if (!problemData?.expectedOutput) {
    return null;
  }

  const expectedOutput = problemData.expectedOutput[selectedLanguage];
  if (!expectedOutput) {
    return null;
  }

  // Count the number of test cases
  const testCaseCount = expectedOutput.split("\n").filter((line) => line.trim()).length;

  return {
    expectedOutput,
    testCaseCount,
  };
}
