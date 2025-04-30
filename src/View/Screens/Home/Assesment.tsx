import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { useSize } from '../../../Utils/useSize';

const Assesment = () => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();

  const styles = StyleSheet.create({});
  return (
    <View>
      <Text>Assesment</Text>
    </View>
  );
};

export default Assesment;
