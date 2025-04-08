import { Dimensions, PixelRatio, Platform } from 'react-native'

export enum XMUIScaleType {
  kFix = 0,
  kPic = 1,
  kFont = 2,
  kIcon = 3,
  kHSpace = 4,
  kVSpace = 5,
  kEle = 6,
}
let myScale = 0
class XMUIScaleMng {
  static get scaleFactor() {
    if (myScale > 0) {
      return myScale
    }
    const screenWidth = Math.ceil(Dimensions.get('screen').width)
    const maxWidth = Platform.OS == 'android' ? 420 : 450
    const minSC = maxWidth < screenWidth ? maxWidth : screenWidth
    const sc = 375 > minSC ? 375 : minSC
    const scale = Number(sc) / 375.0
    myScale = scale
    return scale
  }
}

function xmUI_FixedScale() {
  const screenWidth = Dimensions.get('window').width
  const screenHeight = Dimensions.get('window').height
  if (screenWidth > screenHeight) {
    return screenWidth / 1920
  } else {
    return screenWidth / 1080
  }
  // const pixelRatio = PixelRatio.get();
  // return 1 / pixelRatio
}

function xmUI_FixedHeightScale() {
  const screenWidth = Dimensions.get('screen').height
  return screenWidth / 1080
  // const pixelRatio = PixelRatio.get();
  // return 1 / pixelRatio
}

function xmUI_PicScale(fixed: boolean) {
  return fixed ? xmUI_FixedScale() : XMUIScaleMng.scaleFactor
}

function xmUI_FontScale(fixed: boolean) {
  return fixed ? xmUI_FixedScale() : XMUIScaleMng.scaleFactor
}

function xmUI_IconScale(fixed: boolean) {
  return fixed ? xmUI_FixedHeightScale() : XMUIScaleMng.scaleFactor
}

function xmUI_HSpaceScale(fixed: boolean) {
  return fixed ? xmUI_FixedScale() : XMUIScaleMng.scaleFactor
}

function xmUI_VSpaceScale(fixed: boolean) {
  return fixed ? xmUI_FixedScale() : XMUIScaleMng.scaleFactor
}

function xmUI_EleScale(fixed: boolean) {
  return fixed ? xmUI_FixedScale() : XMUIScaleMng.scaleFactor
}

function spaceFor(space: number, fixed: boolean, type: XMUIScaleType) {
  // if (Platform.OS === 'android') return space

  switch (type) {
    case XMUIScaleType.kFix:
      return space * xmUI_FixedScale()
    case XMUIScaleType.kPic:
      return space * Number(xmUI_PicScale(fixed))
    case XMUIScaleType.kFont:
      return space * Number(xmUI_FontScale(fixed))
    case XMUIScaleType.kIcon:
      return space * Number(xmUI_IconScale(fixed))
    case XMUIScaleType.kHSpace:
      return space * Number(xmUI_HSpaceScale(fixed))
    case XMUIScaleType.kVSpace:
      return space * Number(xmUI_VSpaceScale(fixed))
    case XMUIScaleType.kEle:
      return space * Number(xmUI_EleScale(fixed))
    default:
      return space
  }
}

export function xmCarUIFix(space: number) {
  return spaceFor(space, true, XMUIScaleType.kFix) ?? space
}

export function xmCarUIPic(space: number) {
  return spaceFor(space, true, XMUIScaleType.kPic) ?? space
}

export function xmCarUIFont(space: number) {
  return spaceFor(space, true, XMUIScaleType.kFont) ?? space
}

export function xmCarUIIcon(space: number) {
  return spaceFor(space, true, XMUIScaleType.kIcon) ?? space
}

export function xmCarUIHSpace(space: number) {
  return spaceFor(space, true, XMUIScaleType.kHSpace) ?? space
}

export function xmCarUIVSpace(space: number) {
  return spaceFor(space, true, XMUIScaleType.kVSpace) ?? space
}

export function xmCarUIEle(space: number) {
  return spaceFor(space, true, XMUIScaleType.kEle) ?? space
}
