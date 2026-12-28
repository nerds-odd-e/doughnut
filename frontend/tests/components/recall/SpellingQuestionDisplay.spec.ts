import { RecallPromptController } from "@generated/donut-backend-api/sdk.gen"
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest"
import { mockCoarsePointer } from "@tests/helpers/mockCoarsePointer"
import {
  expectSoftKeyboardPrimerIsFocused,
  expectSoftKeyboardPrimerIsNotFocused,
  mountSoftKeyboardPrimer,
  softKeyboardPrimerElement,
} from "@tests/helpers/softKeyboardPrimerTestSupport"
import {
  captureRequestAnimationFrame,
  mockSpellingQuestionServices,
  mountSpellingQuestionDisplay,
  spellingAnswerInputSelector,
  submitSpellingAnswer,
} from "./spellingQuestionDisplayTestSupport"

describe("SpellingQuestionDisplay", () => {
  let performanceNowSpy: ReturnType<typeof vi.spyOn>
  let matchMediaSpy: ReturnType<typeof mockCoarsePointer> | undefined
  let rafCallbacks: FrameRequestCallback[]

  beforeEach(() => {
    vi.useFakeTimers()
    performanceNowSpy = vi.spyOn(performance, "now").mockReturnValue(0)
    rafCallbacks = captureRequestAnimationFrame()
    mockSpellingQuestionServices()
  })

  afterEach(() => {
    matchMediaSpy?.mockRestore()
    matchMediaSpy = undefined
    Object.defineProperty(document, "hidden", { value: false, writable: true })
    vi.useRealTimers()
    vi.restoreAllMocks()
    document.body.innerHTML = ""
  })

  describe("soft keyboard primer", () => {
    beforeEach(() => {
      mountSoftKeyboardPrimer()
    })

    it.each([
      { nextIsSpelling: true, expectPrimerFocused: true },
      { nextIsSpelling: false, expectPrimerFocused: false },
    ])(
      "primer focus on submit when nextIsSpelling=$nextIsSpelling",
      async ({ nextIsSpelling, expectPrimerFocused }) => {
        matchMediaSpy = mockCoarsePointer(true)
        expect(softKeyboardPrimerElement()).toBeTruthy()

        const wrapper = await mountSpellingQuestionDisplay(
          { nextIsSpelling },
          { attachTo: document.body, rafCallbacks }
        )
        await submitSpellingAnswer(wrapper)

        if (expectPrimerFocused) {
          expectSoftKeyboardPrimerIsFocused()
        } else {
          expectSoftKeyboardPrimerIsNotFocused()
        }
        wrapper.unmount()
      }
    )
  })

  it("submits answer with thinking time on submit", async () => {
    const wrapper = await mountSpellingQuestionDisplay({}, { rafCallbacks })

    performanceNowSpy.mockReturnValue(5000)
    vi.advanceTimersByTime(5000)
    await submitSpellingAnswer(wrapper)

    const answerData = vi.mocked(RecallPromptController.answerSpelling).mock
      .calls[0]?.[0]?.body as {
      spellingAnswer?: string
      thinkingTimeMs?: number
    }
    expect(answerData?.spellingAnswer).toBe("cat")
    expect(answerData?.thinkingTimeMs).toBeGreaterThanOrEqual(5000)
    expect(
      vi.mocked(RecallPromptController.answerSpelling).mock.calls[0]?.[0]?.path
        .recallPrompt
    ).toBeDefined()
  })

  it("submits away, detour, and idle fields alongside thinking time on submit", async () => {
    const wrapper = await mountSpellingQuestionDisplay({}, { rafCallbacks })

    performanceNowSpy.mockReturnValue(5000)
    vi.advanceTimersByTime(5000)
    await submitSpellingAnswer(wrapper)

    const answerData = vi.mocked(RecallPromptController.answerSpelling).mock
      .calls[0]?.[0]?.body as {
      awayMs?: number
      awayCount?: number
      detourMs?: number
      detourCount?: number
      idleMs?: number
    }
    expect(answerData?.awayMs).toBe(0)
    expect(answerData?.awayCount).toBe(0)
    expect(answerData?.detourMs).toBe(0)
    expect(answerData?.detourCount).toBe(0)
    expect(answerData?.idleMs).toBeDefined()
  })

  it.each([
    { case: "empty", answer: "" },
    { case: "only spaces", answer: "  " },
  ])("asks to answer again when the answer is $case", async ({ answer }) => {
    const wrapper = await mountSpellingQuestionDisplay(
      {},
      { attachTo: document.body, rafCallbacks }
    )
    const input = wrapper.find<HTMLInputElement>(spellingAnswerInputSelector)
    input.element.blur()

    await submitSpellingAnswer(wrapper, answer)

    expect(RecallPromptController.answerSpelling).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain("Please type your answer")
    expect(document.activeElement).toBe(input.element)
    wrapper.unmount()
  })

  it("clears the request to answer again when the user types", async () => {
    const wrapper = await mountSpellingQuestionDisplay({}, { rafCallbacks })
    await submitSpellingAnswer(wrapper, "")
    expect(wrapper.text()).toContain("Please type your answer")

    await wrapper.find(spellingAnswerInputSelector).setValue("c")

    expect(wrapper.text()).not.toContain("Please type your answer")
  })

  it("keeps counting thinking time after an empty answer", async () => {
    const wrapper = await mountSpellingQuestionDisplay({}, { rafCallbacks })
    performanceNowSpy.mockReturnValue(2000)
    await submitSpellingAnswer(wrapper, "")

    performanceNowSpy.mockReturnValue(5000)
    await submitSpellingAnswer(wrapper, "cat")

    expect(
      RecallPromptController.answerSpelling
    ).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        body: expect.objectContaining({
          spellingAnswer: "cat",
          thinkingTimeMs: 5000,
        }),
      })
    )
  })

  it("accepts answer only once when submit is triggered multiple times", async () => {
    const wrapper = await mountSpellingQuestionDisplay({}, { rafCallbacks })
    await wrapper.find(spellingAnswerInputSelector).setValue("cat")
    const form = wrapper.find("form")
    await form.trigger("submit")
    await form.trigger("submit")
    await form.trigger("submit")

    expect(RecallPromptController.answerSpelling).toHaveBeenCalledTimes(1)
  })

  it.each([
    {
      case: "document hidden",
      trigger: async () => {
        Object.defineProperty(document, "hidden", {
          value: true,
          writable: true,
        })
        document.dispatchEvent(new Event("visibilitychange"))
      },
      expectMessage: true,
    },
    {
      case: "window blur",
      trigger: async () => {
        window.dispatchEvent(new Event("blur"))
      },
      expectMessage: false,
    },
  ])("shows inactive mask when $case", async ({ trigger, expectMessage }) => {
    const wrapper = await mountSpellingQuestionDisplay({}, { rafCallbacks })
    expect(wrapper.find("[data-test='inactive-recall-mask']").exists()).toBe(
      false
    )

    await trigger()
    await wrapper.vm.$nextTick()

    const mask = wrapper.find("[data-test='inactive-recall-mask']")
    expect(mask.exists()).toBe(true)
    if (expectMessage) {
      expect(mask.text()).toContain("Focus to activate")
    }
  })

  it("disables submit button after form is submitted", async () => {
    const wrapper = await mountSpellingQuestionDisplay({}, { rafCallbacks })
    const submitButton = wrapper.find("input[type='submit']")
    expect(submitButton.attributes("disabled")).toBeUndefined()

    await submitSpellingAnswer(wrapper)

    expect(submitButton.attributes("disabled")).toBeDefined()
  })
})
