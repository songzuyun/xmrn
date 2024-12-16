import React from 'react'
import { View, Text, StyleSheet, Image } from 'react-native'
import { connect } from 'react-redux'
import img_empty from '../appImages/img_empty'
import { RootState } from '../store'

// Another screen!
const mapState = (state: RootState) => ({
  count: state.count,
})

type StateProps = ReturnType<typeof mapState>
type Props = StateProps

const StaticCounter = (props: Props) => (
  <View style={styles.container}>
    <Text style={styles.paragraph}>{props.count}</Text>
    <Image source={img_empty} />
  </View>
)

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ecf0f1',
    padding: 8,
  },
  paragraph: {
    margin: 24,
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
})

export default connect(mapState)(StaticCounter)
