import { Component, type ReactNode } from 'react'

type Props = { children: ReactNode; fallback: ReactNode }
type State = { failed: boolean }

/**
 * A lost GL context or a shader that won't compile on some driver should
 * cost us the scene, not the page.
 */
export class SceneErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    if (import.meta.env.DEV) console.error('[hivaprod] 3D scene failed', error)
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
