import React, { useEffect, useRef } from 'react';
import { Dimensions, View, StyleSheet, ViewStyle } from 'react-native';
import RBSheet from 'react-native-raw-bottom-sheet';
import BlurWrapper from '../Blur/BlurWrapper';
import { useColor } from '../../Model/Color/useColor';
import { useResponsive } from '../../Controller/Styles/useResponsive';

interface RBSheetWrapperProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  height?: number;
}

const RBSheetWrapper: React.FC<RBSheetWrapperProps> = ({
  visible,
  onClose,
  children,
  height = Dimensions.get('window').height / 2,
}) => {
  const refRBSheet = useRef<any>(null);
  const Colors = useColor();
  const { hp } = useResponsive();
  useEffect(() => {
    if (visible) {
      refRBSheet.current?.open();
    } else {
      refRBSheet.current?.close();
    }
  }, [visible]);

  return (
    <>
      {visible && (
        <BlurWrapper
          containerStyle={[StyleSheet.absoluteFill]}
          blurStyle={[
            StyleSheet.absoluteFill,
            { backgroundColor: Colors.secondary_053 },
          ]}
          blurType="light"
          blurAmount={20}
        />
      )}

      <RBSheet
        ref={refRBSheet}
        height={height}
        openDuration={250}
        customStyles={{
          wrapper: {
            backgroundColor: 'transparent', // Important so blur shows through
          } as ViewStyle,
          container: {
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            // paddingHorizontal: 16,
            // marginBottom: hp(2),
          } as ViewStyle,
        }}
        onClose={onClose}>
        <View style={{ flex: 1 }}>{children}</View>
      </RBSheet>
    </>
  );
};

export default RBSheetWrapper;
