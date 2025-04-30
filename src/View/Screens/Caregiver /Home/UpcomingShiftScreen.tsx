import {FlatList, StatusBar, View} from 'react-native';
import {useResponsive} from '../../../../Controller/Styles/useResponsive';
import {BlankSpace} from '../../../Components/BlankSpace';
import AppointmentCard from '../../../Components/Caregiver/AssignshiftCard';
import CommonHeader from '../../../Components/CommonHeader';
import Defaultbackground from '../../../Components/Defaultbackground';
import UpcomingSiftCard from '../../../Components/Caregiver/UpcomingSiftCard';

const UpcomingShiftScreen = () => {
  const {wp, hp} = useResponsive();
  return (
    <Defaultbackground>
      <StatusBar backgroundColor="white" barStyle="dark-content" />
      <BlankSpace height={hp(2)} />
      <CommonHeader
        title={'Upcoming Shift Listing'}
        isBack
        mainContainerStyle={{top: 0}}
      />
      <BlankSpace height={hp(2)} />
      <FlatList
        contentContainerStyle={{paddingTop: hp(1)}}
        data={[1, 2, 3, 4, 5, 6, 7]}
        renderItem={({item}) => (
          <>
            <UpcomingSiftCard cardWidth={wp(90)} />
            <BlankSpace height={hp(1.5)} />
          </>
        )}
      />
    </Defaultbackground>
  );
};

export default UpcomingShiftScreen;
