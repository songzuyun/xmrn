import React, { memo } from 'react'
import LazyScreen from 'react-navigation-lazy-screen'
import { NavigationContainer } from '@react-navigation/native'
import { createStackNavigator } from '@react-navigation/stack'
import { RootStackParamList } from './type'
import Theme from '../constants/theme'
import useApp from '../hooks/useApp'
import isEqual from 'lodash.isequal'
import { navigationRef } from '../utils/navigationService'
import AIChannelListPage from '../screens/AIChannelListPage'
import AIChannelListDetailPage from '../screens/AIChannelListDetailPage'
import SimilarAlbumPage from "../screens/SimilarAlbumPage";
import AnnouncerAlbumPage from "../screens/AnnouncerAlbumPage";

let RootStack = createStackNavigator<RootStackParamList>()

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
        headerMode='none'
        mode='card'
        screenOptions={{
          animationEnabled: true,
          cardStyle: { backgroundColor: 'transparent' },
          cardOverlayEnabled: true,
          cardStyleInterpolator: ({ current, next, layouts }) => {
            return {
              cardStyle: {
                transform: [
                  {
                    translateX: current.progress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [layouts.screen.width, 0],
                    }),
                  },
                ],
                opacity: current.progress,
              },
              overlayStyle: {
                opacity: current.progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 0.5],
                }),
              },
            };
          },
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
          options={{ animationEnabled: initialRouteNameIsHomePage }}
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
          options={{ animationEnabled: initialRouteNameIsHomePage }}>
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
          options={{ animationEnabled: false }}>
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
          options={{ animationEnabled: false }}>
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
          options={{ animationEnabled: false }}>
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
          options={{ animationEnabled: false }}>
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
            options={{ animationEnabled: false }}>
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
          options={{ animationEnabled: false }}>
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
          options={{ animationEnabled: false }}>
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
          options={{ animationEnabled: false }}>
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
          options={{ animationEnabled: false }}>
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
            animationEnabled: true,
            // cardStyle: { backgroundColor: 'transparent' },
            // cardOverlayEnabled: true,
            transitionSpec: {
              open: {
                animation: 'timing',
                config: {
                  duration: 500, // 打开动画持续时间，单位毫秒
                },
              },
              close: {
                animation: 'timing',
                config: {
                  duration: 500, // 关闭动画持续时间，单位毫秒
                },
              },
            },
            cardStyleInterpolator: ({ current, next, layouts }) => {
              return {
                cardStyle: {
                  transform: [
                    {
                      translateY: current.progress.interpolate({
                        inputRange: [0, 1],
                        outputRange: [layouts.screen.height, 0],
                      }),
                    },
                  ],
                  opacity: current.progress,
                },
                overlayStyle: {
                  opacity: current.progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, 0.5],
                  }),
                },
              };
            },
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
          options={{ animationEnabled: false }}>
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
          options={{ animationEnabled: false }}>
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
            options={{ animationEnabled: false }}>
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
          options={{ animationEnabled: false }}>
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
          options={{ animationEnabled: false }}>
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
          options={{ animationEnabled: false }}>
          {(props) => (
            <LazyScreen
              {...props}
              fallback={null}
              factory={() => import('../screens/AIChannelListDetailPage')}
            />
          )}
        </RootStack.Screen>

      </RootStack.Navigator>
    </NavigationContainer>
  )
}

export default memo(Router, isEqual)
