import { playwright } from "@vitest/browser-playwright"
import type { ElementHandle, Frame, Page } from "playwright"
import type { BrowserProviderOption } from "vitest/node"

// Vitest's Playwright provider finds the tester iframe with
// page.frame("vitest-iframe"). After the orchestrator swaps files, that
// name lookup can still return the previous file's detached frame, so
// userEvent.keyboard / click fail with "Frame was detached".
// https://github.com/vitest-dev/vitest/issues/11876
//
// Resolve the iframe from the DOM instead. page.$$ skips Playwright's
// actionability wait, which can stall on a visible tester iframe.
async function testerFrame(
  page: Page,
  testPath: string | undefined
): Promise<Frame> {
  const deadline = Date.now() + 5_000
  while (Date.now() < deadline) {
    const handles = await page.$$('iframe[data-vitest="true"]')
    try {
      const frame = await frameFromHandles(page, handles, testPath)
      if (frame) {
        return frame
      }
    } finally {
      await Promise.all(handles.map((handle) => handle.dispose()))
    }
    await new Promise((resolve) => setTimeout(resolve, 25))
  }
  throw new Error(
    `Cannot find the tester iframe for "${testPath ?? "unknown"}" on the page.`
  )
}

async function frameFromHandles(
  page: Page,
  handles: ElementHandle<SVGElement | HTMLElement>[],
  testPath: string | undefined
): Promise<Frame | null> {
  for (const handle of [...handles].reverse()) {
    if (testPath && !(await iframeBelongsToTest(page, handle, testPath))) {
      continue
    }
    const frame = await handle.contentFrame()
    if (frame) {
      return frame
    }
  }
  return null
}

async function iframeBelongsToTest(
  page: Page,
  handle: ElementHandle<SVGElement | HTMLElement>,
  testPath: string
): Promise<boolean> {
  const src = (await handle.getAttribute("src")) ?? ""
  const iframeId = URL.parse(src, page.url())?.searchParams.get("iframeId")
  return iframeId === testPath || iframeId === "__vitest_all__"
}

export function playwrightWithTesterFrame(
  options?: Parameters<typeof playwright>[0]
): BrowserProviderOption {
  const provider = playwright(options)
  return {
    ...provider,
    providerFactory(project) {
      const instance = provider.providerFactory(project)
      const commandsContext = instance.getCommandsContext.bind(instance)
      instance.getCommandsContext = (sessionId) => {
        const context = commandsContext(sessionId)
        return Object.assign(context, {
          frame() {
            return testerFrame(
              context.page as Page,
              (this as { testPath?: string }).testPath
            )
          },
        })
      }
      return instance
    },
  }
}
