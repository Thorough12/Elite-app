import React, { useState } from 'react';
import { View, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { useColor } from '../../Model/Color/useColor';
import { useResponsive } from '../../Controller/Styles/useResponsive';

type CustomSwitch = {
  onToggeleMain?: () => void;
};


const CustomSwitch = ({ onToggeleMain }: CustomSwitch) => {
  const [isEnabled, setIsEnabled] = useState(false);
  const toggleSwitch = () => setIsEnabled(previous => !previous);
  const Colors = useColor();
  const { wp, hp } = useResponsive();

  const styles = StyleSheet.create({
    switchContainer: {
      width: wp(12),
      height: wp(7),
      borderRadius: wp(50),
      backgroundColor: Colors.secondary_001,
      justifyContent: 'center',
      paddingHorizontal: isEnabled ? -wp(3) : wp(1),
    },
    thumb: {
      width: wp(5),
      height: wp(5),
      borderRadius: wp(50),
      backgroundColor: Colors.secondary_001,
    },
  });

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPress={() => {
        toggleSwitch()
        if (onToggeleMain) onToggeleMain()


      }}
      style={[
        styles.switchContainer,
        {
          backgroundColor: isEnabled
            ? Colors.secondary_003
            : Colors.secondary_007,
        },
      ]}>
      <Animated.View
        style={[styles.thumb, { transform: [{ translateX: isEnabled ? 25 : 0 }] }]}
      />
    </TouchableOpacity>
  );
};

export default CustomSwitch;
