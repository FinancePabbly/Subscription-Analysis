export interface TestResult {
  id: string;
  description: string;
  passed: boolean;
  error?: string;
  duration: number;
}

export interface TestSuite {
  name: string;
  run: () => Promise<TestResult[]>;
}

const createTestRunner = () => {
  const suites: TestSuite[] = [];

  const describe = (name: string, fn: (it: (desc: string, testFn: () => Promise<void> | void) => void) => void) => {
    const testsToRun: { desc: string; fn: () => Promise<void> | void }[] = [];
    
    // Collect tests
    fn((desc, testFn) => {
      testsToRun.push({ desc, fn: testFn });
    });

    // Register suite
    suites.push({
      name,
      run: async () => {
        const results: TestResult[] = [];
        for (const test of testsToRun) {
          const start = performance.now();
          try {
            await test.fn();
            results.push({
              id: Math.random().toString(36).substr(2, 9),
              description: test.desc,
              passed: true,
              duration: performance.now() - start
            });
          } catch (e: any) {
            results.push({
              id: Math.random().toString(36).substr(2, 9),
              description: test.desc,
              passed: false,
              error: e.message || JSON.stringify(e),
              duration: performance.now() - start
            });
          }
        }
        return results;
      }
    });
  };

  return { suites, describe };
};

// Simple Assertion Library
export const expect = (actual: any) => ({
  toBe: (expected: any) => {
    if (actual !== expected) throw new Error(`Expected '${expected}' but got '${actual}'`);
  },
  toEqual: (expected: any) => {
      if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected object equality failed.`);
  },
  toBeTruthy: () => {
    if (!actual) throw new Error(`Expected truthy value but got ${actual}`);
  },
  toContain: (item: any) => {
    if (Array.isArray(actual)) {
        if (!actual.includes(item)) throw new Error(`Array did not contain ${item}`);
    } else if (typeof actual === 'string') {
        if (!actual.includes(item)) throw new Error(`String '${actual}' did not contain '${item}'`);
    }
  },
  toBeGreaterThan: (value: number) => {
      if (actual <= value) throw new Error(`Expected ${actual} to be greater than ${value}`);
  }
});

export const runner = createTestRunner();