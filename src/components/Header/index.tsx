import { Image, NativeModules, StyleSheet, Text, View } from 'react-native'
import React, { useContext } from 'react'
import { xmUIEle, xmUIHSpace, xmUIVSpace } from '../../utils/bigScreen'
import icon_arrow_right from '../../appImages/icon_arrow_right'
import { Touch } from '@xmly/rn-components'
import { ThemeContext } from '../../context/themeContext'
import { useNavigation } from '@react-navigation/native'
import useApp from '../../hooks/useApp'

type Props = {
  title: string
}

const Header = ({ title }: Props) => {
  const theme = useContext(ThemeContext)
  const navigation = useNavigation()
  const { nativeInfo } = useApp()
  const handlePress = () => {
    navigation.goBack()
    if (
      nativeInfo.initData?.title &&
      nativeInfo.initData?.cardid &&
      nativeInfo.initData?.cardSegmentId
    ) {
      // 直接打开二级页，需销毁RN容器
      NativeModules.Page.finish(1, null)
    }
  }
  return (
    <View style={styles.container}>
      <Touch
        onPress={handlePress}
        hitSlop={{
          top: xmUIVSpace(10),
          bottom: xmUIVSpace(10),
          left: xmUIHSpace(5),
          right: xmUIHSpace(5),
        }}>
        <Image
          source={icon_arrow_right}
          style={[styles.iconArrow, { tintColor: theme.module_title_color }]}
        />
      </Touch>
      <Text style={[styles.title, { color: theme.module_title_color }]}>
        {title}
      </Text>
    </View>
  )
}

export default Header

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: xmUIEle(146),
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconArrow: {
    width: xmUIEle(48),
    height: xmUIEle(48),
    marginRight: xmUIHSpace(12),
    marginLeft: xmUIHSpace(60),
  },
  title: {
    fontSize: xmUIEle(36),
    fontWeight: '600',
    fontFamily: 'HarmonyOS_Sans_SC',
  },
})
