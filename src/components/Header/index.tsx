import { Image, NativeModules, StyleSheet, View } from 'react-native'
import React, { useContext } from 'react'
import { xmCarUIEle, xmCarUIHSpace, xmCarUIVSpace } from '../../utils/bigScreen'
import icon_arrow_right from '../../appImages/icon_arrow_right'
import { Touch } from '@xmly/rn-components'
import { ThemeContext } from '../../context/themeContext'
import { useNavigation } from '@react-navigation/native'
import useApp from '../../hooks/useApp'
import GlobalText from '../GlobalText'
import NativePage from '../../specs/NativePage'
import { RootNavigationProps } from '../../routes/type'

interface Props {
  title?: string;
  onBack?: () => void;
}

const Header = ({ title }: Props) => {
  const theme = useContext(ThemeContext)
  const navigation = useNavigation<RootNavigationProps>()
  const { nativeInfo } = useApp()
  const handlePress = () => {
    navigation.goBack()
    if (
      nativeInfo.initData?.title &&
      nativeInfo.initData?.cardid &&
      nativeInfo.initData?.cardSegmentId
    ) {
      // 直接打开二级页，需销毁RN容器
      NativePage.finish(1, "")
    }
  }
  return (
    <View style={styles.container}>
      <Touch
        onPress={handlePress}
        hitSlop={{
          top: xmCarUIVSpace(20),
          bottom: xmCarUIVSpace(20),
          left: xmCarUIHSpace(20),
          right: xmCarUIHSpace(20),
        }}>
        <Image
          source={icon_arrow_right}
          style={[styles.iconArrow, { tintColor: theme.headerIconColor }]}
        />
      </Touch>
      <GlobalText onPress={handlePress} style={[styles.title, {color: theme.module_title_color}]} numberOfLines={1}>
        {title}
      </GlobalText>
    </View>
  )
}

export default Header

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginTop: xmCarUIEle(48),
    height: xmCarUIEle(88),
    marginStart: xmCarUIEle(50),
    marginBottom: xmCarUIEle(10),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  iconArrow: {
    width: xmCarUIEle(48),
    height: xmCarUIEle(48),
    marginRight: xmCarUIHSpace(12),
    lineHeight: xmCarUIEle(48),
  },
  title: {
    fontSize: xmCarUIEle(36),
    fontWeight: 'bold',
    flex: 1,
    lineHeight: xmCarUIEle(46),
  },
})
