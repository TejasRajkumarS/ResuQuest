import React, { Component, ErrorInfo, ReactNode } from 'react'
import { AlertTriangle, RotateCcw, RefreshCw } from 'lucide-react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
  errorInfo: ErrorInfo | null
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    }
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error caught by ErrorBoundary:', error, errorInfo)
    this.setState({ errorInfo })
  }

  private handleReset = () => {
    try {
      localStorage.removeItem('RESUME_BATTLE_SESSION')
    } catch {
      // ignore
    }
    window.location.reload()
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-paper p-4">
          <div className="rq-panel w-full max-w-md space-y-5 p-6 text-center shadow-[0_18px_45px_rgba(4,51,47,0.08)]">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[9px] bg-[#f9ebe7] text-[#8e3528]">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-lg font-extrabold tracking-[-0.02em] text-brand-900">
                Something went wrong
              </h2>
              <p className="text-xs leading-5 text-ink-soft">
                The app hit an unexpected error. Reload the page, or clear the saved session and
                start again.
              </p>
            </div>

            {this.state.error && (
              <div className="max-h-28 overflow-auto rounded-[9px] border border-brand-900 bg-brand-900 p-3 text-left font-mono text-[0.68rem] leading-5 text-brand-100">
                {this.state.error.toString()}
              </div>
            )}

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rq-button-secondary flex-1"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Reload page</span>
              </button>

              <button type="button" onClick={this.handleReset} className="rq-button-primary flex-1">
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Clear session and restart</span>
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
