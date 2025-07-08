import { Image, StyleSheet, View } from "react-native";
import PullToRefresh2 from "../PulltoRefresh2";
import { FetchStatus } from "../../types/fetchStatus";
import CommonView from "../CommonView";
import { xmCarUIEle, xmCarUIFont } from "../../utils/bigScreen";
import default_none_wifi from "../../appImages/default_none_wifi";
import GlobalText from "../GlobalText";
import default_none_content from "../../appImages/default_none_content";
import { TAB_HEADER_HEIGHT, TAB_HEADER_MARGIN_BOTTOM } from "../../constants";

// 新增：网络错误提示控件
const NetworkErrorView = ({ style, handlePress }: { style?: any, handlePress?: () => void }) => (
  <View style={[styles.content, style]}>
    <CommonView
      label='噢，你的网络出国旅游了'
      renderImage={() => (
        <Image
          style={{
            width: xmCarUIEle(360),
            height: xmCarUIEle(360),
          }}
          source={default_none_wifi}
        />
      )}
      handlePress={handlePress}
    />
  </View>
);

// 新增：无内容提示控件
const EmptyContentView = ({ style }: { style?: any}) => (
  <View style={[styles.content, style]}>
    <CommonView
      label='这里什么都没有，要不咱们看看别的'
      renderImage={() => (
        <Image
          style={{
            width: xmCarUIEle(360),
            height: xmCarUIEle(360),
          }}
          source={default_none_content}
          resizeMode="contain"
        />
      )}
    />
  </View>
);

type Props = {
    fetchStatus: FetchStatus,
    handleRetry: () => void,
    size: number,
    children: React.ReactNode,
}

const DefaultLoading:React.FC<Props> = ({ fetchStatus, handleRetry, size = 0,children}: Props) => {
  return (
    <View style={{ flex: 1}}>
      {fetchStatus === FetchStatus.loading && (
          <View style={styles.content}>
            <GlobalText style={{ textAlign: 'center', textAlignVertical: 'center', fontSize: xmCarUIFont(32), fontWeight: '500', lineHeight: xmCarUIFont(40) }}>
              加载中...
            </GlobalText>
          </View>
        )}

        {fetchStatus === FetchStatus.error && (
          <NetworkErrorView style={styles.content} handlePress={handleRetry} />
        )}

        {fetchStatus === FetchStatus.finished && size === 0 && (
          <EmptyContentView />
        )}

        {fetchStatus === FetchStatus.finished && size > 0 && children}
    </View>
  )
}

const styles = StyleSheet.create({
    content: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: -((TAB_HEADER_HEIGHT + TAB_HEADER_MARGIN_BOTTOM) / 2),
    },
  });

  export default DefaultLoading;
  export { NetworkErrorView, EmptyContentView };