/* eslint-disable react-native/no-inline-styles */
import {
  ImageBackground,
  Platform,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import React, { PropsWithChildren } from 'react';
import { useResponsive } from '../../Controller/Styles/useResponsive';
import { images } from '../../Utils/ImagePath';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColor } from '../../Model/Color/useColor';
import { useSafeArea } from '../../Adapter/SafeAreaView/useSafeArea';
type BackgroundProp = {
  styleFrmProp?: StyleProp<ViewStyle>;
  isFullHeightEnabled?: boolean;
  isFullWidthEnabled?: boolean;
  disableFlexMode?: boolean;
  removeBottomGap?: boolean;
  removeTopGap?: boolean;
  backgroundColor?: string;
  backgroundImage?: boolean;
  mapImage?: boolean;
};
const Background: React.FC<PropsWithChildren<BackgroundProp>> = ({
  children,
  styleFrmProp,
  isFullWidthEnabled,
  isFullHeightEnabled,
  removeBottomGap,
  disableFlexMode,
  removeTopGap,
  backgroundColor,
}) => {
  const { wp, hp } = useResponsive();
  const { hasNotch } = useSafeArea();
  const Colors = useColor();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.safeAreaView,
        { backgroundColor: backgroundColor ?? Colors.secondary_001 },
      ]}>
      <ImageBackground
        source={images.Background}
        // style={{flex : 1}}
        style={[

          //   disableFlexMode ? styles.disableMode1 : styles.disableMode2,
          //   {
          //     width: wp(100),
          //     paddingHorizontal: isFullWidthEnabled ? undefined : wp(5),
          //   },
          //   { paddingVertical: Platform.OS === 'ios' ? hp(0) : hp(0) },
          //   removeBottomGap ? styles.paddingBottom : null,
          //   removeTopGap ? styles.paddingTop : null,
          //   { justifyContent: 'flex-start', alignItems: 'flex-start' },
          //   styleFrmProp,
          {
            flex: 1,
            paddingTop: hasNotch() ? insets.top / 2 : 0
          },
          styleFrmProp
        ]}
      >
        {children}
      </ImageBackground>
    </View>
  );
};

export default Background;

const styles = StyleSheet.create({
  safeAreaView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  disableMode1: {
    width: '100%',
    height: '100%',
  },
  disableMode2: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  paddingBottom: {
    paddingBottom: 0,
  },
  paddingTop: {
    paddingTop: 0,
  },
});
