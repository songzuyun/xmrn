import React from 'react'
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native'
import { createStackNavigator, HeaderBackButton } from '@react-navigation/stack'

import { RootStackParamList } from './type'
import LazyScreen from 'react-navigation-lazy-screen'
import { finishRN } from '@xmly/rn-utils'
import { useColorScheme } from 'react-native'

// Create our stack navigator
let RootStack = createStackNavigator<RootStackParamList>()

const Router = () => {
  const scheme = useColorScheme()
  return (
    <NavigationContainer theme={scheme === 'dark' ? DarkTheme : DefaultTheme}>
      <RootStack.Navigator>
        <RootStack.Screen
          name='Counter'
          options={{
            headerLeft: () => {
              return (
                <HeaderBackButton
                  labelVisible={false}
                  onPress={() => {
                    finishRN()
                  }}
                />
              )
            },
          }}>
          {/* 路由懒加载 */}
          {(props) => (
            <LazyScreen
              {...props}
              fallback={null}
              factory={() => import('../screens/Count')}
            />
          )}
        </RootStack.Screen>
        <RootStack.Screen name='StaticCounter'>
          {(props) => (
            <LazyScreen
              {...props}
              fallback={null}
              factory={() => import('../screens/StaticCounter')}
            />
          )}
        </RootStack.Screen>
      </RootStack.Navigator>
    </NavigationContainer>
  )
}

export default Router
