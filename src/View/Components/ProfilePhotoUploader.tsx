/* eslint-disable react/react-in-jsx-scope */
/* eslint-disable react-native/no-inline-styles */
import {
  ActivityIndicator,
  Alert,
  Platform,
  TouchableOpacity,
  View,
} from 'react-native';
import { useResponsive } from '../../Controller/Styles/useResponsive';
import { useColor } from '../../Model/Color/useColor';
import { CustomImage } from './CustomImage';
import { images } from '../../Utils/ImagePath';
import {
  CameraOptions,
  ImageLibraryOptions,
  launchCamera,
  launchImageLibrary,
} from 'react-native-image-picker';
import { permission } from '../../Utils/Permissions';
import { useCallback, useState } from 'react';
import { colorLog } from '../../Utils/colorLog';
import { errorTypes } from '../../Types/types';
import { ErrorMethods } from '../../Utils/ErrorHandler';
import { useMutation } from '@tanstack/react-query';
import { apiServices } from '../../Adapter/Axios/axiosService';
import { END_POINTS } from '../../Utils/constants';
import { useAppSelector } from '../../Adapter/Redux/Store/useAppSelector';
import { UserType } from '../../Types/AuthTypes';
import { useTranslate } from '../../i18n/useTranslate';
import { lngKey } from '../../i18n/lngKey';
import { getResponsiveValue } from '../../Controller/Styles/useResponsive';

const ProfilePhotoUploader = ({
  returnUploadedURL,
}: {
  returnUploadedURL: (url: string) => void;
}) => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { translate } = useTranslate();

  //Redux
  const userDetails: UserType = useAppSelector(state => state.AuthSlice.USER);
  const token = useAppSelector(state => state.AuthSlice.TOKEN);

  const [image, setImages] = useState<any>(
    userDetails?.profile_picture_url != ''
      ? { uri: userDetails?.profile_picture_url }
      : images.emptyProfile,
  );

  const openImagePicker = () => {
    const buttons = Platform.select({
      ios: [
        {
          text: translate(lngKey.TakePhoto),
          onPress: onCameraPress,
        },
        {
          text: translate(lngKey.ChooseFromGallery),
          onPress: onImageGalleryClick,
        },
        {
          text: translate(lngKey.Cancel),
          style: 'cancel',
        },
      ],
      android: [
        {
          text: translate(lngKey.Cancel),
          style: 'cancel',
        },
        {
          text: translate(lngKey.ChooseFromGallery),
          onPress: onImageGalleryClick,
        },
        {
          text: translate(lngKey.TakePhoto),
          onPress: onCameraPress,
        },
      ],
    });

    Alert.alert(
      translate(lngKey.SelectPhoto),
      '',
      buttons,
      { cancelable: true },
    );
  };

  const onImageGalleryClick = useCallback(async () => {
    if (Platform.OS === 'android') {
      const isGalleryPermitted = await permission.getGalleryPermission();

      console.log('isGalleryPermitted', isGalleryPermitted);

      if (!isGalleryPermitted) return;
      setTimeout(() => {
        const options = {
          selectionLimit: 1,
          mediaType: 'photo',
          includeBase64: false,
        };

        launchImageLibrary(
          {
            selectionLimit: 1,
            mediaType: 'photo',
            includeBase64: false,
            maxWidth: 2000,
            maxHeight: 2000,
            quality: 0.5,
          },
          res => {
            if (res.didCancel) {

            } else if (res.errorCode) {
              console.log('ImagePickerError: ', res.errorMessage);
            } else {
              console.log('onImageGalleryClick', options, res);
              doApiCall(res?.assets?.[0]);
            }
          },
        );
      }, 200);
    } else if (Platform.OS === 'ios') {
      setTimeout(() => {
        const options = {
          selectionLimit: 1,
          mediaType: 'photo',
          includeBase64: false,
        };

        launchImageLibrary(
          {
            selectionLimit: 1,
            mediaType: 'photo',
            includeBase64: false,
            maxWidth: 2000,
            maxHeight: 2000,
            quality: 0.5,
          },
          res => {
            if (res.didCancel) {

            } else if (res.errorCode) {
              console.log('ImagePickerError: ', res.errorMessage);
            } else {
              console.log('onImageGalleryClick', options, res);
              doApiCall(res?.assets?.[0]);
            }
          },
        );
      }, 200);
    }
  }, []);

  const onCameraPress = useCallback(async () => {
    const isCameraPermistted = await permission.getCameraPermission();

    if (!isCameraPermistted) return;

    setTimeout(() => {
      const options = {
        saveToPhotos: false,
        mediaType: 'photo',
        includeBase64: false,
      };

      launchCamera(options, res => {
        if (res.didCancel) {

        } else if (res.errorCode) {
          console.log('ImagePicker Error: ', res.errorMessage);
        } else {
          console.log('onCameraPress', options, res);
          doApiCall(res?.assets?.[0]);
          //   setImages({uri: res?.assets?.[0]?.uri});
        }
      });
    }, 200);
  }, []);

  const doApiCall = (data: any) => {
    const formData = new FormData();

    formData.append(`file`, {
      uri: data.uri,
      name: data.fileName || 'profile_img.jpg',
      type: data.type,
    });

    mutate({ body: formData, token: token });
  };

  const { mutate, isPending } = useMutation({
    mutationKey: [END_POINTS.FILE_UPLOAD],
    mutationFn: async ({
      body,
      token,
    }: {
      body: any;
      token: string;
    }): Promise<any> => {
      return await apiServices.postCall(
        END_POINTS.FILE_UPLOAD,
        body,
        {},
        {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      );
    },
    onSuccess: (data: any) => {
      colorLog.green(data.data);
      setImages({ uri: data.data?.image_url });
      returnUploadedURL(data.data?.image_url);
    },
    onError: (error: errorTypes) => {
      ErrorMethods.errorHandler(error);
    },
  });

  return (
    <View
      style={{
        backgroundColor: Colors.secondary_001,
        borderRadius: getResponsiveValue(wp(50), wp(50), wp(50), wp(50)),
        height: getResponsiveValue(wp(35), wp(35), wp(35), wp(21)),
        width: getResponsiveValue(wp(35), wp(35), wp(35), wp(21)),

        alignSelf: 'center',
        borderWidth: getResponsiveValue(wp(0.2), wp(0.2), wp(0.2), wp(0.2)),
        borderColor: Colors.default_001,
        justifyContent: 'center',
        alignItems: 'center',
      }}>
      <CustomImage
        source={image}
        height={getResponsiveValue(wp(32), wp(32), wp(32), wp(20))}
        width={getResponsiveValue(wp(32), wp(32), wp(32), wp(20))}
        style={{
          borderRadius: wp(50),
          resizeMode: 'contain',
        }}
      />
      {isPending && (
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'rgba(255, 255, 255, 0.6)', // optional: semi-transparent background
            borderRadius: wp(50),
          }}>
          <ActivityIndicator size="large" color={Colors.default_001} />
        </View>
      )}
      <TouchableOpacity
        style={{
          backgroundColor: Colors.default_001,
          borderRadius: wp(50),
          height: getResponsiveValue(wp(10), wp(10), wp(10), wp(5)),
          width: getResponsiveValue(wp(10), wp(10), wp(10), wp(5)),
          borderWidth: getResponsiveValue(wp(0.5), wp(0.5), wp(0.5), wp(0.4)),
          borderColor: Colors.secondary_001,
          justifyContent: 'center',
          alignItems: 'center',
          position: 'absolute',
          bottom: 0,
          right: 0,
        }}
        onPress={openImagePicker}>
        <CustomImage source={images.camera}
          height={getResponsiveValue(wp(5), wp(5), wp(5), wp(2.5))}
          width={getResponsiveValue(wp(5), wp(5), wp(5), wp(2.5))} />
      </TouchableOpacity>
    </View>
  );
};

export default ProfilePhotoUploader;
