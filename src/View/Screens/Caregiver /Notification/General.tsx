import {ScrollView, SectionList, StyleSheet, Text, View} from 'react-native';
import React, {useState} from 'react';
import {useResponsive} from '../../../../Controller/Styles/useResponsive';
import {useColor} from '../../../../Model/Color/useColor';
import {useSize} from '../../../../Utils/useSize';
import EmergencyCard from '../../../Components/Caregiver/EmergencyCard';
import {BlankSpace} from '../../../Components/BlankSpace';
import EmergencyCardNotification from '../../../Components/EmergencyCardNotification';
import {textSize} from '../../../../Utils/textSize';
import {FontsVariant} from '../../../../Utils/fontsVariant';
import {CustomImage} from '../../../Components/CustomImage';
import {images} from '../../../../Utils/ImagePath';
import OpenShiftComp from '../../../Components/OpenShiftComp';
import {CustomText} from '../../../Components/CustomText';
import CareGiverAcceptComp from '../../../Components/CareGiverAcceptComp';

const General = () => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const [showOpenShift, setShowOpenShift] = useState<boolean>(false);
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

  return (
    <View>
      <BlankSpace height={hp(2)} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: hp(20)}}>
        {!showOpenShift ? (
          <EmergencyCardNotification
            onYessPress={() => setShowOpenShift(true)}
          />
        ) : (
          <View>
            <CustomText
              text={'Today Mar 14, 2025'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
            />
            <BlankSpace height={hp(1.5)} />
            <OpenShiftComp />

            {/* -----This component will render when the accept button is pressed------- */}
            {/* <CareGiverAcceptComp/> */}
          </View>
        )}
        {/* <OpenShiftComp /> */}

        <SectionList
          sections={notificationsData}
          renderItem={renderItem}
          renderSectionHeader={renderSectionHeader}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{paddingBottom: hp(25)}}
        />
      </ScrollView>
    </View>
  );
};

export default General;
