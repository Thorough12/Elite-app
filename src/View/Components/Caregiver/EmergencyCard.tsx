import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { CustomImage } from '../CustomImage';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { ColorObject } from '../../../Model/Color/ColorName';
import { useColor } from '../../../Model/Color/useColor';
import { BlankSpace } from '../BlankSpace';
import { CustomText } from '../CustomText';
import { textSize } from '../../../Utils/textSize';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { Button, ButtonVariant } from '../Button';
import { SizeType, useSize } from '../../../Utils/useSize';
import { images } from '../../../Utils/ImagePath';

const EmergencyCard = () => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const styles = makeStyles(Colors, hp, wp);
  const { getSize } = useSize();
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
          fontFamily={FontsVariant.FigtreeBold}
          color={Colors.secondary_001}
        />

      </LinearGradient>


      <View
        style={{
          width: 83,
          height: 83,
          backgroundColor: Colors.secondary_037,
          borderRadius: 41,
          position: 'absolute',
          top: 65,
          alignSelf: 'center',
          justifyContent: 'center',
          alignItems: 'center',

        }}>
        {/* <View style={styles.iconCircle}> */}
        <CustomImage
          source={images.shadowAlert}
          height={wp(25)}
          width={wp(25)}
          resizeMode="contain"
        />
        {/* </View> */}
      </View>

      <BlankSpace height={hp(6)} />
      <View style={styles.profileSection}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <CustomImage
            source={require('../../../Assets/Images/staticuser.png')}
            height={wp(13)}
            width={wp(13)}
            resizeMode="contain"
            style={{
              borderRadius: wp(13) / 2,
              borderWidth: 1,
              borderColor: Colors.default_001,
            }}
          />
          <BlankSpace width={wp(4)} />
          <CustomText
            text="Denim Zain"
            fontSize={textSize.small_4x}
            fontFamily={FontsVariant.FigtreeMedium}
            color={Colors.secondary_003}
          />
        </View>
        <BlankSpace height={hp(1)} />
        <View style={styles.locationRow}>
          <CustomImage
            source={require('../../../Assets/Images/map-pin-fill.png')}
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
      </View>
      <BlankSpace height={hp(1)} />
      <View style={styles.buttonRow}>
        <View style={{ flex: 1, alignItems: 'flex-start' }}>
          <Button
            titleSize={getSize(SizeType.small_4x)}
            height={hp(4.8)}
            width={'95%'}
            title="Accept"
            variant={ButtonVariant.defaultBackground}
            onPress={() => { }}
          />
        </View>
        <View style={{ flex: 1, alignItems: 'flex-end' }}>
          <Button
            titleSize={getSize(SizeType.small_4x)}
            height={hp(4.8)}
            width={'95%'}
            title="View Details"
            variant={ButtonVariant.blueTransparent}
            onPress={() => { }}
          />
        </View>
      </View>
    </LinearGradient>
  );
};

export default EmergencyCard;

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
      marginTop: 15,
      marginBottom: 20,
      justifyContent: 'space-around',
      width: '100%',
      paddingHorizontal: 15,
    },
  });
