import {Dimensions, ScrollView, Text, View} from 'react-native';
import Defaultbackground from '../../../Components/Defaultbackground';
import {BlankSpace} from '../../../Components/BlankSpace';
import DashboardHeader from '../../../Components/DashboardHeader';
import {useResponsive} from '../../../../Controller/Styles/useResponsive';
import {useColor} from '../../../../Model/Color/useColor';
import LinearGradient from 'react-native-linear-gradient';
import {CustomText} from '../../../Components/CustomText';
import {textSize} from '../../../../Utils/textSize';
import {FontsVariant} from '../../../../Utils/fontsVariant';
import {Button, ButtonVariant} from '../../../Components/Button';
import {SizeType, useSize} from '../../../../Utils/useSize';
import ClockInCard from '../../../Components/Caregiver/ClockInCard';
import EmergencyCard from '../../../Components/Caregiver/EmergencyCard';
import {CustomImage} from '../../../Components/CustomImage';
import AppointmentCard from '../../../Components/Caregiver/AssignshiftCard';
import Carousel from '../../../Components/Carousel';
import CategoryHeader from '../../../Components/CategoryHeader';
import UpcomingSiftCard from '../../../Components/Caregiver/UpcomingSiftCard';
import CurrentShiftCard from '../../../Components/Caregiver/CurrentShiftCard';
import CertificateCard from '../../../Components/Caregiver/CertificateCard';
import {useNavigation} from '@react-navigation/native';
import {NavigationProp} from '../../../../Type/CommonTypes';
import {Screens} from '../../../../Adapter/Navigation/screenTypes';
import RBSheetWrapper from '../../../../Adapter/BottomSheet/RBSheetWraper';
import {useState} from 'react';
import {getHeightPercentage} from '../../../../Utils/PercentageCalculator';

export const HomeScreen = () => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const navigation = useNavigation<NavigationProp>();
  const [modalVisible, setModalVisible] = useState(false);
  const renderHeader = () => {
    return (
      <>
        <DashboardHeader
          userName="Jane Deo"
          isSearch={true}
          //   onChatPress={() => console.log('Chat tapped')}
          onBellPress={() => navigation.navigate(Screens.CareGiverNotification)}
          hideChatIcon
        />
      </>
    );
  };

  return (
    <View style={{flex: 1}}>
      <Defaultbackground>
        {renderHeader()}

        <BlankSpace height={hp(2)} />
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{flexGrow: 1}}>
          <View style={{width: wp(90)}}>
            <ClockInCard />
            <BlankSpace height={hp(3)} />
            <EmergencyCard />
            <BlankSpace height={hp(3)} />
            <CategoryHeader
              headText={'New Assigned Shift'}
              renderComponent={
                <Carousel
                  data={[1, 3, 4, 5]}
                  renderItem={({item}: {item: any}) => (
                    <AppointmentCard cardWidth={wp(80)} />
                  )}
                  itemWidth={wp(80)}
                  space={60}
                />
              }
              onPressViewAll={() =>
                navigation.navigate(Screens.NewAssignedShiftScreen)
              }
            />
            <BlankSpace height={hp(3)} />
            <CustomText
              text={'Current Shift'}
              fontSize={textSize.small_5x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_014}
            />
            <BlankSpace height={hp(2)} />
            <CurrentShiftCard />
            <BlankSpace height={hp(3)} />
            <CategoryHeader
              headText={'Upcoming Shifts'}
              renderComponent={
                <Carousel
                  data={[1, 3, 4, 5]}
                  renderItem={({item}: {item: any}) => (
                    <UpcomingSiftCard cardWidth={wp(80)} />
                  )}
                  itemWidth={wp(80)}
                  // space={60}
                />
              }
              onPressViewAll={() =>
                navigation.navigate(Screens.UpcomingShiftScreen)
              }
            />
            <BlankSpace height={hp(3)} />
            <CategoryHeader
              headText={'Certificate'}
              hideViewAllBtn
              renderComponent={
                <Carousel
                  data={[1, 3, 4, 5]}
                  renderItem={({item}: {item: any}) => (
                    <CertificateCard cardWidth={wp(37)} />
                  )}
                  itemWidth={wp(37)}
                  // space={60}
                />
              }
            />
          </View>
          <BlankSpace height={hp(3)} />
        </ScrollView>
      </Defaultbackground>
      <RBSheetWrapper
        height={hp(30)}
        visible={modalVisible}
        onClose={() => setModalVisible(false)}>
        <View style={{flex: 1, backgroundColor: 'red', width: '100%'}}></View>
      </RBSheetWrapper>
    </View>
  );
};
