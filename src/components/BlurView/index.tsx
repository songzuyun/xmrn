import React from 'react'
import ShapeBlurView from './ShapeBlurView'

type Props = {
  width: number
  height: number
}

const BlurView = ({ width, height }: Props) => {
  return <ShapeBlurView width={width} height={height} />
}

export default BlurView
