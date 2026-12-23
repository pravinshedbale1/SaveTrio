import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { HashRouter } from 'react-router-dom'
import App from '../src/App'

describe('starter app', () => {
  it('shows the Savetrio shell and four navigation links', () => {
    render(<HashRouter><App /></HashRouter>)
    expect(screen.getByText('Savetrio', { exact: false })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main menu' }).querySelectorAll('a')).toHaveLength(4)
  })
})
