import {FlatList, StatusBar, Text, TouchableOpacity, View} from 'react-native';
import {useResponsive} from '../../../../Controller/Styles/useResponsive';
import {BlankSpace} from '../../../Components/BlankSpace';
import AppointmentCard from '../../../Components/Caregiver/AssignshiftCard';
import CommonHeader from '../../../Components/CommonHeader';
import Defaultbackground from '../../../Components/Defaultbackground';
import RBSheetWrapper from '../../../../Adapter/BottomSheet/RBSheetWraper';
import {useState} from 'react';
import {CustomImage} from '../../../Components/CustomImage';
import {images} from '../../../../Utils/ImagePath';
import {CustomText} from '../../../Components/CustomText';
import {FontsVariant} from '../../../../Utils/fontsVariant';
import {textSize} from '../../../../Utils/textSize';
import {Colors} from 'react-native/Libraries/NewAppScreen';
import {Button, ButtonVariant} from '../../../Components/Button';
import {SizeType, useSize} from '../../../../Utils/useSize';

const NewAssignedShiftScreen = () => {
  const {wp, hp} = useResponsive();
  const {getSize} = useSize();
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  return (
    <>
      <Defaultbackground>
        <StatusBar backgroundColor="white" barStyle="dark-content" />
        <BlankSpace height={hp(2)} />
        <CommonHeader
          title={'New Assigned Shift Listing'}
          isBack
          mainContainerStyle={{top: 0}}
        />
        <BlankSpace height={hp(2)} />
        <FlatList
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{paddingTop: hp(1)}}
          data={[1, 2, 3, 4, 5, 6, 7]}
          renderItem={({item}) => (
            <>
              <AppointmentCard
                cardWidth={wp(90)}
                showModal={modalVisible}
                setShowConfirmModal={setModalVisible}
              />
              <BlankSpace height={hp(1.5)} />
            </>
          )}
        />
      </Defaultbackground>
      <RBSheetWrapper
        height={hp(35)}
        visible={modalVisible}
        onClose={() => setModalVisible(false)}>
        <View>
          <TouchableOpacity
            onPress={() => setModalVisible(false)}
            style={{
              backgroundColor: '#F4EEFD',
              height: wp(10),
              width: wp(10),
              position: 'absolute',
              top: hp(2),
              right: wp(5),
              zIndex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: wp(50),
            }}>
            <CustomImage
              source={images.cross}
              resizeMode="contain"
              height={wp(3.5)}
              width={wp(3.5)}
            />
          </TouchableOpacity>
          <View
            style={{
              backgroundColor: '#9667E01A',
              borderRadius: wp(50),
              height: wp(25),
              width: wp(25),
              alignItems: 'center',
              justifyContent: 'center',
              alignSelf: 'center',
              marginTop: hp(3),
            }}>
            <View
              style={{
                backgroundColor: 'rgba(236,226,248,255)',
                borderRadius: wp(50),
                height: wp(18),
                width: wp(18),
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <CustomImage
                source={images.clap}
                resizeMode="contain"
                height={wp(10)}
                width={wp(10)}
              />
            </View>
          </View>
          <BlankSpace height={hp(2)} />
          <CustomText
            text={'Confirm Shift Acceptance'}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={textSize.medium_3x}
            color={'black'}
            style={{textAlign: 'center'}}
          />
          <BlankSpace height={hp(0.5)} />
          <CustomText
            text={'Are you sure you want to accept this shift?'}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_3x}
            color={Colors.secondary_004}
            style={{textAlign: 'center'}}
          />
          <BlankSpace height={hp(1)} />
          <CustomText
            text={'Please find the certificate '}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={textSize.small_3x}
            color={'black'}
            style={{textAlign: 'center'}}
          />
          <BlankSpace height={hp(2)} />
          <Button
            title={'Yes, Accept Shift'}
            width={wp(90)}
            height={hp(6.9)}
            variant={ButtonVariant.defaultBackground}
            onPress={() => setModalVisible(false)}
            titleSize={getSize(SizeType.small_4x)}
            style={{alignSelf: 'center'}}
          />
        </View>
      </RBSheetWrapper>
    </>
  );
};

export default NewAssignedShiftScreen;
