import {View, StyleSheet, TouchableOpacity} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import React from 'react';
import {useResponsive} from '../../Controller/Styles/useResponsive';
import {useColor} from '../../Model/Color/useColor';
import {SizeType, useSize} from '../../Utils/useSize';
import {useNavigation} from '@react-navigation/native';
import {NavigationProp} from '../../Type/CommonTypes';
import {Screens} from '../../Adapter/Navigation/screenTypes';
import {CustomImage} from './CustomImage';
import {BlankSpace} from './BlankSpace';
import {CustomText} from './CustomText';
import {FontsVariant} from '../../Utils/fontsVariant';
import {textSize} from '../../Utils/textSize';
import {Button, ButtonVariant} from './Button';
import {ColorObject} from '../../Model/Color/ColorName';
import {images} from '../../Utils/ImagePath';

const CareGiverOpenShiftComp = ({cardWidth}: {cardWidth: number}) => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const styles = makeStyles(Colors, hp, wp);
  const {getSize} = useSize();
  const navigation = useNavigation<NavigationProp>();
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => {
        navigation.navigate(Screens.PatientDetails);
      }}
      style={[styles.cardContainer, {width: cardWidth}]}>
      <View style={styles.profileSection}>
        <View style={styles.profileRow}>
          <CustomImage
            source={images.staticuser}
            height={wp(13.3)}
            width={wp(13.3)}
            resizeMode="contain"
            style={styles.profileImage}
          />
          <BlankSpace width={wp(4)} />
          <CustomText
            text="Denim Zain"
            fontSize={textSize.small_4x}
            fontFamily={FontsVariant.FigtreeMedium}
            color={Colors.secondary_003}
          />
        </View>
      </View>

      <View style={styles.dateTimeContainer}>
        <View style={styles.dateRow}>
          <CustomImage
            source={images.calender}
            height={wp(5.5)}
            width={wp(5.5)}
            resizeMode="contain"
          />
          <BlankSpace width={wp(2)} />
          <CustomText
            text="23rd Mar, 2025"
            fontSize={textSize.small_3x}
            fontFamily={FontsVariant.FigtreeRegular}
            color={Colors.secondary_004}
          />
        </View>

        <View style={styles.timeRow}>
          <CustomImage
            source={images.clock}
            height={wp(5.5)}
            width={wp(5.5)}
            resizeMode="contain"
          />
          <BlankSpace width={wp(2)} />
          <CustomText
            text="2:00 PM"
            fontSize={textSize.small_3x}
            fontFamily={FontsVariant.FigtreeRegular}
            color={Colors.secondary_004}
          />
        </View>
      </View>

      <View style={styles.locationRow}>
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

      <View style={styles.divider} />

      <BlankSpace height={hp(2.5)} />

      <View style={styles.buttonRow}>
        <Button
          titleSize={getSize(SizeType.small_4x)}
          height={hp(4.8)}
          width={'46%'}
          title="Accept"
          variant={ButtonVariant.defaultBackground}
          onPress={() => {
            navigation.navigate(Screens.CareGiverNotification, {
              activeTab: 'General',
            });
          }}
        />

        <Button
          titleSize={getSize(SizeType.small_4x)}
          height={hp(4.8)}
          width={'46%'}
          title="Reject"
          variant={ButtonVariant.blueTransparent}
          onPress={() => {}}
        />
      </View>
    </TouchableOpacity>
  );
};

export default CareGiverOpenShiftComp;

const makeStyles = (Colors: ColorObject, hp: any, wp: any) =>
  StyleSheet.create({
    cardContainer: {
      backgroundColor: '#F4EEFD',
      height: hp(30),
      borderRadius: 25,
      borderWidth: 0.5,
      borderColor: Colors.default_001,
      borderLeftWidth: 4,
      overflow: 'hidden',
      marginRight: 15,
    },
    profileSection: {
      position: 'relative',
    },
    profileRow: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 15,
    },
    profileImage: {
      borderRadius: wp(13.3) / 2,
      borderWidth: 1,
      borderColor: Colors.default_001,
    },

    dateTimeContainer: {
      height: hp(5.3),
      backgroundColor: Colors.secondary_030,
      marginHorizontal: 15,
      borderRadius: 12,
      flexDirection: 'row',
    },
    dateRow: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      paddingLeft: 15,
    },
    timeRow: {
      flex: 0.9,
      flexDirection: 'row',
      alignItems: 'center',
    },
    locationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 27,
      paddingVertical: 13,
    },
    divider: {
      backgroundColor: Colors.secondary_036,
      height: 1,
      marginHorizontal: 15,
    },
    buttonRow: {
      flexDirection: 'row',
      justifyContent: 'space-evenly',
      width: '100%',
      paddingHorizontal: 10,
    },
  });
