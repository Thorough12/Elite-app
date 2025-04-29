import {
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React from 'react';
import {CustomText} from '../../Components/CustomText';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {textSize} from '../../../Utils/textSize';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {SizeType, useSize} from '../../../Utils/useSize';
import {BlankSpace} from '../../Components/BlankSpace';
import {CustomImage} from '../../Components/CustomImage';
import {images} from '../../../Utils/ImagePath';
import {Button, ButtonVariant} from '../../Components/Button';

const GeneralComp = () => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();

  const styles = StyleSheet.create({
    itemContainer: {
      backgroundColor: Colors.secondary_001,
      paddingVertical: hp(2),
      paddingHorizontal: wp(5),
      marginHorizontal: wp(3),
      marginBottom: hp(1.5),
      borderWidth: wp(0.1),
      borderColor: Colors.default_001,
      borderRadius: wp(5),
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    leftContent: {flexDirection: 'row', alignItems: 'center', flex: 1},
    iconContainer: {
      width: wp(12),
      height: wp(12),
      borderRadius: wp(50),
      backgroundColor: Colors.default_001,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: wp(3),
    },
    textContainer: {flex: 1},
    title: {
      fontSize: textSize.small_3x,
      fontFamily: FontsVariant.FigtreeSemiBold,
      color: Colors.secondary_006,
    },
    description: {
      fontSize: textSize.small_3x,
      fontFamily: FontsVariant.FigtreeRegular,
      color: Colors.secondary_004,
      marginTop: hp(0.5),
    },
    sectionHeader: {
      paddingVertical: hp(1.5),
      paddingHorizontal: wp(5),
      fontSize: textSize.small_3x,
      fontFamily: FontsVariant.FigtreeRegular,
      color: Colors.secondary_004,
    },
    icon: {
      fontSize: textSize.small_4x,
      color: '#A879EE',
    },
    optionsIcon: {fontSize: textSize.small_5x, color: Colors.default_001},
  });

  const notificationsData = [
    {
      title: 'Today Mar 14, 2025',
      data: [
        {
          id: '1',
          icon: images.alarm,
          threedots: images.threedots,
          iconColor: '#A879EE',
          title: 'Appointment Reminders',
          description:
            'It is a long established fact that a reader will be distracted.',
        },
        {
          id: '2',
          icon: images.helathshield,
          threedots: images.threedots,
          iconColor: '#A879EE',
          title: 'Health Alerts',
          description:
            'It is a long established fact that a reader will be distracted.',
        },
        {
          id: '3',
          icon: images.alarm,
          iconColor: '#A879EE',
          threedots: images.threedots,
          title: 'Personalized Notifications',
          description:
            'It is a long established fact that a reader will be distracted.',
        },
      ],
    },
    {
      title: 'Today Mar 14, 2025',
      data: [
        {
          id: '4',
          icon: images.alarm,
          threedots: images.threedots,
          iconColor: '#A879EE',
          title: 'Appointment Alarm',
          description:
            'It is a long established fact that a reader will be distracted.',
        },
        {
          id: '5',
          icon: images.alarm,
          threedots: images.threedots,
          iconColor: '#A879EE',
          title: 'Appointment Alarm',
          description:
            'It is a long established fact that a reader will be distracted.',
        },
      ],
    },
  ];
  const renderItem = ({item}: any) => (
    <View style={styles.itemContainer}>
      <View style={styles.leftContent}>
        <View style={styles.iconContainer}>
          <CustomImage
            source={item.icon}
            resizeMode="contain"
            height={wp(6)}
            width={wp(6)}
            // style={styles.icon}
          />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.description}>{item.description}</Text>
        </View>
      </View>
      <CustomImage
        source={item.threedots}
        resizeMode="contain"
        height={wp(5)}
        width={wp(5)}
        style={{bottom: hp(2), marginLeft: wp(5)}}
      />
    </View>
  );

  const renderSectionHeader = ({section: {title}}: any) => (
    <Text style={styles.sectionHeader}>{title}</Text>
  );

  const renderCard = () => {
    return (
      <>
        <CustomText
          text={'Schedule Request'}
          fontFamily={FontsVariant.FigtreeSemiBold}
          fontSize={textSize.small_5x}
          color={Colors.secondary_006}
        />

        <BlankSpace height={hp(2)} />
        <View
          style={{
            width: wp(90),
            height: wp(60),
            borderWidth: wp(0.1),
            borderColor: Colors.default_001,
            backgroundColor: '#F4EEFD',
            borderRadius: wp(5),
            borderLeftWidth: wp(1.5),
            borderLeftColor: Colors.default_001,
          }}>
          <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
            <View style={{flexDirection: 'row'}}>
              <View
                style={{
                  borderRadius: wp(50),
                  borderWidth: wp(0.5),
                  borderColor: Colors.default_001,
                  height: wp(10),
                  width: wp(10),
                  marginTop: hp(2),
                  marginLeft: wp(5),
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <CustomImage
                  source={images.staticuser5}
                  resizeMode="contain"
                  height={wp(8)}
                  width={wp(8)}
                  style={{borderRadius: wp(50)}}
                />
              </View>
              <BlankSpace width={wp(2)} />
              <CustomText
                text={'Lucy Zain'}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_4x}
                color={Colors.secondary_003}
                style={{marginTop: hp(2)}}
              />
            </View>
            <TouchableOpacity
              style={{
                borderRadius: wp(50),
                height: wp(8),
                width: wp(8),
                backgroundColor: '#9667E01A',
                borderWidth: wp(0.2),
                borderColor: Colors.secondary_043,
                marginTop: hp(1.5),
                marginRight: wp(3),
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <CustomImage
                source={images.cross}
                resizeMode="contain"
                height={wp(3)}
                width={wp(3)}
              />
            </TouchableOpacity>
          </View>
          <CustomText
            text={'Home Health Aide'}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_2xl}
            color={Colors.default_001}
            style={{bottom: hp(2.1), marginLeft: wp(17)}}
          />
          <View style={{flexDirection: 'row', paddingHorizontal: wp(5)}}>
            <CustomImage
              source={images.calender}
              resizeMode="contain"
              height={wp(6)}
              width={wp(6)}
            />
            <BlankSpace width={wp(2)} />
            <CustomText
              text={'8th Jan, 2025'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
              style={{marginTop: hp(0.5)}}
            />
            <BlankSpace width={wp(4)} />
            <View
              style={{
                backgroundColor: Colors.secondary_004,
                height: wp(0.2),
                width: wp(4),
                marginTop: hp(1.5),
              }}
            />
            <BlankSpace width={wp(4)} />
            <CustomImage
              source={images.calender}
              resizeMode="contain"
              height={wp(6)}
              width={wp(6)}
            />
            <BlankSpace width={wp(2)} />
            <CustomText
              text={'8th Jan, 2025'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
              style={{marginTop: hp(0.5)}}
            />
          </View>
          <BlankSpace height={hp(2)} />

          <View style={{flexDirection: 'row', paddingHorizontal: wp(5)}}>
            <CustomImage
              source={images.clock}
              resizeMode="contain"
              height={wp(6)}
              width={wp(6)}
            />
            <BlankSpace width={wp(2)} />
            <CustomText
              text={'2:00 PM'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
              style={{marginTop: hp(0.5)}}
            />
            <BlankSpace width={wp(4)} />
            <View
              style={{
                backgroundColor: Colors.secondary_004,
                height: wp(0.2),
                width: wp(4),
                marginTop: hp(1.5),
              }}
            />
            <BlankSpace width={wp(4)} />
            <CustomImage
              source={images.clock}
              resizeMode="contain"
              height={wp(6)}
              width={wp(6)}
            />
            <BlankSpace width={wp(2)} />
            <CustomText
              text={'2:00 PM'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
              style={{marginTop: hp(0.5)}}
            />
          </View>
          <BlankSpace height={hp(2)} />
          <BlankSpace
            width={wp(80)}
            backgroundColor={Colors.secondary_002}
            height={hp(0.1)}
            style={{marginLeft: wp(5)}}
          />
        </View>
        <BlankSpace height={hp(2)} />
        <View
          style={{
            flexDirection: 'row',
            // position: 'absolute',
            bottom: hp(10),
            alignSelf: 'center',
          }}>
          <Button
            titleSize={getSize(SizeType.small_4x)}
            height={hp(6)}
            width={wp(40)}
            title={'Approve'}
            onPress={() => console.log('test1')}
            variant={ButtonVariant.defaultBackground}
          />
          <BlankSpace width={wp(2)} />
          <Button
            titleSize={getSize(SizeType.small_4x)}
            height={hp(6)}
            width={wp(40)}
            title={'Reschedule'}
            onPress={() => console.log('test1')}
            variant={ButtonVariant.blueTransparent}
          />
        </View>
      </>
    );
  };

  return (
    <View>
      {renderCard()}
      <BlankSpace
        width={wp(80)}
        backgroundColor={Colors.secondary_002}
        height={hp(0.1)}
        style={{marginLeft: wp(5), bottom: hp(5)}}
      />
      <SectionList
        sections={notificationsData}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: hp(25)}}
      />
    </View>
  );
};

export default GeneralComp;
