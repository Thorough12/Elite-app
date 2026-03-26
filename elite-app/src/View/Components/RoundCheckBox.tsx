import React, {useEffect, useRef} from 'react';
import {
  Animated,
  TouchableOpacity,
  Easing,
  StyleProp,
  ViewStyle,
} from 'react-native';
import {CustomImage} from './CustomImage';
import {useResponsive} from '../../Controller/Styles/useResponsive';
import {useColor} from '../../Model/Color/useColor';

type RoundCheckBoxProps = {
  selected: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  disabled?:boolean
};
const RoundCheckBox: React.FC<RoundCheckBoxProps> = ({
  selected,
  onPress,
  style = {},
  disabled = false
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  useEffect(() => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.8,
        duration: 100,
        useNativeDriver: true,
        easing: Easing.out(Easing.ease),
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
        easing: Easing.out(Easing.ease),
      }),
    ]).start();
  }, [selected]);

  const baseStyle: StyleProp<ViewStyle> = {
    height: 15,
    width: 15,
    borderRadius: 15 / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: selected ? '#37B708' : 'transparent',
    borderWidth: selected ? 0 : 0.6,
    borderColor: Colors.default_001,
  };

  return (
    <TouchableOpacity 
    disabled={disabled}
    onPress={onPress} 
    activeOpacity={0.7}>
      <Animated.View
        style={[baseStyle, {transform: [{scale: scaleAnim}]}, style]}>
        {selected && (
          <CustomImage
            source={require('../../Assets/Images/check.png')}
            height={wp(2)}
            width={wp(2)}
            resizeMode="contain"
          />
        )}
      </Animated.View>
    </TouchableOpacity>
  );
};

export default RoundCheckBox;
