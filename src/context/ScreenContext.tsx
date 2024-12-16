import React, { PropsWithChildren, useState } from "react";
import { View, StyleSheet, StyleProp, ViewStyle, Dimensions, LayoutChangeEvent, Platform } from "react-native";
import { HeaderRight } from "../components/Header/style";

export const ScreenContext = React.createContext({
  width: Platform.OS === "android" ? Dimensions.get("window").width : Dimensions.get("screen").width,
  height: Platform.OS === "android" ? Dimensions.get("window").height : Dimensions.get("screen").height,
});

type Props = {
  containerStyle?: StyleProp<ViewStyle>;
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
});

const ScreenProvider: React.FC<PropsWithChildren<Props>> = ({ containerStyle, children }) => {
  const [screenInfo, setScreenWidth] = useState<{
    width: number;
    height: number;
  }>({
    width: Platform.OS === "android" ? Dimensions.get("window").width : Dimensions.get("screen").width,
    height: Platform.OS === "android" ? Dimensions.get("window").height : Dimensions.get("screen").height,
  });

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout || {};
    if (width !== screenInfo.screenWidth || height !== screenInfo.screenHeight) {
      setScreenWidth({
        width,
        height,
      });
    }
  };
  return (
    <ScreenContext.Provider value={screenInfo}>
      <View onLayout={handleLayout} style={[styles.wrapper, containerStyle]}>
        {children}
      </View>
    </ScreenContext.Provider>
  );
};

export default React.memo(ScreenProvider);
