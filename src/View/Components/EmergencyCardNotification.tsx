import React from 'react';
import {View, Text, Image, TouchableOpacity, StyleSheet} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useResponsive} from '../../Controller/Styles/useResponsive';
import {useColor} from '../../Model/Color/useColor';
import {SizeType, useSize} from '../../Utils/useSize';
import {CustomText} from './CustomText';
import {textSize} from '../../Utils/textSize';
import {FontsVariant} from '../../Utils/fontsVariant';
import {CustomImage} from './CustomImage';
import {BlankSpace} from './BlankSpace';
import {Button, ButtonVariant} from './Button';
import {ColorObject} from '../../Model/Color/ColorName';
import {images} from '../../Utils/ImagePath';

const EmergencyCardNotification = ({onYessPress}:any) => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const styles = makeStyles(Colors, hp, wp);
  const {getSize} = useSize();
  return (
    <LinearGradient
      colors={[Colors.secondary_037, Colors.secondary_038]}
      style={styles.cardContainer}>
      <LinearGradient
        colors={[Colors.secondary_039, Colors.default_001]}
        style={styles.gradientHeader}>
        <CustomText
          text="Emergency"
          fontSize={textSize.small_5x}
          fontFamily={FontsVariant.FigtreeMedium}
          color={Colors.secondary_001}
        />

        <View
          style={{
            width: 83,
            height: 83,
            backgroundColor: Colors.secondary_037,
            borderRadius: 41,
            position: 'absolute',
            bottom: -50,
            alignSelf: 'center',
            justifyContent: 'center',
            alignItems: 'center',
          }}>
          <View style={styles.iconCircle}>
            <CustomImage
              source={images.siren}
              height={wp(10)}
              width={wp(10)}
              resizeMode="contain"
            />
          </View>
        </View>
      </LinearGradient>

      <BlankSpace height={hp(6)} />
      <View style={styles.profileSection}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginRight: wp(8),
          }}>
          <CustomImage
            source={images.staticuser6}
            height={wp(13)}
            width={wp(13)}
            resizeMode="contain"
            style={{
              borderRadius: wp(13) / 2,
              borderWidth: 1,
              borderColor: Colors.default_001,
            }}
          />
          <BlankSpace width={wp(2)} />
          <CustomText
            text="Denim Zain"
            fontSize={textSize.small_4x}
            fontFamily={FontsVariant.FigtreeMedium}
            color={Colors.secondary_003}
            style={{bottom: hp(1.5)}}
          />
        </View>
        <View style={{flexDirection: 'row', left: wp(14.9), bottom: hp(2.5)}}>
          <CustomImage
            source={images.marker}
            height={wp(5)}
            width={wp(5)}
            resizeMode="contain"
          />
          <BlankSpace width={wp(2)} />
          <CustomText
            text="Indore, Madhya pradesh"
            fontSize={textSize.small_3x}
            fontFamily={FontsVariant.FigtreeRegular}
            color={Colors.secondary_004}
          />
        </View>
        <BlankSpace height={hp(1)} />
      </View>
      <View style={styles.buttonRow}>
        <View style={{alignSelf: 'center'}}>
          <Button
            titleSize={getSize(SizeType.small_4x)}
            height={hp(4.8)}
            width={wp(80)}
            title="Accept"
            variant={ButtonVariant.defaultBackground}
            onPress={onYessPress}
          />
        </View>
      </View>
    </LinearGradient>
  );
};

export default EmergencyCardNotification;

const makeStyles = (
  Colors: ColorObject,
  hp: (i: number) => number,
  wp: (i: number) => number,
) =>
  StyleSheet.create({
    cardContainer: {
      backgroundColor: 'white',
      borderRadius: 20,
      borderBottomRightRadius: 30,
      borderBottomLeftRadius: 30,
      overflow: 'hidden',
      alignItems: 'center',
      borderRightWidth: 1,
      borderLeftWidth: 1,
      borderBottomWidth: 1,
      borderColor: Colors.secondary_040,
      elevation: 2,
      shadowColor: Colors.secondary_041,
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.2,
      shadowRadius: 4,
    },
    gradientHeader: {
      width: '100%',
      height: hp(11),
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      // justifyContent: 'center',
      alignItems: 'center',
      paddingTop: 20,
      borderRadius: 20,
    },
    iconCircle: {
      width: 70,
      height: 70,
      backgroundColor: 'white',
      borderRadius: 70 / 2,
      justifyContent: 'center',
      alignItems: 'center',
      elevation: 10,
      shadowColor: Colors.secondary_042,

      // iOS Shadow
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.2,
      shadowRadius: 4,
    },
    profileSection: {
      //   marginTop: 40,
      alignItems: 'center',
      justifyContent: 'center',
      //   paddingHorizontal: 10,
    },
    locationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      //   marginTop: 5,
    },
    buttonRow: {
      flexDirection: 'row',
      //   marginTop: 10,
      marginBottom: 20,
      justifyContent: 'space-around',
      width: '100%',
      paddingHorizontal: 15,
    },
  });
