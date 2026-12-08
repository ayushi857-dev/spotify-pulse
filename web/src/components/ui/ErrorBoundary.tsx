import { Component, type ReactNode } from 'react'

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) { return { error } }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div role="alert" className="min-h-screen grid place-items-center p-6 text-center">
        <div className="max-w-md">
          <h1 className="text-2xl font-bold">This page hit an error</h1>
          <p className="mt-2 text-muted">{this.state.error.message || 'An unexpected error stopped the app from rendering.'}</p>
          <button className="mt-5 rounded-full bg-brand px-5 py-2.5 font-semibold text-ink hover:bg-white transition-colors" onClick={() => { window.location.hash = '#/'; window.location.reload() }}>
            Reload Spotify Pulse
          </button>
        </div>
      </div>
    )
  }
}
