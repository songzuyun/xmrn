import React from 'react'
import LazyScreen from 'react-navigation-lazy-screen'
import { NavigationContainer } from '@react-navigation/native'
import { createStackNavigator } from '@react-navigation/stack'
import { RootStackParamList } from './type'
import Theme from '../constants/theme'

let RootStack = createStackNavigator<RootStackParamList>()

const Router = () => (
  <NavigationContainer theme={Theme}>
    <RootStack.Navigator headerMode='none' mode='card'>
      <RootStack.Screen name='HomePage'>
        {(props) => (
          <LazyScreen
            {...props}
            fallback={null}
            factory={() => import('../screens/HomePage')}
          />
        )}
      </RootStack.Screen>

      <RootStack.Screen name='AlbumListPage'>
        {(props) => (
          <LazyScreen
            {...props}
            fallback={null}
            factory={() => import('../screens/AlbumListPage')}
          />
        )}
      </RootStack.Screen>
    </RootStack.Navigator>
  </NavigationContainer>
)

export default Router
