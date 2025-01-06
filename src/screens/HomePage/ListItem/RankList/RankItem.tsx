import { Image, View, StyleSheet, Text, NativeModules } from 'react-native'
import React from 'react'
import { RankItemData } from '../../../../types/tabContent'
import CoverImage from '../../../../components/CoverImage'
import { xmUIEle, xmUIFont, xmUIHSpace } from '../../../../utils/bigScreen'
import icon_maisui_left from '../../../../appImages/icon_maisui_left'
import icon_maisui_right from '../../../../appImages/icon_maisui_right'
import { Touch, ViewExpoChecker } from '@xmly/rn-components'
import eventReport from '../../../../eventReport'
import { safetyToString } from '@xmly/rn-utils'
import { TabItem, TabType } from '../../../../types/tab'

type Props = {
  item: RankItemData
  index: number
  tabData: TabItem
}

const RankItem = ({ item, index, tabData }: Props) => {
  const handleJumpRankPage = () => {
    NativeModules.Page.start(
      `tingcar://open?msg_type=rank&rank_id=${item.rank_id}&content_type=${
        item.content_type === 1
          ? 'TRACK'
          : item.content_type === 2
          ? 'ALBUM'
          : ''
      }`,
    )
    if (tabData.tab_type === TabType.Recommend) {
      eventReport.recommendRankItemClick({
        rankId: safetyToString(item.rank_id),
        rankName: item.rank_name,
      })
    } else if (tabData.tab_type === TabType.Common) {
    }
  }

  const handleRankItemExpo = () => {
    // if (tabData.tab_type === TabType.Common) {
    //   eventReport.channelPageRankListExpo({
    //     channelId: safetyToString(tabData.id),
    //     channelName: tabData.tab_name,
    //     rankId: safetyToString(item.rank_id),
    //     rankName: item.rank_name,
    //   })
    // }
  }
  const renderImageInnerContent = () => {
    return (
      <View style={styles.labelWrapper}>
        {item.rank_name.length > 3 ? (
          <>
            <Text style={styles.label}>{item.rank_name.slice(0, 2)}</Text>
            <View style={styles.labelWithIcon}>
              <Image
                style={[styles.maisuiIcon, { marginRight: xmUIHSpace(6.5) }]}
                source={icon_maisui_left}
              />
              <Text style={styles.label}>
                {item.rank_name.slice(2, item.rank_name.length)}
              </Text>
              <Image
                style={[styles.maisuiIcon, { marginLeft: xmUIHSpace(6.5) }]}
                source={icon_maisui_right}
              />
            </View>
          </>
        ) : (
          <View style={styles.labelWithIcon}>
            <Image style={styles.maisuiIcon} source={icon_maisui_left} />
            <Text style={styles.label}>{item.rank_name}</Text>
            <Image style={styles.maisuiIcon} source={icon_maisui_right} />
          </View>
        )}
      </View>
    )
  }
  return (
    <ViewExpoChecker
      checkId={`${item.rank_name}_${item.rank_id}`}
      onShow={handleRankItemExpo}>
      <Touch activeOpacity={1} onPress={handleJumpRankPage}>
        <View style={[styles.container, index === 0 ? { marginLeft: 0 } : {}]}>
          <CoverImage
            withLineGradient
            colors={[
              item.color_top || '#A1B27F',
              item.color_bottom || '#637341',
            ]}
            renderImageInnerContent={renderImageInnerContent}
          />
        </View>
      </Touch>
    </ViewExpoChecker>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    marginLeft: xmUIEle(28.5),
  },
  labelWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  maisuiIcon: {
    width: xmUIEle(13),
    height: xmUIEle(24),
  },
  label: {
    fontSize: xmUIFont(30),
    color: '#fff',
    textAlign: 'center',
    maxWidth: xmUIEle(100),
    fontFamily: 'HarmonyOS_Sans_SC',
  },
  labelWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
  },
})
export default RankItem
