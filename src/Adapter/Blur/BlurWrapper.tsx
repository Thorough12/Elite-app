import React from 'react';
import {View, StyleSheet, StyleProp, ViewStyle} from 'react-native';
import {BlurView} from '@react-native-community/blur';

interface BlurWrapperProps {
  children?: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>; // For outer wrapper
  blurStyle?: StyleProp<ViewStyle>; // For BlurView itself
  blurType?: 'light' | 'dark' | 'extraLight' | 'regular' | 'prominent';
  blurAmount?: number;
}

const BlurWrapper: React.FC<BlurWrapperProps> = ({
  children,
  containerStyle,
  blurStyle,
  blurType = 'light',
  blurAmount = 20,
}) => {
  return (
    <View style={[styles.wrapper, containerStyle]}>
      <BlurView
        blurType={blurType}
        blurAmount={blurAmount}
        reducedTransparencyFallbackColor="rgba(32, 31, 33, 0.01)"
        style={[styles.blur, blurStyle]}>
        {children}
      </BlurView>
    </View>
  );
};

export default BlurWrapper;

const styles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden',
    position: 'absolute',
    bottom: 0,
    width: '100%',
  },
  blur: {
    width: '100%',
    backgroundColor: 'rgba(32, 31, 33, 0.01)',
  },
});
