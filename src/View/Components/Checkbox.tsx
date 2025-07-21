/* eslint-disable react-native/no-inline-styles */
import {Pressable, StyleSheet, View} from 'react-native';
import React, {useState} from 'react';
import {useResponsive} from '../../Controller/Styles/useResponsive';
import {useColor} from '../../Model/Color/useColor';

import {images} from '../../Utils/ImagePath';
import {CustomImage} from './CustomImage';
// import {useResponsive} from '../../../Controller/Styles/useResponsive';
// import {useColor} from '../../../Model/Color/useColor';
// import {CustomImage} from '../../Components/CustomImage';
// import {images} from '../../../Utils/ImagePath';

type Props = {
  initialChecked?: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
};

const Checkbox = ({initialChecked = false, onChange, disabled = false}: Props) => {
  const {wp} = useResponsive();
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
      width: wp(6),
      height: wp(6),
      backgroundColor: checked ? Colors.default_001 : 'transparent',
      borderRadius: wp(1.5),
      borderWidth: wp(0.3),
      borderColor: checked ? 'transparent' : Colors.secondary_002,
      // opacity: disabled ? 0.5 : 1,
    },
  });
  return (
    <View
      style={{flexDirection: 'row', alignItems: 'center', marginLeft: wp(2)}}>
      <Pressable style={styles.checkbox} onPress={handleToggle} disabled={disabled}>
        {checked && (
          <View
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              width: wp(5.6),
              height: wp(5.6),
              flex: 1,
            }}>
            <CustomImage
              source={images.check}
              height={wp(4)}
              width={wp(4)}
              resizeMode="contain"
            />
          </View>
        )}
      </Pressable>
    </View>
  );
};

export default Checkbox;
