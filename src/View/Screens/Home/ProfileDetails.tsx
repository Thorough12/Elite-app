import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useState} from 'react';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {SizeType, useSize} from '../../../Utils/useSize';
import Background from '../../Components/Background';
import CommonHeader from '../../Components/CommonHeader';
import {BlankSpace} from '../../Components/BlankSpace';
import {CustomText} from '../../Components/CustomText';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {textSize} from '../../../Utils/textSize';
import {CustomImage} from '../../Components/CustomImage';
import {images} from '../../../Utils/ImagePath';
import {Button, ButtonVariant} from '../../Components/Button';
import RBSheetWraper from '../../../Adapter/BottomSheet/RBSheetWraper';
import {useAppSelector} from '../../../Adapter/Redux/Store/useAppSelector';
import {useMutation} from '@tanstack/react-query';
import {END_POINTS} from '../../../Utils/constants';
import {apiServices} from '../../../Adapter/Axios/axiosService';
import {ToastMessage} from '../../../Adapter/Alert/ToastMessage';
import {useAppDispatch} from '../../../Adapter/Redux/Store/useAppDispatch';
import {logout} from '../../../Model/Auth/authSlice';
import {CommonActions} from '@react-navigation/native';
import {errorTypes} from '../../../Model/Types/types';
import {ErrorMethods} from '../../../Utils/ErrorHandler';
import {
  launchImageLibrary,
  ImageLibraryOptions,
  launchCamera,
  ImagePickerResponse,
  CameraOptions,
} from 'react-native-image-picker';

type ProfileDetailsforCareGiver = {
  isCareGiver?: boolean;
};

type Props = NativeStackScreenProps<ScreenParamList, Screens.ProfileDetails>;
const ProfileDetails = ({
  navigation,
  isCareGiver,
}: ProfileDetailsforCareGiver) => {
  const {wp, hp} = useResponsive();
  const [showProfileDelete, setShowProfileDelete] = useState<boolean>(false);
  const Colors = useColor();

  const {getSize} = useSize();
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const dispatch = useAppDispatch();
  const sessionId = useAppSelector(state => state.AuthSlice.SESSION_ID);
  const styles = StyleSheet.create({
    profileImageMainView: {
      backgroundColor: Colors.secondary_001,
      borderRadius: wp(50),
      height: wp(35),
      width: wp(35),
      bottom: hp(9.5),
      alignSelf: 'center',
      borderWidth: wp(0.2),
      borderColor: Colors.default_001,
      justifyContent: 'center',
      alignItems: 'center',
    },
    img: {
      borderRadius: wp(50),
      resizeMode: 'contain',
    },
    cameraView: {
      backgroundColor: Colors.default_001,
      borderRadius: wp(50),
      height: wp(10),
      width: wp(10),
      borderWidth: wp(0.5),
      borderColor: Colors.secondary_001,
      justifyContent: 'center',
      alignItems: 'center',
      position: 'absolute',
      bottom: 0,
      right: 0,
    },
  });

  const handleImagePickerResponse = (response: ImagePickerResponse) => {
    if (response.didCancel) {
      console.log('User cancelled image picker');
    } else if (response.errorCode) {
      console.log('ImagePicker Error: ', response.errorMessage);
      ToastMessage.TOAST_LONG_BOTTOM(
        `Image picker error: ${response.errorMessage}`,
      );
    } else if (response.assets && response.assets.length > 0) {
      const selectedImage = response.assets[0];
      setProfileImage(selectedImage.uri || null);
    }
  };

  const openImagePicker = () => {
    Alert.alert(
      'Select Photo',
      'Choose an option to add your profile photo',
      [
        {
          text: 'Take Photo',
          onPress: () => {
            const cameraOptions: CameraOptions = {
              // Use CameraOptions here
              mediaType: 'photo',
              maxWidth: 500,
              maxHeight: 500,
              quality: 0.8,
              saveToPhotos: false, // Set to true if you want the photo saved to gallery
            };
            launchCamera(cameraOptions, handleImagePickerResponse);
          },
        },
        {
          text: 'Choose from Gallery',
          onPress: () => {
            const galleryOptions: ImageLibraryOptions = {
              // Use ImageLibraryOptions here
              mediaType: 'photo',
              maxWidth: 500,
              maxHeight: 500,
              quality: 0.8,
            };
            launchImageLibrary(galleryOptions, handleImagePickerResponse);
          },
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ],
      {cancelable: true}, // Allows dismissing the alert by tapping outside
    );
  };

  const onDeleteClick = () => {
    console.log('Delete called successfully');
    mutateDelete();
  };

  // Delete account api call

  // ------------------here reapeatedly api calling undefined
  // const {mutate: mutateDelete, isPending: isPendingDelete} = useMutation({
  //   mutationKey: [END_POINTS.DELETE_ACCOUNT], // This is '/profile/delete-account'
  //   mutationFn: async () => {
  //     // **CRITICAL CHANGE:** Remove the sessionId?.id from the URL string.
  //     // The API endpoint is fixed at '/profile/delete-account'.
  //     // The user to be deleted should be identified by the backend via the authentication token.
  //     return await apiServices.deleteCall(
  //       END_POINTS.DELETE_ACCOUNT, // Directly use the defined endpoint without appending an ID
  //       {}, // No request body needed, ID comes from auth header
  //     );
  //   },
  //   onSuccess: (data: any) => {
  //     // console.log(data?.message);

  //     dispatch(logout());
  //     ToastMessage.TOAST_LONG_BOTTOM(data?.message);
  //     navigation.dispatch(
  //       CommonActions.reset({
  //         index: 1,
  //         routes: [{name: Screens.SignUp}],
  //       }),
  //     );
  //   },
  //   onError: (error: errorTypes) => {
  //     console.error('Error deleting account:', error); // Log the full error for debugging
  //     ErrorMethods.errorHandler(error);
  //   },
  // });

  // ---------here invalid endpoint------------------
  const {mutate: mutateDelete, isPending: isPendingDelete} = useMutation({
    mutationKey: [END_POINTS.DELETE_ACCOUNT],
    mutationFn: async () => {
      return await apiServices.deleteCall(
        `/profile/delete-account${sessionId?.user?.id}`,
        {},
      );
    },
    onSuccess: (data: any) => {
      console.log(data?.message);
      ToastMessage.TOAST_LONG_BOTTOM(data?.message);
      dispatch(logout());
      navigation.dispatch(
        CommonActions.reset({
          index: 1,
          routes: [{name: Screens.SignUp}],
        }),
      );
    },
    onError: (error: errorTypes) => {
      ErrorMethods.errorHandler(error);
    },
  });

  const renderHeader = () => {
    return (
      <CommonHeader
        title={'Profile'}
        isBack={true}
        isEdit={true}
        onEditPress={() => navigation.navigate(Screens.EditProfile)}
      />
    );
  };

  const renderProfileBodySection = () => {
    return (
      <>
        <View
          style={{
            backgroundColor: Colors.default_001,
            borderRadius: wp(5),
            height: isCareGiver ? wp(65) : wp(55),
            width: wp(90),
            alignSelf: 'center',
          }}>
          <View style={styles.profileImageMainView}>
            <CustomImage
              source={profileImage ? {uri: profileImage} : images.staticuser4}
              height={wp(32)}
              width={wp(32)}
              style={styles.img}
            />
            <TouchableOpacity
              style={styles.cameraView}
              onPress={openImagePicker}>
              <CustomImage
                source={images.camera}
                height={wp(5)}
                width={wp(5)}
              />
            </TouchableOpacity>
          </View>
          <CustomText
            text={sessionId.full_name}
            fontFamily={FontsVariant.FigtreeBold}
            fontSize={textSize.medium_3x}
            color={Colors.secondary_001}
            style={{textAlign: 'center', bottom: hp(6)}}
          />

          {/* ---------view for caregiver-------- */}

          {isCareGiver ? (
            <View>
              <CustomText
                text={'Register pin'}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_1x}
                color={Colors.secondary_001}
                style={{textAlign: 'center', bottom: hp(5)}}
              />
              <View
                style={{
                  width: wp(20),
                  backgroundColor: '#8157C3',
                  height: wp(10),
                  alignItems: 'center',
                  justifyContent: 'center',
                  bottom: hp(4),
                  alignSelf: 'center',
                  borderRadius: wp(3),
                  borderWidth: wp(0.8),
                  borderColor: '#BB92FBE5',
                }}>
                <CustomText
                  text={'508621'}
                  fontFamily={FontsVariant.FigtreeSemiBold}
                  fontSize={textSize.small_3x}
                  color={Colors.secondary_001}
                />
              </View>
              <BlankSpace height={hp(2)} />
            </View>
          ) : (
            <View
              style={{
                borderColor: Colors.secondary_020,
                borderWidth: wp(0.3),
                backgroundColor: Colors.secondary_019,
                height: wp(12),
                width: wp(60),
                borderRadius: wp(8),
                alignSelf: 'center',
                bottom: hp(4),
                flexDirection: 'row',
                alignItems: 'center',
              }}>
              <View
                style={{
                  borderRadius: wp(50),
                  backgroundColor: Colors.secondary_021,
                  height: wp(10),
                  width: wp(10),
                  alignItems: 'center',
                  justifyContent: 'center',
                  // top: hp(0.3),
                  marginLeft: wp(1),
                }}>
                <CustomImage
                  source={images.email}
                  resizeMode="contain"
                  height={wp(5)}
                  width={wp(5)}
                />
              </View>
              <BlankSpace width={wp(5)} />
              <CustomText
                text={sessionId.email}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_4x}
                color={Colors.secondary_001}
              />
            </View>
          )}
        </View>
      </>
    );
  };
  const renderProfileDetailsSection = () => {
    return (
      <>
        <View
          style={{
            backgroundColor: Colors.secondary_007,
            width: wp(90),
            height: wp(125),
            borderRadius: wp(5),
            borderWidth: wp(0.3),
            borderColor: Colors.secondary_022,
            alignSelf: 'center',
          }}>
          <View style={{paddingHorizontal: wp(5), marginTop: hp(2)}}>
            <CustomText
              text={'Gender'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
            />
            <BlankSpace height={hp(1.5)} />
            <CustomText
              text={'Female'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
            />
          </View>
          <BlankSpace height={hp(2)} />
          <BlankSpace
            height={wp(0.3)}
            backgroundColor={Colors.secondary_018}
            width={wp(89.4)}
          />

          <View style={{paddingHorizontal: wp(5), marginTop: hp(2)}}>
            <CustomText
              text={'Date of Birth'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
            />
            <BlankSpace height={hp(1.5)} />
            <CustomText
              text={'28/01/2002'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
            />
          </View>
          <BlankSpace height={hp(2)} />
          <BlankSpace
            height={wp(0.3)}
            backgroundColor={Colors.secondary_018}
            width={wp(89.4)}
          />
          <View style={{paddingHorizontal: wp(5), marginTop: hp(2)}}>
            <CustomText
              text={'Location'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
            />
            <BlankSpace height={hp(1.5)} />
            <CustomText
              text={sessionId.city}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
            />
          </View>
          <BlankSpace height={hp(2)} />
          <BlankSpace
            height={wp(0.3)}
            backgroundColor={Colors.secondary_018}
            width={wp(89.4)}
          />
          <View style={{paddingHorizontal: wp(5), marginTop: hp(2)}}>
            <CustomText
              text={'Primary Language'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
            />
            <BlankSpace height={hp(1.5)} />
            <CustomText
              text={'English'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
            />
          </View>
          <BlankSpace height={hp(2)} />
          <BlankSpace
            height={wp(0.3)}
            backgroundColor={Colors.secondary_018}
            width={wp(89.4)}
          />
          <View style={{paddingHorizontal: wp(5), marginTop: hp(2)}}>
            <CustomText
              text={'Medical conditions'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
            />
            <BlankSpace height={hp(1.5)} />
            <CustomText
              text={'None listed'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
            />
          </View>
          <BlankSpace height={hp(2)} />
          <BlankSpace
            height={wp(0.3)}
            backgroundColor={Colors.secondary_018}
            width={wp(89.4)}
          />
          <View style={{paddingHorizontal: wp(5), marginTop: hp(2)}}>
            <CustomText
              text={'Medical Notes'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
            />
            <BlankSpace height={hp(1.5)} />
            <CustomText
              text={'None listed'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
            />
          </View>
        </View>
      </>
    );
  };

  const renderCareGiverProfileDetailsSection = () => {
    return (
      <>
        <View
          style={{
            backgroundColor: Colors.secondary_007,
            width: wp(90),
            height: wp(230),
            borderRadius: wp(5),
            borderWidth: wp(0.3),
            borderColor: Colors.secondary_022,
            alignSelf: 'center',
          }}>
          <View style={{paddingHorizontal: wp(5), marginTop: hp(1.5)}}>
            <CustomText
              text={'Personal Information'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_3x}
              color={Colors.secondary_003}
            />
          </View>
          <View style={{paddingHorizontal: wp(5), marginTop: hp(2)}}>
            <CustomText
              text={'Date of Birth'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
            />
            <BlankSpace height={hp(1.5)} />
            <CustomText
              text={'10/04/1990'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
            />
          </View>
          <BlankSpace height={hp(2)} />
          <BlankSpace
            height={wp(0.3)}
            backgroundColor={Colors.secondary_018}
            width={wp(89.4)}
          />

          <View style={{paddingHorizontal: wp(5), marginTop: hp(2)}}>
            <CustomText
              text={'Home address'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
            />
            <BlankSpace height={hp(1.5)} />
            <CustomText
              text={'Indore, Madhya pradesh'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
            />
          </View>
          <BlankSpace height={hp(2)} />
          <BlankSpace
            height={wp(0.3)}
            backgroundColor={Colors.secondary_018}
            width={wp(89.4)}
          />
          <View style={{paddingHorizontal: wp(5), marginTop: hp(2)}}>
            <CustomText
              text={'Emmergency contact name '}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
            />
            <BlankSpace height={hp(1.5)} />
            <CustomText
              text={'Mohny John'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
            />
          </View>
          <BlankSpace height={hp(2)} />
          <BlankSpace
            height={wp(0.3)}
            backgroundColor={Colors.secondary_018}
            width={wp(89.4)}
          />
          <View style={{paddingHorizontal: wp(5), marginTop: hp(2)}}>
            <CustomText
              text={'Emmergency phone no.'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
            />
            <BlankSpace height={hp(1.5)} />
            <CustomText
              text={'2654125987'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
            />
          </View>
          <BlankSpace height={hp(2)} />
          <BlankSpace
            height={wp(0.3)}
            backgroundColor={Colors.secondary_018}
            width={wp(89.4)}
          />
          <View style={{paddingHorizontal: wp(5), marginTop: hp(2)}}>
            <CustomText
              text={'Employment Status'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
            />
            <BlankSpace height={hp(1.5)} />
            <CustomText
              text={'Active'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
            />
          </View>
          <BlankSpace height={hp(2)} />
          <BlankSpace
            height={wp(0.3)}
            backgroundColor={Colors.secondary_018}
            width={wp(89.4)}
          />
          <View style={{paddingHorizontal: wp(5), marginTop: hp(2)}}>
            <CustomText
              text={'Years of relevant experience'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
            />
            <BlankSpace height={hp(1.5)} />
            <CustomText
              text={'5 Years'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
            />
          </View>
          <BlankSpace height={hp(1.5)} />
          <BlankSpace
            height={wp(0.3)}
            backgroundColor={Colors.secondary_018}
            width={wp(89.4)}
          />
          <View style={{paddingHorizontal: wp(5), marginTop: hp(2)}}>
            <CustomText
              text={'License Type'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
            />
            <BlankSpace height={hp(1.5)} />
            <CustomText
              text={'PCA'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
            />
          </View>
          <BlankSpace height={hp(2)} />
          <BlankSpace
            height={wp(0.3)}
            backgroundColor={Colors.secondary_018}
            width={wp(89.4)}
          />
          <View style={{paddingHorizontal: wp(5), marginTop: hp(2)}}>
            <CustomText
              text={'License number'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
            />
            <BlankSpace height={hp(1.5)} />
            <CustomText
              text={'5421#854'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
            />
          </View>
          <BlankSpace height={hp(2)} />
          <BlankSpace
            height={wp(0.3)}
            backgroundColor={Colors.secondary_018}
            width={wp(89.4)}
          />
          <View style={{paddingHorizontal: wp(5), marginTop: hp(2)}}>
            <CustomText
              text={'Employee ID'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
            />
            <BlankSpace height={hp(1.5)} />
            <CustomText
              text={'5421#854'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
            />
          </View>
          <BlankSpace height={hp(2)} />
          <BlankSpace
            height={wp(0.3)}
            backgroundColor={Colors.secondary_018}
            width={wp(89.4)}
          />
          <View style={{paddingHorizontal: wp(5), marginTop: hp(2)}}>
            <CustomText
              text={'Role'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
            />
            <BlankSpace height={hp(1.5)} />
            <CustomText
              text={'Home Health Aides'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
            />
          </View>
          <BlankSpace height={hp(2)} />
          <BlankSpace
            height={wp(0.3)}
            backgroundColor={Colors.secondary_018}
            width={wp(89.4)}
          />
          <View style={{paddingHorizontal: wp(5), marginTop: hp(2)}}>
            <CustomText
              text={'Social Security No.'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
            />
            <BlankSpace height={hp(1)} />
            <CustomText
              text={'52165'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
            />
          </View>
        </View>
      </>
    );
  };

  const renderButton = () => {
    return (
      <>
        <View
          style={{position: 'absolute', bottom: hp(1), alignSelf: 'center'}}>
          <Button
            titleSize={getSize(SizeType.small_4x)}
            height={hp(6.9)}
            width={wp(90)}
            title={'Delete Account'}
            onPress={() => setShowProfileDelete(true)}
            variant={ButtonVariant.defaultBackground}
          />
        </View>
      </>
    );
  };

  return (
    <Background isFullWidthEnabled={true}>
      {renderHeader()}
      <BlankSpace height={hp(15)} />
      {renderProfileBodySection()}
      <BlankSpace height={hp(2.5)} />
      <ScrollView
        contentContainerStyle={{paddingHorizontal: wp(5)}}
        showsVerticalScrollIndicator={false}>
        {isCareGiver
          ? renderCareGiverProfileDetailsSection()
          : renderProfileDetailsSection()}
        <BlankSpace height={hp(11)} />
        {renderButton()}
      </ScrollView>

      <RBSheetWraper
        height={hp(30)}
        visible={showProfileDelete}
        onClose={() => setShowProfileDelete(false)}>
        <View>
          <TouchableOpacity
            onPress={() => setShowProfileDelete(false)}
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
              backgroundColor: '#E34F3533',
              height: wp(20),
              width: wp(20),
              alignSelf: 'center',
              marginTop: hp(2),
              borderRadius: wp(50),
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <View
              style={{
                width: wp(15),
                height: wp(15),
                borderRadius: wp(9),
                backgroundColor: '#E34F35',
                justifyContent: 'center',
                alignItems: 'center',
                marginTop: hp(2),
                bottom: hp(1),
              }}>
              <CustomImage
                source={images.trashbin}
                resizeMode="contain"
                width={wp(8)}
                height={wp(8)}
              />
            </View>
          </View>
          <CustomText
            text={'Delete Account'}
            fontSize={textSize.medium_3x}
            color={'black'}
            fontFamily={FontsVariant.FigtreeSemiBold}
            style={{marginTop: hp(2), textAlign: 'center'}}
          />
          <BlankSpace height={hp(1)} />
          <CustomText
            text={'Do you want to delete?'}
            fontSize={textSize.small_3x}
            color={Colors.secondary_004}
            fontFamily={FontsVariant.FigtreeRegular}
            style={{textAlign: 'center'}}
          />

          <View
            style={{
              flexDirection: 'row',
              alignSelf: 'center',
              // alignItems/:'center',
              // justifyContent: 'space-evenly',
              gap: wp(3),
              marginTop: hp(3),
            }}>
            <Button
              title={'Yes'}
              isButtonLoading={isPendingDelete}
              width={wp(35)}
              height={hp(6)}
              variant={ButtonVariant.deleteBackground}
              onPress={() => onDeleteClick()}
              titleSize={getSize(SizeType.small_4x)}
            />
            <Button
              title={'No'}
              width={wp(35)}
              height={hp(6)}
              variant={ButtonVariant.defaultBackground}
              onPress={() => setShowProfileDelete(false)}
              titleSize={getSize(SizeType.small_4x)}
            />
          </View>
        </View>
      </RBSheetWraper>
    </Background>
  );
};

export default ProfileDetails;
