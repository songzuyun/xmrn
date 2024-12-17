import React, { Component } from 'react'

interface Props extends React.PropsWithChildren<{}> {
  ErrorViewComponent: (() => React.ReactNode) | null
  catchCallback: ({ error, info }: { error: any; info: any }) => void
}

interface State {
  hasError: boolean
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  componentDidCatch(error: any, info: any) {
    this.setState({ hasError: true })
    this.props.catchCallback({ error, info })
  }

  render() {
    if (this.state.hasError && this.props.ErrorViewComponent) {
      return this.props.ErrorViewComponent()
    }
    return this.props.children
  }
}
