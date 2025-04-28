import React from 'react';
import {View, Text, Image, TouchableOpacity, StyleSheet} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {CustomImage} from '../CustomImage';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {ColorObject} from '../../../Model/Color/ColorName';
import {useColor} from '../../../Model/Color/useColor';
import {BlankSpace} from '../BlankSpace';
import {CustomText} from '../CustomText';
import {textSize} from '../../../Utils/textSize';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {Button, ButtonVariant} from '../Button';
import {SizeType, useSize} from '../../../Utils/useSize';

const EmergencyCard = () => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const styles = makeStyles(Colors, hp, wp);
  const {getSize} = useSize();
  return (
    <LinearGradient
      colors={['#FCFBFF', '#F6F0FF']}
      style={styles.cardContainer}>
      <LinearGradient
        colors={['#52387A', '#9667E0']}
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
            backgroundColor: '#FCFBFF',
            borderRadius: 41,
            position: 'absolute',
            bottom: -50,
            alignSelf: 'center',
            justifyContent: 'center',
            alignItems: 'center',
          }}>
          <View style={styles.iconCircle}>
            <CustomImage
              source={require('../../../Assets/Images/activeEmergency.png')}
              height={wp(8)}
              width={wp(8)}
              resizeMode="contain"
            />
          </View>
        </View>
      </LinearGradient>

      <BlankSpace height={hp(6)} />
      <View style={styles.profileSection}>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <CustomImage
            source={require('../../../Assets/Images/staticuser.png')}
            height={wp(13)}
            width={wp(13)}
            resizeMode="contain"
            style={{
              borderRadius: wp(13) / 2,
              borderWidth: 1,
              borderColor: '#9667E0',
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
            color={'#7C7C7C'}
          />
        </View>
      </View>
      <BlankSpace height={hp(1)} />
      <View style={styles.buttonRow}>
        <View style={{flex: 1, alignItems: 'flex-start'}}>
          <Button
            titleSize={getSize(SizeType.small_4x)}
            height={hp(4.8)}
            width={'95%'}
            title="Accept"
            variant={ButtonVariant.defaultBackground}
            onPress={() => {}}
          />
        </View>
        <View style={{flex: 1, alignItems: 'flex-end'}}>
          <Button
            titleSize={getSize(SizeType.small_4x)}
            height={hp(4.8)}
            width={'95%'}
            title="View Details"
            variant={ButtonVariant.blueTransparent}
            onPress={() => {}}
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
      borderColor: 'rgba(150, 103, 224, 0.25)',

      // Android Shadow
      elevation: 2,

      // iOS Shadow
      shadowColor: 'rgba(150, 103, 224, 0.5)', // similar purple tone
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
    headerText: {
      color: 'white',
      fontSize: 16,
      fontWeight: 'bold',
    },
    iconCircle: {
      width: 70,
      height: 70,
      backgroundColor: 'white',
      borderRadius: 70 / 2,
      justifyContent: 'center',
      alignItems: 'center',
      elevation: 10,
      shadowColor: 'rgba(180, 146, 234, 0.55)',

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
    profileImage: {
      width: 50,
      height: 50,
      borderRadius: 25,
      marginBottom: 8,
    },
    nameText: {
      fontSize: 16,
      fontWeight: 'bold',
      color: '#333',
    },
    locationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      //   marginTop: 5,
    },
    locationText: {
      marginLeft: 5,
      fontSize: 13,
      color: '#888',
    },
    buttonRow: {
      flexDirection: 'row',
      marginTop: 15,
      marginBottom: 20,
      justifyContent: 'space-around',
      width: '100%',
      paddingHorizontal: 15,
    },
    acceptButton: {
      flex: 1,
      backgroundColor: '#A186E8',
      paddingVertical: 10,
      borderRadius: 20,
      marginRight: 10,
      alignItems: 'center',
    },
    viewDetailsButton: {
      flex: 1,
      backgroundColor: 'white',
      borderWidth: 1,
      borderColor: '#A186E8',
      paddingVertical: 10,
      borderRadius: 20,
      marginLeft: 10,
      alignItems: 'center',
    },
    acceptText: {
      color: 'white',
      fontWeight: 'bold',
    },
    viewDetailsText: {
      color: '#A186E8',
      fontWeight: 'bold',
    },
  });
