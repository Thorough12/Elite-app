/* eslint-disable react-native/no-inline-styles */
import { Pressable, StyleSheet, View } from 'react-native';
import React, { useState } from 'react';
import { getOrientationValue, getResponsiveValue, useResponsive } from '../../Controller/Styles/useResponsive';
import { useColor } from '../../Model/Color/useColor';

import { images } from '../../Utils/ImagePath';
import { CustomImage } from './CustomImage';
import { useDimensions } from '../../Hooks/responsive';
// import {useResponsive} from '../../../Controller/Styles/useResponsive';
// import {useColor} from '../../../Model/Color/useColor';
// import {CustomImage} from '../../Components/CustomImage';
// import {images} from '../../../Utils/ImagePath';

type Props = {
  initialChecked?: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
};

const Checkbox = ({ initialChecked = false, onChange, disabled = false }: Props) => {
  const { wp, hp } = useResponsive();
  const { isPortrait, isTablet } = useDimensions();
  const [checked, setChecked] = useState(initialChecked);
  const Colors = useColor();

  const handleToggle = () => {
    if (disabled) return;
    const newValue = !checked;
    setChecked(newValue);
    onChange(newValue); // send updated value back
  };
  const styles = StyleSheet.create({
    checkbox: {
      width: getResponsiveValue(wp(6), hp(8.5), wp(5), hp(6)),
      height: getResponsiveValue(wp(6), hp(8.5), wp(5), hp(6)),
      backgroundColor: checked ? Colors.default_001 : 'transparent',
      borderRadius: getResponsiveValue(wp(1.5), hp(2.5), wp(1.5), hp(1.8)),
      borderWidth: wp(0.3),
      borderColor: checked ? 'transparent' : Colors.secondary_002,
      // opacity: disabled ? 0.5 : 1,
    },
  });
  return (
    <View
      style={{ flexDirection: 'row', alignItems: 'center', }}>
      <Pressable style={styles.checkbox} onPress={handleToggle} disabled={disabled}>
        {checked && (
          <View
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              // width: getResponsiveValue(wp(5.6), hp(9.6), wp(8), hp(8)),
              // height: getResponsiveValue(wp(5.6), hp(9.2), wp(8), hp(8)),
              flex: 1,
            }}>
            <CustomImage
              source={images.check}
              height={getResponsiveValue(wp(4), hp(4), wp(2), hp(3))}
              width={getResponsiveValue(wp(4), hp(4), wp(2), hp(3))}
              resizeMode="contain"
            // style={{left:isTablet?wp(1):wp(0)}}
            />
          </View>
        )}
      </Pressable>
    </View>
  );
};

export default Checkbox;
