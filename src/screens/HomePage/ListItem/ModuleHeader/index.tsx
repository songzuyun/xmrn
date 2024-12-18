import { Image, View, Text, StyleSheet } from 'react-native'
import React from 'react'
import icon_header_arrow from '../../../../appImages/icon_header_arrow'
import {
  xmUIEle,
  xmUIFont,
  xmUIHSpace,
  xmUIVSpace,
} from '../../../../utils/bigScreen'

type Props = {
  label: string
}

const ModuleHeader = ({ label }: Props) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Image style={styles.arrowIcon} source={icon_header_arrow} />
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

export default ModuleHeader
