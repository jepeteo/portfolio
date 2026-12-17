import { render, screen } from "@testing-library/react"
import { useFocusTrap } from "./useFocusTrap"

function Harness({ active }: { active: boolean }) {
  const ref = useFocusTrap(active)
  return (
    <div ref={ref}>
      <button type="button">First</button>
      <button type="button">Last</button>
    </div>
  )
}

describe("useFocusTrap", () => {
  it("keeps Tab inside the active container", () => {
    render(<Harness active />)
    const first = screen.getByRole("button", { name: "First" })
    const last = screen.getByRole("button", { name: "Last" })

    expect(first).toHaveFocus()
    last.focus()
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Tab", bubbles: true })
    )
    expect(first).toHaveFocus()

    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Tab", bubbles: true, shiftKey: true })
    )
    expect(last).toHaveFocus()
  })
})
