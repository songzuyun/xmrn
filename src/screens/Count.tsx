import { StackScreenProps } from '@react-navigation/stack'
import React from 'react'
import { SafeAreaView, Text, Button } from 'react-native'

import { connect } from 'react-redux'
import { RootStackParamList } from '../router/type'
import { RootDispatch, RootState } from '../store'

const mapState = (state: RootState) => ({
  count: state.count,
})

const mapDispatch = (dispatch: RootDispatch) => ({
  increment: () => dispatch.count.increment(1),
  incrementAsync: () => dispatch.count.incrementAsync(1),
})

type StateProps = ReturnType<typeof mapState>
type DispatchProps = ReturnType<typeof mapDispatch>
type Props = StateProps & DispatchProps & StackScreenProps<RootStackParamList>

const Count = (props: Props) => (
  <SafeAreaView
    style={{ justifyContent: 'center', alignItems: 'center', flex: 1 }}>
    <Text>The count is {props.count}</Text>
    <Button title='increment' onPress={props.increment}></Button>
    <Button title='incrementAsync' onPress={props.incrementAsync}></Button>
    <Button
      title='Go to static count screen'
      onPress={() => props.navigation.navigate('StaticCounter')}
    />
  </SafeAreaView>
)

export default connect(mapState, mapDispatch)(Count)
