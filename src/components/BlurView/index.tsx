import React from 'react'
import ShapeBlurView from './ShapeBlurView'

type Props = {
  width: number
  height: number
  viewRef: any
}

const BlurView = (props: Props) => {
  return <ShapeBlurView {...props} />
}

export default BlurView
