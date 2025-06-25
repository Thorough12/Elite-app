import { BlurView } from '@react-native-community/blur';
import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  StatusBar,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { CustomText } from '../../Components/CustomText';
import { textSize } from '../../../Utils/textSize';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { CustomImage } from '../../Components/CustomImage';
import { BlankSpace } from '../../Components/BlankSpace';
import CarePlans from '../../Components/Caregiver/CarePlanes';
import { ColorObject } from '../../../Model/Color/ColorName';
import { images } from '../../../Utils/ImagePath';
import CategoryHeader from '../../Components/CategoryHeader';
import Carousel from '../../Components/Carousel';
import CertificateCard from '../../Components/Caregiver/CertificateCard';
import { useNavigation } from '@react-navigation/native';
import { END_POINTS } from '../../../Utils/constants';
import { useMutation } from '@tanstack/react-query';
import { apiServices } from '../../../Adapter/Axios/axiosService';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { useDispatch } from 'react-redux';
import { useAppDispatch } from '../../../Adapter/Redux/Store/useAppDispatch';
import { ErrorMethods } from '../../../Utils/ErrorHandler';
import { CaregiverDetailsResponse } from '../../../Types/ClientTypes';
import { colorLog } from '../../../Utils/colorLog';
import { setTheCaregiverDetails } from '../../../Model/Client/dashboardSlice';
import PatientDetailsSkeleton from '../../../Model/Skeleton/PatientDetailsSkeleton';

const CaregiverAboutDetails = () => {
  const { hp, wp } = useResponsive();
  const nav = useNavigation();
  const Colors = useColor();
  const styles = makeStyles(Colors, hp, wp);
  const dispatch = useAppDispatch()


  const access_token = useAppSelector((state) => state.AuthSlice.TOKEN);
  const caregiverDetails = useAppSelector((state) => state.DashboardSlice.CAREGIVER_DETAILS);
  const caregiverId = useAppSelector((state) => state.DashboardSlice.CAREGIVER_ID);


  const { mutate: fetchUser, isPending } = useMutation({
    mutationKey: [END_POINTS.VIEW_CAREGIVER],
    mutationFn: async (
      { caregiverId,
        token, }: {
          caregiverId: string,
          token: string,
        }
    ): Promise<CaregiverDetailsResponse> => {
      return await apiServices.getCall(
        END_POINTS.VIEW_CAREGIVER + caregiverId,
        {},
        {
          Authorization: `Bearer ${token}`,
        },
      );
    },
    onSuccess: (data: CaregiverDetailsResponse) => {
      colorLog.green(data);
      dispatch(setTheCaregiverDetails(data.data))

    },
    onError: (error: any) => {
      ErrorMethods.errorHandler(error);
    },
  });


  useEffect(() => {
    if (caregiverId) {
      fetchUser({ caregiverId, token: access_token });
    }
  }, [caregiverId]);




  //Skeleton Loader
  if (isPending) {
    return (
      <PatientDetailsSkeleton />
    );
  }



  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />
      <View style={{ height: hp(60), position: 'relative' }}>
        <Image
          source={require('../../../Assets/Images/patient.png')}
          style={{
            width: '100%',
            height: '100%',
            resizeMode: 'cover',
          }}
        />

        <View
          style={{
            borderRadius: 9,

            borderTopRightRadius: 30,
            borderTopLeftRadius: 30,
            overflow: 'hidden',
            flex: 1,
            width: '100%',
            backgroundColor: 'transparent',
            position: 'absolute',
            bottom: 0,
          }}>
          <BlurView
            blurType={'light'}
            blurAmount={20}
            reducedTransparencyFallbackColor="rgba(32, 31, 33, 0.01)"
            style={[
              {
                width: '100%',
                height: hp(20),
                backgroundColor: 'rgba(32, 31, 33, 0.01)',
              },
            ]}>
            <View
              style={{
                backgroundColor: Colors.secondary_001,
                width: wp(90),
                height: wp(20),
                marginTop: hp(4),
                borderRadius: wp(4),
                alignSelf: 'center',
              }}>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                }}>
                <View
                  style={{
                    flexDirection: 'row',
                    marginTop: hp(3),
                    marginLeft: wp(5),
                  }}>
                  <CustomImage
                    source={images.expertise}
                    resizeMode="contain"
                    height={wp(6)}
                    width={wp(6)}
                  />
                  <BlankSpace width={wp(1.5)} />
                  <View>
                    <CustomText
                      text={'8 years'}
                      fontFamily={FontsVariant.FigtreeSemiBold}
                      fontSize={textSize.small_2xl}
                      color={Colors.secondary_006}
                    />
                    <CustomText
                      text={'Experience'}
                      fontFamily={FontsVariant.FigtreeRegular}
                      fontSize={textSize.small_2x}
                      color={Colors.secondary_004}
                    />
                  </View>
                </View>

                <View
                  style={{
                    flexDirection: 'row',
                    marginTop: hp(3),
                  }}>
                  <CustomImage
                    source={images.heartpatient}
                    resizeMode="contain"
                    height={wp(6)}
                    width={wp(6)}
                  />
                  <BlankSpace width={wp(1.5)} />
                  <View>
                    <CustomText
                      text={'3.5K+'}
                      fontFamily={FontsVariant.FigtreeSemiBold}
                      fontSize={textSize.small_2xl}
                      color={Colors.secondary_006}
                    />
                    <CustomText
                      text={'Patients'}
                      fontFamily={FontsVariant.FigtreeRegular}
                      fontSize={textSize.small_2x}
                      color={Colors.secondary_004}
                    />
                  </View>
                </View>

                <View
                  style={{
                    flexDirection: 'row',
                    marginTop: hp(3),
                    marginRight: wp(6),
                  }}>
                  <CustomImage
                    source={images.thumbsup}
                    resizeMode="contain"
                    height={wp(6)}
                    width={wp(6)}
                  />
                  <BlankSpace width={wp(1.5)} />
                  <View>
                    <CustomText
                      text={'2.5K+'}
                      fontFamily={FontsVariant.FigtreeSemiBold}
                      fontSize={textSize.small_2xl}
                      color={Colors.secondary_006}
                    />
                    <CustomText
                      text={'Reviews'}
                      fontFamily={FontsVariant.FigtreeRegular}
                      fontSize={textSize.small_2x}
                      color={Colors.secondary_004}
                    />
                  </View>
                </View>
              </View>
            </View>
          </BlurView>
        </View>

        <TouchableOpacity
          onPress={() => nav.goBack()}
          style={{
            borderRadius: wp(11) / 2,
            height: wp(11),
            width: wp(11),
            alignItems: 'center',
            justifyContent: 'center',
            position: 'absolute',
            top: hp(6), // adjust for status bar
            left: wp(4),
            backgroundColor: 'white',
            zIndex: 10, // ensures it's above the image
          }}>
          <CustomImage
            source={require('../../../Assets/Images/backarrow.png')}
            height={wp(5)}
            width={wp(5)}
            resizeMode="contain"
            onPress={() => { }}
            style={{ alignSelf: 'center' }}
          />
        </TouchableOpacity>

        {/* ----rate/name----- */}

        {/* <Voie></> */}
      </View>
      <View
        style={{
          backgroundColor: '#FCFAFF',
          flex: 1,
          borderTopLeftRadius: wp(6),
          borderTopRightRadius: wp(6),
          marginTop: -hp(3),
          overflow: 'hidden',
        }}>
        <View style={{ padding: 20 }}>
          <CustomText
            text="About"
            fontSize={textSize.small_5x}
            fontFamily={FontsVariant.FigtreeMedium}
            color={Colors.secondary_006}
          />
          <BlankSpace height={hp(1)} />
          <CustomText
            text="It is a long established fact that a reader will be distracted by the readable content of a page when looking at its layout."
            fontSize={textSize.small_3x}
            fontFamily={FontsVariant.FigtreeRegular}
            color={Colors.secondary_004}
          />
          <BlankSpace height={hp(2)} />
          <View
            style={{
              backgroundColor: '#F1E9FF66',
              borderRadius: 20,
              borderColor: 'rgba(150, 103, 224, 0.31)',
              borderWidth: 1,
            }}>
            <View style={{ padding: 20 }}>
              <CustomText
                text="Gender"
                fontSize={textSize.small_3x}
                fontFamily={FontsVariant.FigtreeRegular}
                color={Colors.secondary_004}
              />
              <BlankSpace height={hp(1)} />
              <CustomText
                text="Male"
                fontSize={textSize.small_4x}
                fontFamily={FontsVariant.FigtreeMedium}
                color={Colors.secondary_006}
              />
            </View>
            <View
              style={{
                backgroundColor: Colors.secondary_023,
                height: 1,
                width: '100%',
              }}
            />
            <View style={{ padding: 20 }}>
              <CustomText
                text="Date of Birth"
                fontSize={textSize.small_3x}
                fontFamily={FontsVariant.FigtreeRegular}
                color={Colors.secondary_004}
              />
              <BlankSpace height={hp(1)} />
              <CustomText
                text="10/04/1990"
                fontSize={textSize.small_4x}
                fontFamily={FontsVariant.FigtreeMedium}
                color={Colors.secondary_006}
              />
            </View>
            <View
              style={{
                backgroundColor: Colors.secondary_023,
                height: 1,
                width: '100%',
              }}
            />
            <View style={{ padding: 20 }}>
              <CustomText
                text="Location"
                fontSize={textSize.small_3x}
                fontFamily={FontsVariant.FigtreeRegular}
                color={Colors.secondary_004}
              />
              <BlankSpace height={hp(1)} />
              <CustomText
                text="Indore, Madhya pradesh"
                fontSize={textSize.small_4x}
                fontFamily={FontsVariant.FigtreeMedium}
                color={Colors.secondary_006}
              />
            </View>
            <View
              style={{
                backgroundColor: Colors.secondary_023,
                height: 1,
                width: '100%',
              }}
            />
            <View style={{ padding: 20 }}>
              <CustomText
                text="Language"
                fontSize={textSize.small_3x}
                fontFamily={FontsVariant.FigtreeRegular}
                color={Colors.secondary_004}
              />
              <BlankSpace height={hp(1)} />
              <CustomText
                text="English"
                fontSize={textSize.small_4x}
                fontFamily={FontsVariant.FigtreeMedium}
                color={Colors.secondary_006}
              />
            </View>
          </View>
          <BlankSpace height={hp(2)} />
          {/* <CarePlans disable /> */}
          {/* <CategoryHeader
            headText={'Certifications & Qualifications'}
            hideViewAllBtn
            renderComponent={
              <Carousel
                data={[1, 3, 4, 5]}
                renderItem={({item}: {item: any}) => (
                  <CertificateCard cardWidth={wp(37)} item={''} />
                )}
                itemWidth={wp(37)}
              />
            }
          /> */}
        </View>
      </View>
    </ScrollView>
  );
};

export default CaregiverAboutDetails;

const makeStyles = (Colors: ColorObject, hp: any, wp: any) =>
  StyleSheet.create({
    dateTimeContainer: {
      // height: hp(7),
      backgroundColor: '#F1EAFD',
      // marginHorizontal: 15,
      borderRadius: 12,
      flexDirection: 'row',
      padding: 15,
    },
    dateRow: {
      // flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
    },
    timeRow: {
      // flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
    },
  });
