import { View, Text, StyleSheet } from 'react-native'
import React, { memo, useContext } from 'react'
import icon_header_arrow from '../../../../appImages/icon_header_arrow'
import {
  xmUIEle,
  xmUIFont,
  xmUIHSpace,
  xmUIVSpace,
} from '../../../../utils/bigScreen'
import { ThemeContext } from '../../../../context/themeContext'
import isEqual from 'lodash.isequal'
import { FastImage } from '@xmly/rn-components'

type Props = {
  label: string
}

const ModuleHeader = ({ label }: Props) => {
  const theme = useContext(ThemeContext)
  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.module_title_color }]}>
        {label}
      </Text>
      <FastImage style={styles.arrowIcon} source={icon_header_arrow} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: xmUIHSpace(52),
    marginBottom: xmUIVSpace(20),
  },
  label: {
    fontSize: xmUIFont(30),
    fontWeight: '500',
    lineHeight: xmUIFont(36),
    color: '#131313',
  },
  arrowIcon: {
    width: xmUIEle(7),
    height: xmUIEle(14),
    marginLeft: xmUIHSpace(14),
  },
})

export default memo(ModuleHeader, isEqual)
