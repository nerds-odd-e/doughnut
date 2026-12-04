import assert from 'node:assert/strict'
import { test } from 'node:test'
import { outcomeLines } from './ci-proof-outcomes.mjs'
import {
  summarizeFragments,
  writeFragment,
} from './ci-proof-outcomes-fixtures.mjs'

// One scenario's messages: each attempt is a list of step results.
const cucumberScenario = ({ uri, line }, ...attempts) => {
  const id = `${uri}:${line ?? 'scenario'}`
  const location = line === undefined ? {} : { location: { line } }
  return [
    { pickle: { id: `${id}-pickle`, uri, ...location } },
    { testCase: { id: `${id}-case`, pickleId: `${id}-pickle` } },
    ...attempts.flatMap((steps, attempt) => [
      {
        testCaseStarted: {
          id: `${id}-${attempt}`,
          testCaseId: `${id}-case`,
          attempt,
        },
      },
      ...steps.map((step) => ({
        testStepFinished: {
          testCaseStartedId: `${id}-${attempt}`,
          testStepResult: typeof step === 'string' ? { status: step } : step,
        },
      })),
    ]),
  ]
}

const cucumberMessages = (...scenarios) =>
  scenarios
    .flat()
    .map((envelope) => `${JSON.stringify(envelope)}\n`)
    .join('')

test('a retried Cucumber scenario counts once, with its final attempt', () => {
  const messages = cucumberMessages(
    cucumberScenario(
      { uri: 'e2e_test/features/a.feature' },
      ['PASSED', 'FAILED'],
      ['PASSED', 'PASSED']
    ),
    cucumberScenario(
      { uri: 'e2e_test/features/b.feature' },
      ['PASSED', 'FAILED'],
      ['FAILED', 'SKIPPED']
    )
  )

  assert.deepEqual(outcomeLines('cucumber', messages), [
    'passed\te2e_test/features/a.feature',
    'failed\te2e_test/features/b.feature',
  ])
})

test('the Cucumber producer sums recorded final-attempt steps for a failed scenario', (t) => {
  const path = 'e2e_test/features/a.feature'
  const messages = cucumberMessages(
    cucumberScenario(
      { uri: path },
      [{ status: 'FAILED', duration: { seconds: 8, nanos: 0 } }],
      [
        { status: 'PASSED', duration: { seconds: 1, nanos: 250_000_000 } },
        { status: 'FAILED', duration: { seconds: 0, nanos: 125_000_000 } },
        'SKIPPED',
      ]
    ),
    cucumberScenario({ uri: 'e2e_test/features/b.feature' }, ['SKIPPED'])
  )
  const { times, fragment } = writeFragment(
    t,
    'cucumber',
    'e2e_test/features',
    messages
  )

  assert.equal(times, `1.375\t${path}\n`)
  assert.equal(fragment.unit, 'case')
  assert.equal(fragment.durationMs, 1375)
  assert.deepEqual(fragment.files, [
    { path, passed: 0, failed: 1, other: 0, durationMs: 1375 },
    {
      path: 'e2e_test/features/b.feature',
      passed: 0,
      failed: 0,
      other: 1,
      untimed: 1,
    },
  ])
})

test('the Cucumber proof summary keeps each outline row and its execution time', (t) => {
  const entry = 'e2e_test/features'
  const uri = `${entry}/outline.feature`
  const messages = cucumberMessages(
    cucumberScenario({ uri, line: 7 }, [
      { status: 'PASSED', duration: { seconds: 1, nanos: 0 } },
    ]),
    cucumberScenario({ uri, line: 8 }, [
      { status: 'PASSED', duration: { seconds: 2, nanos: 0 } },
    ]),
    cucumberScenario({ uri, line: 9 }, [
      { status: 'FAILED', duration: { seconds: 3, nanos: 0 } },
    ])
  )

  const { outcomes, times, fragmentText } = writeFragment(
    t,
    'cucumber',
    entry,
    messages,
    { PART: '1', PARTS: '1' }
  )

  assert.equal(
    outcomes,
    `passed\t${uri}:7\npassed\t${uri}:8\nfailed\t${uri}:9\n`
  )
  assert.equal(times, `1\t${uri}:7\n2\t${uri}:8\n3\t${uri}:9\n`)
  const { summary } = summarizeFragments(t, [fragmentText], `${entry}=1:case`)
  assert.deepEqual(summary.entries[0].evidence[0].files, [
    {
      path: uri,
      passed: 2,
      failed: 1,
      other: 0,
      durationMs: 6000,
      cases: [
        { line: 7, passed: 1, failed: 0, other: 0, durationMs: 1000 },
        { line: 8, passed: 1, failed: 0, other: 0, durationMs: 2000 },
        { line: 9, passed: 0, failed: 1, other: 0, durationMs: 3000 },
      ],
    },
  ])
})

test('an all-skipped Cucumber scenario counts as other', () => {
  const messages = cucumberMessages(
    cucumberScenario({ uri: 'e2e_test/features/c.feature' }, [
      'SKIPPED',
      'SKIPPED',
    ])
  )

  assert.deepEqual(outcomeLines('cucumber', messages), [
    'other\te2e_test/features/c.feature',
  ])
})

test('undefined, ambiguous and pending Cucumber steps fail the scenario', () => {
  const messages = cucumberMessages(
    cucumberScenario({ uri: 'e2e_test/features/d.feature' }, [
      'PASSED',
      'UNDEFINED',
    ]),
    cucumberScenario({ uri: 'e2e_test/features/e.feature' }, ['AMBIGUOUS']),
    cucumberScenario({ uri: 'e2e_test/features/f.feature' }, [
      'PENDING',
      'SKIPPED',
    ])
  )

  assert.deepEqual(outcomeLines('cucumber', messages), [
    'failed\te2e_test/features/d.feature',
    'failed\te2e_test/features/e.feature',
    'failed\te2e_test/features/f.feature',
  ])
})
