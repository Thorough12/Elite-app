/* eslint-disable react-native/no-inline-styles */
import { BlurView } from '@react-native-community/blur';
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  StatusBar,
  FlatList,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { getOrientationValue, getResponsiveValue, useResponsive } from '../../../Controller/Styles/useResponsive';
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
import {
  CaregiverDetailsResponse,
  Certificate,
} from '../../../Types/ClientTypes';
import { colorLog } from '../../../Utils/colorLog';
import { setTheCaregiverDetails } from '../../../Model/Client/dashboardSlice';
import PatientDetailsSkeleton from '../../../Model/Skeleton/PatientDetailsSkeleton';
import BlurWrapper from '../../../Adapter/Blur/BlurWrapper';
import { ProfileDetailsListCard } from '../../Components/ProfileDetailsListCard';
import {
  capitalizeFirstLetter,
  formatDate,
  formatDateToMMDDYYYY,
  getLanguageName,
} from '../../../Utils/utilsMethods';
import { Button, ButtonVariant } from '../../Components/Button';
import { SizeType, useSize } from '../../../Utils/useSize';
import { NavigationProp } from '../../../Types/CommonTypes';
import { Screen } from 'react-native-screens';
import { Screens } from '../../../Adapter/Navigation/screenTypes';
import { useTranslate } from '../../../i18n/useTranslate';
import { lngKey } from '../../../i18n/lngKey';
import { ImageViewModal } from '../../Components/ImageViewModal';

const CaregiverAboutDetails = () => {
  const { hp, wp } = useResponsive();
  const navigation = useNavigation<NavigationProp>();
  const Colors = useColor();
  const { translate } = useTranslate();
  const styles = makeStyles(Colors, hp, wp);
  const dispatch = useAppDispatch();
  const { getSize } = useSize();

  //State
  const [modalVisibleForImg, setModalVisibleForImg] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [certificateUrl, setCertificateUrl] = useState('');


  const access_token = useAppSelector(state => state.AuthSlice.TOKEN);
  const caregiverDetails = useAppSelector(
    state => state.DashboardSlice.CAREGIVER_DETAILS,
  );
  const caregiverId = useAppSelector(
    state => state.DashboardSlice.CAREGIVER_ID,
  );

  const { certificates, profile, user } = caregiverDetails;

  const { mutate: fetchUser, isPending } = useMutation({
    mutationKey: [END_POINTS.VIEW_CAREGIVER],
    mutationFn: async ({
      caregiverId,
      token,
    }: {
      caregiverId: string;
      token: string;
    }): Promise<CaregiverDetailsResponse> => {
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
      dispatch(setTheCaregiverDetails(data.data));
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
    return <PatientDetailsSkeleton />;
  }

  return (
    <ScrollView
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ flexGrow: 1 }}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />
      <ImageViewModal
        hideDownloadOption
        visible={modalVisibleForImg}
        donwloadFile={certificateUrl}
        imageUrl={imageUrl} onClose={() => {
          setModalVisibleForImg(false);
          setImageUrl('')
          setCertificateUrl("")
        }} />
      <View style={{ height: getResponsiveValue(hp(55), hp(55), hp(60), hp(80)), position: 'relative' }}>
        <Image
          source={
            user?.profile_picture && user?.profile_picture !== ''
              ? { uri: user?.profile_picture }
              : images.defultPlaceholder
          }
          style={{
            width: getResponsiveValue('100%', '100%', '100%', '50%'),
            height: '100%',
            resizeMode: 'cover',
            justifyContent: 'center',
            alignItems: 'center',
            alignSelf: 'center',
          }}
        />

        <BlurWrapper
          containerStyle={styles.blurWrapper}
          blurStyle={styles.blurContainer}>
          <View
            style={{
              width: '100%',
              height: getOrientationValue(hp(20), wp(20)),
              backgroundColor: 'transparent',
              justifyContent: 'center',
              alignItems: 'center',
            }}>
            <View
              style={{
                width: '100%',
                shadowColor: '#000',
                paddingTop: Platform.OS === 'android' ? hp(5) : 0,
                paddingHorizontal: wp(5),
              }}>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  paddingVertical: wp(5),
                  backgroundColor: 'rgba(255, 255, 255, 1)',
                  borderRadius: getResponsiveValue(wp(4), wp(4), wp(4), wp(3)),
                }}>
                <View
                  style={{
                    flexDirection: 'row',
                    // marginTop: getResponsiveValue(hp(3), wp(3.2), hp(3), wp(3.2)),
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
                      text={`${profile?.total_experience} years`}
                      fontFamily={FontsVariant.FigtreeSemiBold}
                      fontSize={getResponsiveValue(textSize.small_5x, textSize.small_2xl, textSize.small_2xl, textSize.small_2xl)}
                      color={Colors.secondary_006}
                    />
                    <CustomText
                      text={translate(lngKey.Experience)}
                      fontFamily={FontsVariant.FigtreeRegular}
                      fontSize={getResponsiveValue(textSize.small_2xl, textSize.extraSmall_4x, textSize.small_2x, textSize.extraSmall_4x)}
                      color={Colors.secondary_004}
                    />
                  </View>
                </View>

                <View
                  style={{
                    flexDirection: 'row',
                    // marginTop: getResponsiveValue(hp(3), wp(3.2), hp(3), wp(3.2)),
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
                      text={`${profile?.total_services}`}
                      fontFamily={FontsVariant.FigtreeSemiBold}
                      fontSize={getResponsiveValue(textSize.small_5x, textSize.small_2xl, textSize.small_2xl, textSize.small_2xl)}
                      color={Colors.secondary_006}
                    />
                    <CustomText
                      text={translate(lngKey.Patients)}
                      fontFamily={FontsVariant.FigtreeRegular}
                      fontSize={getResponsiveValue(textSize.small_2xl, textSize.extraSmall_4x, textSize.small_2x, textSize.extraSmall_4x)}
                      color={Colors.secondary_004}
                    />
                  </View>
                </View>

                <View
                  style={{
                    flexDirection: 'row',
                    // marginTop: getResponsiveValue(hp(3), wp(3.2), hp(3), wp(3.2)),
                    marginRight: wp(6),
                  }}>
                  <CustomImage
                    source={images.thumbsup}
                    resizeMode="contain"
                    height={getResponsiveValue(wp(8), wp(6), wp(6), wp(5))}
                    width={getResponsiveValue(wp(8), wp(6), wp(6), wp(5))}

                  />
                  <BlankSpace width={wp(1.5)} />
                  <View>
                    <CustomText
                      text={`${profile?.rating} ${profile?.rating > 1 ? translate(lngKey.stars) : translate(lngKey.star)}`}
                      fontFamily={FontsVariant.FigtreeSemiBold}
                      fontSize={getResponsiveValue(textSize.small_5x, textSize.small_2xl, textSize.small_2xl, textSize.small_2xl)}
                      color={Colors.secondary_006}
                    />
                    <CustomText
                      text={translate(lngKey.Rating)}
                      fontFamily={FontsVariant.FigtreeRegular}
                      fontSize={getResponsiveValue(textSize.small_2xl, textSize.extraSmall_4x, textSize.small_2x, textSize.extraSmall_4x)}
                      color={Colors.secondary_004}
                    />
                  </View>
                </View>
              </View>
            </View>
          </View>

        </BlurWrapper>

        <View
          style={{
            position: 'absolute',
            top: getResponsiveValue(hp(4.5), wp(6), hp(3), wp(3)), // adjust for status bar
            left: getResponsiveValue(wp(4), hp(4), wp(2), hp(2)),
            zIndex: 10, // ensures it's above the image
          }}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={{
              borderRadius: wp(11) / 2,
              height: getOrientationValue(wp(11), hp(11)),
              width: getOrientationValue(wp(11), hp(11)),
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'white',
            }}>
            <CustomImage
              source={require('../../../Assets/Images/backarrow.png')}
              height={getOrientationValue(wp(5), hp(5))}
              width={getOrientationValue(wp(5), hp(5))}
              resizeMode="contain"
              onPress={() => navigation.goBack()}
              style={{ alignSelf: 'center' }}
            />
          </TouchableOpacity>

          {/* <BlankSpace height={getResponsiveValue(hp(0), hp(0), hp(0), hp(5))} /> */}
          <View style={{ paddingTop: getResponsiveValue(hp(5), wp(1), hp(5), wp(4)) }}>
            <View
              style={{
                // marginLeft: wp(9),
                backgroundColor: Colors.secondary_001,
                borderRadius: wp(4),
                width: getOrientationValue(wp(13), hp(13)),
                height: getOrientationValue(wp(8), hp(8)),
                // paddingHorizontal: wp(2),
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                // marginBottom: wp(4)
              }}>
              <Image
                source={images.ratestar}
                style={{
                  width: getOrientationValue(wp(3.5), hp(3.5)),
                  height: getOrientationValue(wp(3.5), hp(3.5)),
                  marginRight: getOrientationValue(wp(1), hp(1)),
                }}
                resizeMode="contain"
              />
              <Text
                style={{
                  color: Colors.secondary_006,
                  fontFamily: FontsVariant.FigtreeRegular,
                  fontSize: getResponsiveValue(textSize.small_2x, textSize.small_3x, textSize.medium_4x, textSize.medium_4x),
                }}>
                {profile?.rating || '0'}
              </Text>
            </View>
            <BlankSpace height={hp(0.5)} />
            <CustomText
              text={user?.full_name}
              fontSize={getResponsiveValue(textSize.medium_3x, textSize.medium_1x, textSize.medium_2x, textSize.small_5x)}
              fontFamily={FontsVariant.FigtreeBold}
              color={Colors.secondary_006}
            />

          </View>
        </View>
      </View>

      {/* About Section */}
      <View
        style={{
          backgroundColor: '#FCFAFF',
          flex: 1,
          borderTopLeftRadius: getResponsiveValue(wp(6), wp(3), wp(6), wp(4)),
          borderTopRightRadius: getResponsiveValue(wp(6), wp(3), wp(6), wp(4)),
          // marginTop: getResponsiveValue(hp(3), wp(3), hp(3), wp(3)),
          overflow: 'hidden',
          bottom: hp(2)
        }}>
        <View style={{ padding: 20 }}>
          <CustomText
            text={translate(lngKey.About)}
            fontSize={getResponsiveValue(textSize.small_5x, textSize.small_5x, textSize.small_5x, textSize.small_3xl)}
            fontFamily={FontsVariant.FigtreeMedium}
            color={Colors.secondary_006}
          />
          <BlankSpace height={hp(1)} />
          <CustomText
            text={user?.user_description || ''}
            fontSize={getResponsiveValue(textSize.small_3x, textSize.small_3x, textSize.small_2x, textSize.small_1x)}
            fontFamily={FontsVariant.FigtreeRegular}
            color={Colors.secondary_004}
          />
          <BlankSpace height={hp(2)} />
          <View style={styles.infoBox}>
            <ProfileDetailsListCard
              heading={translate(lngKey.Gender)}
              details={user?.gender ? capitalizeFirstLetter(user?.gender) : translate(lngKey.NoDataFound)}
            />
            <ProfileDetailsListCard
              heading={translate(lngKey.DOB)}
              details={profile?.date_of_birth ? formatDateToMMDDYYYY(profile?.date_of_birth) : translate(lngKey.NoDataFound)}
            />
            <ProfileDetailsListCard
              heading={translate(lngKey.Location)}
              details={
                user
                  ? `${user.address ?? ''}`
                  : ''
              }
            />
            {user?.language !== null && user?.language !== '' && (
              <ProfileDetailsListCard
                heading={translate(lngKey.Language)}
                details={getLanguageName(user?.language)}
              />
            )}
          </View>
          <BlankSpace height={hp(2)} />

          <CustomText
            text={translate(lngKey.Services)}
            fontSize={getResponsiveValue(textSize.small_5x, textSize.small_5x, textSize.small_5x, textSize.small_3xl)}
            fontFamily={FontsVariant.FigtreeMedium}
            color={Colors.secondary_006}
          />
          <BlankSpace height={hp(1)} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: wp(2), }}>
            {profile?.services?.map(
              (service: { name: string }, index: number) => (
                <View
                  key={index}
                  style={{
                    backgroundColor: Colors.secondary_026,
                    borderWidth: wp(0.4),
                    borderColor: Colors.secondary_027,
                    borderRadius: 30,
                    paddingHorizontal: getResponsiveValue(wp(4), wp(4), wp(4), wp(2)),
                    paddingVertical: hp(0.8),
                    marginBottom: hp(1),
                  }}>
                  <CustomText
                    text={service?.name || ''}
                    fontSize={getResponsiveValue(textSize.small_3x, textSize.small_1x, textSize.small_3x, textSize.small_1x)}
                    fontFamily={FontsVariant.FigtreeRegular}
                    color={Colors.secondary_006}
                  />
                </View>
              ),
            )}
            {(!profile?.services || profile?.services?.length === 0) && (
              <View
                style={{
                  backgroundColor: Colors.secondary_026,
                  borderWidth: wp(0.4),
                  borderColor: Colors.secondary_027,
                  borderRadius: wp(5),
                  paddingHorizontal: getResponsiveValue(wp(4), wp(4), wp(4), wp(2)),
                  paddingVertical: hp(0.8),
                }}>
                <CustomText
                  text={translate(lngKey.Noservicesavailable)}
                  fontSize={getResponsiveValue(textSize.small_3x, textSize.small_1x, textSize.small_3x, textSize.small_1x)}
                  fontFamily={FontsVariant.FigtreeRegular}
                  color={Colors.secondary_006}
                />
              </View>
            )}
          </View>
          <BlankSpace height={hp(2)} />

          {/* <CarePlans disable /> */}
          {certificates?.length > 0 && (
            <CategoryHeader
              headText={translate(lngKey.CertificationsQualifications)}
              hideViewAllBtn
              renderComponent={
                <Carousel
                  data={certificates ?? []}
                  renderItem={({ item }: { item: Certificate }) => (
                    <TouchableOpacity
                      onPress={() => {
                        setModalVisibleForImg(true);
                        setImageUrl(item.certificate_url_image ?? '')
                        setCertificateUrl(item?.certificate_url_pdf ?? '')
                      }}
                    >
                      <CertificateCard cardWidth={wp(37)} item={item} />
                    </TouchableOpacity>
                  )}
                  itemWidth={wp(37)}
                />
              }
            />
          )}
          <BlankSpace height={hp(2)} />

          {/* <Button
            titleSize={getResponsiveValue(SizeType.small_4x, SizeType.small_2x, SizeType.medium_3x, SizeType.medium_4x)}
            height={getResponsiveValue(hp(6.3), hp(6.3), hp(6), hp(8))}
            width={'100%'}
            title={translate(lngKey.Chat)}
            variant={ButtonVariant.defaultBackground}
            onPress={() =>
              (navigation as any).navigate(Screens.ChatScreen, {
                roomId: '',
                otherUserId: user.id,
                otherUser: {
                  id: user.id,
                  name: user.full_name,
                  profilePhoto: user.profile_picture,
                },
              })
            }
            isButtonDisabled={false}
            isButtonLoading={false}
          /> 
          <BlankSpace height={hp(2)} />*/}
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
    blurWrapper: {
      borderRadius: 9,
      borderTopRightRadius: 30,
      borderTopLeftRadius: 30,
      overflow: 'hidden',
      flex: 1,
      height: hp(18),
      width: '100%',
      backgroundColor: 'transparent',
      position: 'absolute',
      bottom: 0,
    },
    blurContainer: {
      width: '100%',
      borderRadius: getResponsiveValue(wp(4), wp(4), wp(4), wp(3)),
    },
    infoBox: {
      backgroundColor: Colors.secondary_046,
      borderRadius: 20,
      borderColor: Colors.secondary_047,
      borderWidth: 1,
    },
  });
