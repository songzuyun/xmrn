import React, { memo } from 'react'
import LazyScreen from 'react-navigation-lazy-screen'
import { NavigationContainer } from '@react-navigation/native'
import { CardStyleInterpolators, createStackNavigator, StackNavigationOptions } from '@react-navigation/stack'
import { RootStackParamList } from './type'
import Theme from '../constants/theme'
import useApp from '../hooks/useApp'
import isEqual from 'lodash.isequal'
import { navigationRef } from '../utils/navigationService'
import AIChannelListPage from '../screens/AIChannelListPage'
import AIChannelListDetailPage from '../screens/AIChannelListDetailPage'
import SimilarAlbumPage from "../screens/SimilarAlbumPage";
import AnnouncerAlbumPage from "../screens/AnnouncerAlbumPage";
import { Easing } from 'react-native'

let RootStack = createStackNavigator<RootStackParamList>()
// const androidVerticalTransition: StackNavigationOptions = {
//   gestureDirection: 'vertical',
//   transitionSpec: {
//     open: {
//       animation: 'timing',
//       config: {
//         duration: 2000,
//         easing: Easing.out(Easing.poly(5)),
//       },
//     },
//     close: {
//       animation: 'timing',
//       config: {
//         duration: 1000,
//         easing: Easing.in(Easing.poly(5)),
//       },
//     },
//   },
//   cardStyleInterpolator: ({ current, layouts }: { current: any, layouts: any }) => ({
//     cardStyle: {
//       transform: [
//         {
//           translateY: current.progress.interpolate({
//             inputRange: [0, 1],
//             outputRange: [layouts.screen.height, 0],
//           }),
//         },
//       ],
//     },
//   }),
// }
const Router = ({
  initialRouteNameIsHomePage,
}: {
  initialRouteNameIsHomePage: boolean
}) => {
  const { nativeInfo } = useApp()

  const initialRouteName = initialRouteNameIsHomePage
    ? 'HomePage'
    : 'AlbumListPage'

  return (
    <NavigationContainer theme={Theme} ref={navigationRef}>
      <RootStack.Navigator
        screenOptions={{
          header: () => null,
          cardStyle: {
            backgroundColor: 'transparent',
            padding: 0,
            margin: 0
          }
        }}
        initialRouteName={initialRouteName}>
        {initialRouteNameIsHomePage ? (
          <RootStack.Screen name='HomePage'>
            {(props) => (
              <LazyScreen
                {...props}
                fallback={null}
                factory={() => import('../screens/HomePage')}
              />
            )}
          </RootStack.Screen>
        ) : null}

        <RootStack.Screen
          name='AlbumListPage'
          options={{ animation: 'none' }}
          initialParams={
            initialRouteNameIsHomePage
              ? {}
              : {
                title: nativeInfo.initData?.title,
                cardId: Number(nativeInfo.initData?.cardid),
                cardSegmentId: Number(nativeInfo.initData?.cardSegmentId),
              }
          }>
          {(props) => (
            <LazyScreen
              {...props}
              fallback={null}
              factory={() => import('../screens/AlbumListPage')}
            />
          )}
        </RootStack.Screen>

        <RootStack.Screen
          name='RankListPage'
          options={{ animation: 'none' }}>
          {(props) => (
            <LazyScreen
              {...props}
              fallback={null}
              factory={() => import('../screens/RankListPage')}
            />
          )}
        </RootStack.Screen>

        <RootStack.Screen
          name='RankAllPage'
          options={{ animation: 'none' }}>
          {(props) => (
            <LazyScreen
              {...props}
              fallback={null}
              factory={() => import('../screens/RankAllPage')}
            />
          )}
        </RootStack.Screen>

        <RootStack.Screen
          name='CategoryListPage'
          options={{ animation: 'none' }}>
          {(props) => (
            <LazyScreen
              {...props}
              fallback={null}
              factory={() => import('../screens/CategoryListPage')}
            />
          )}
        </RootStack.Screen>
        <RootStack.Screen
          name='RadioListPage'
          options={{ animation: 'none' }}>
          {(props) => (
            <LazyScreen
              {...props}
              fallback={null}
              factory={() => import('../screens/RadioListPage')}
            />
          )}
        </RootStack.Screen>
        <RootStack.Screen
          name='SceneListPage'
          options={{ animation: 'none' }}>
          {(props) => (
            <LazyScreen
              {...props}
              fallback={null}
              factory={() => import('../screens/SceneListPage')}
            />
          )}
        </RootStack.Screen>

        <RootStack.Screen
          name='SimilarAlbumPage'
          options={{ animation: 'none' }}>
          {(props) => (
            <LazyScreen
              {...props}
              fallback={null}
              factory={() => import('../screens/SimilarAlbumPage')}
            />
          )}
        </RootStack.Screen>

        <RootStack.Screen
          name='PlayHistoryPage'
          options={{ animation: 'none' }}>
          {(props) => (
            <LazyScreen
              {...props}
              fallback={null}
              factory={() => import('../screens/HistoryPage')}
            />
          )}
        </RootStack.Screen>

        <RootStack.Screen
          name='SubscribePage'
          options={{ animation: 'none' }}>
          {(props) => (
            <LazyScreen
              {...props}
              fallback={null}
              factory={() => import('../screens/SubscribePage')}
            />
          )}
        </RootStack.Screen>
        <RootStack.Screen
          name='PurchasePage'
          options={{ animation: 'none' }}>
          {(props) => (
            <LazyScreen
              {...props}
              fallback={null}
              factory={() => import('../screens/PurchasePage')}
            />
          )}
        </RootStack.Screen>

        <RootStack.Screen
          name='RankDetailPage'
          options={{ animation: 'none' }}>
          {(props) => (
            <LazyScreen
              {...props}
              fallback={null}
              factory={() => import('../screens/RankDetailPage')}
            />
          )}
        </RootStack.Screen>

        <RootStack.Screen
          name='PlayPage'
          options={{
            cardStyleInterpolator: CardStyleInterpolators.forVerticalIOS,
            animation: 'fade_from_bottom'
          }}>
          {(props) => (
            <LazyScreen
              {...props}
              fallback={null}
              factory={() => import('../screens/PlayerPage')}
            />
          )}
        </RootStack.Screen>

        <RootStack.Screen
          name='SearchPage'
          options={{ animation: 'none' }}>
          {(props) => (
            <LazyScreen
              {...props}
              fallback={null}
              factory={() => import('../components/Search')}
            />
          )}
        </RootStack.Screen>

        <RootStack.Screen
          name='AlbumDetailPage'
          options={{ animation: 'none' }}>
          {(props) => (
            <LazyScreen
              {...props}
              fallback={null}
              factory={() => import('../screens/AlbumDetailPage')}
            />
          )}
        </RootStack.Screen>

        <RootStack.Screen
          name='AnnouncerAlbumPage'
          options={{ animation: 'none' }}>
          {(props) => (
            <LazyScreen
              {...props}
              fallback={null}
              factory={() => import('../screens/AnnouncerAlbumPage')}
            />
          )}
        </RootStack.Screen>

        <RootStack.Screen
          name='AIChannelPlayerPage'
          options={{ animation: 'none' }}>
          {(props) => (
            <LazyScreen
              {...props}
              fallback={null}
              factory={() => import('../screens/AIChannelPlayerPage')}
            />
          )}
        </RootStack.Screen>

        <RootStack.Screen
          name='AIChannelListPage'
          options={{ animation: 'none' }}>
          {(props) => (
            <LazyScreen
              {...props}
              fallback={null}
              factory={() => import('../screens/AIChannelListPage')}
            />
          )}
        </RootStack.Screen>

        <RootStack.Screen
          name='AIChannelListDetailPage'
          options={{ animation: 'none' }}>
          {(props) => (
            <LazyScreen
              {...props}
              fallback={null}
              factory={() => import('../screens/AIChannelListDetailPage')}
            />
          )}
        </RootStack.Screen>

        <RootStack.Screen
          name='WebViewPage'
          options={{ animation: 'none' }}>
          {(props) => (
            <LazyScreen
              {...props}
              fallback={null}
              factory={() => import('../screens/WebViewPage')}
            />
          )}
        </RootStack.Screen>

        <RootStack.Screen
          name='VipPage'
          options={{ animation: 'none' }}>
          {(props) => (
            <LazyScreen
              {...props}
              fallback={null}
              factory={() => import('../screens/VipPage')}
            />
          )}
        </RootStack.Screen>

      </RootStack.Navigator>
    </NavigationContainer>
  )
}

export default memo(Router, isEqual)
