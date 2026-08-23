import { render, screen } from "@testing-library/react"
import { describe, it, expect } from "vitest"

// component imports
import Avatar from "@/components/Avatar"

describe("Avatar", () => {
  it("renders", () => {
    render(<Avatar name="john" />)

    expect(screen.getByText("J")).toBeInTheDocument()
  })

  it("renders the first two uppercase letters for a PascalCase name", () => {
    render(<Avatar name="JaneSmith" />)

    expect(screen.getByText("JS")).toBeInTheDocument()
  })
})
