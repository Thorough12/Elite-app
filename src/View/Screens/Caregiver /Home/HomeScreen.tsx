import {ScrollView, Text, View} from 'react-native';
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

export const HomeScreen = () => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();

  const renderHeader = () => {
    return (
      <>
        <DashboardHeader
          userName="Jane Deo"
          isSearch={true}
          //   onChatPress={() => console.log('Chat tapped')}
          onBellPress={() => console.log('Bell tapped')}
          hideChatIcon
        />
      </>
    );
  };

  console.log(hp(5.3), wp(5.5));

  return (
    <Defaultbackground>
      {renderHeader()}
      <BlankSpace height={hp(3)} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{flexGrow: 1}}>
        <View style={{width: wp(89)}}>
          <ClockInCard />
          <BlankSpace height={hp(3)} />
          <EmergencyCard />
          <BlankSpace height={hp(3)} />
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
            <CustomText
              text="New Assigned Shift"
              fontSize={textSize.small_5x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_014}
            />
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <CustomText
                text="View all"
                fontSize={textSize.small_4x}
                fontFamily={FontsVariant.FigtreeMedium}
                color={Colors.default_001}
              />
              <BlankSpace width={wp(3)} />
              <CustomImage
                source={require('../../../../Assets/Images/sidearrow.png')}
                height={wp(4)}
                width={wp(4)}
                resizeMode="contain"
                //   style={{borderRadius: wp(50)}}
              />
            </View>
          </View>
          <BlankSpace height={hp(2)} />
         
          <AppointmentCard/>
        </View>
      </ScrollView>
    </Defaultbackground>
  );
};
