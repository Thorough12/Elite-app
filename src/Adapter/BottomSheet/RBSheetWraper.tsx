import React, {useEffect, useRef} from 'react';
import {Dimensions, View, StyleSheet, ViewStyle} from 'react-native';
import RBSheet from 'react-native-raw-bottom-sheet';
import BlurWrapper from '../Blur/BlurWrapper';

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
          blurStyle={StyleSheet.absoluteFill}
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
          } as ViewStyle,
        }}
        onClose={onClose}>
        <View style={{flex: 1}}>{children}</View>
      </RBSheet>
    </>
  );
};

export default RBSheetWrapper;
