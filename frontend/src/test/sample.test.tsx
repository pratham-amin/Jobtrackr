
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'

describe('JobTrackr Frontend', () => {
  it('should render the application test message', () => {
    render(<h1>JobTrackr Testing</h1>)

    expect(screen.getByText('JobTrackr Testing')).toBeTruthy()
  })
})
