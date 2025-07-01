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
import icon_search from '../../appImages/icon_search'

interface Props {
  title?: string;
  onBack?: () => void;
  hasSearch?: boolean;
}

const Header = ({ title, hasSearch = false }: Props) => {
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

  const handleSearch = () => {
    console.log('handleSearch')
    navigation.navigate('SearchPage',{isRadio: true,showHistory: false,showRecommend: false})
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
        }}
        accessibilityLabel="返回"
        >
        <Image
          source={icon_arrow_right}
          style={[styles.iconArrow, { tintColor: theme.headerIconColor }]}
        />
      </Touch>
      <GlobalText onPress={handlePress} style={[styles.title, {color: theme.module_title_color}]} numberOfLines={1}>
        {title}
      </GlobalText>
      {hasSearch && (
        <Touch onPress={handleSearch}>
          <View style={[styles.iconSearchContainer,{backgroundColor: theme.search_bar_bg_color}]}>
            <Image source={icon_search} style={[styles.iconSearch,{tintColor: theme.textColor}]} />
          </View> 
        </Touch>
      )}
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
    // marginEnd: xmCarUIEle(50),
    marginBottom: xmCarUIEle(10),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  iconSearchContainer: {
    width: xmCarUIEle(64),
    height: xmCarUIEle(64),
    marginRight: xmCarUIHSpace(90),
    borderRadius: xmCarUIEle(32),
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSearch: {
    width: xmCarUIEle(30),
    height: xmCarUIEle(30),
    alignSelf: 'center',
  },
})
