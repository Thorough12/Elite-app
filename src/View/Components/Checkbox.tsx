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

const Checkbox = () => {
  const {wp} = useResponsive();
  const [isChecked, setIsChecked] = useState(false);
  const Colors = useColor();
  const styles = StyleSheet.create({
    checkbox: {
      width: wp(6),
      height: wp(6),
      backgroundColor: isChecked ? Colors.default_001 : 'transparent',
      borderRadius: wp(1.5),
      borderWidth: wp(0.3),
      borderColor: isChecked ? 'transparent' : Colors.secondary_002,
    },
  });
  return (
    <View
      style={{flexDirection: 'row', alignItems: 'center', marginLeft: wp(2)}}>
      <Pressable
        style={styles.checkbox}
        onPress={() => setIsChecked(!isChecked)}>
        {isChecked && (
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
