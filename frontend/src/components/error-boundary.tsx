import { Component, type ErrorInfo, type ReactNode } from "react"
import { Button } from "@/components/ui/button"

type Props = {
  children: ReactNode
}

type State = {
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-64 flex-col items-start justify-center gap-3 px-4">
          <p className="text-sm font-medium text-foreground">This view could not be loaded.</p>
          <p className="max-w-xl text-sm text-muted-foreground">{this.state.error.message}</p>
          <Button
            type="button"
            variant="outline"
            onClick={() => this.setState({ error: null })}
          >
            Try again
          </Button>
        </div>
      )
    }

    return this.props.children
  }
}
