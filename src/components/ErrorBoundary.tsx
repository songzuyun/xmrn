import React, { Component } from 'react'
import { View } from 'react-native'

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

  static getDerivedStateFromError(error: any) {
    return { hasError: true }
  }

  componentDidCatch(error: any, info: any) {
    this.props.catchCallback({ error, info })
  }

  resetError = () => {
    this.setState({ hasError: false })
  }

  componentDidUpdate(prevProps: Props) {
    if (this.state.hasError) {
      try {
        React.Children.only(this.props.children)
        this.resetError()
      } catch (e) {
        // 如果还是有错误，保持错误状态
      }
    }
  }

  render() {
    if (this.state.hasError && this.props.ErrorViewComponent) {
      return (
        <React.Fragment>
          {this.props.ErrorViewComponent()}
          {this.props.children && (
            <View style={{ display: 'none' }}>
              {this.props.children}
            </View>
          )}
        </React.Fragment>
      )
    }
    return this.props.children
  }
}
