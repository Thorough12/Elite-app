import React from 'react';
import { StyleSheet, View, Platform, ViewStyle, Image } from 'react-native';
import FlashMessage, {
  FlashMessageProps,
  Icon,
  MessageType,
} from 'react-native-flash-message';
import { images } from '../../Utils/ImagePath';
import { useResponsive } from '../../Controller/Styles/useResponsive';
import { useColor } from '../../Model/Color/useColor';
import renderFlashMessageIcon from 'react-native-flash-message';
import { useSafeArea } from '../../Adapter/SafeAreaView/useSafeArea';

const SnackbarComponent: React.FC = () => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { hasNotch, top } = useSafeArea();
  const customRenderFlashMessageIcon = (
    icon: Icon = 'success',
    style?: ViewStyle,
    customProps?: Partial<FlashMessageProps>,
  ) => {
    const iconContainerStyle: ViewStyle = {
      width: 20,
      height: 20,
      marginRight: wp(5),
      position: 'relative',
      justifyContent: 'center',
      alignItems: 'center',
    };

    switch (icon) {
      case 'success':
        return (
          <View style={iconContainerStyle}>
            <Image
              source={images.bell}
              style={{ height: wp(9), width: wp(9) }}
              resizeMode="contain"
              tintColor={'white'}
            />
          </View>
        );
      case 'danger':
        return (
          <View style={iconContainerStyle}>
            <Image
              source={images.bell}
              style={{ height: wp(5.8), width: wp(5.8) }}
              resizeMode="contain"
              tintColor={Colors.secondary_005}
            />
          </View>
        );

      default:
        return (
          <View style={iconContainerStyle}>
            <Image
              source={images.bell}
              style={{ height: wp(5.8), width: wp(5.8) }}
              resizeMode="contain"
              tintColor={Colors.secondary_005}
            />
          </View>
        );
    }
  };

  return (
    <View style={[styles.boxflashMsg, { top: hasNotch() ? top : 8 }]}>
      <FlashMessage
        position="top"
        style={styles.flashMsg}
        renderFlashMessageIcon={customRenderFlashMessageIcon}
      />
    </View>
  );
};

export default SnackbarComponent;

const styles = StyleSheet.create({
  flashMsg: {
    backgroundColor: '#9667E0',
    width: '98%',
    marginHorizontal: 5,
    // elevation: 5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    right: 0,
    borderRadius: 16,
  },
  boxflashMsg: {
    width: '100%',
    position: 'absolute',
    // top:  hasNotch ? top/1.7 : 20,
    backgroundColor: 'black',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    zIndex: 999999,
  },
  crossIcon: {
    height: 10.83,
    width: 10.83,
  },
  crossIconContainer: {
    width: 40,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    right: 10,
    top: 10,
  },
});
