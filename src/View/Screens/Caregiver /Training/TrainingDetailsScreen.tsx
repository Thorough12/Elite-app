import React, { useEffect, useState } from 'react';
import { View, ScrollView, FlatList, TouchableOpacity } from 'react-native';
import VideoPlayer from '../../../Components/Caregiver/VideoPlayer';
import { CustomText } from '../../../Components/CustomText';
import { textSize } from '../../../../Utils/textSize';
import { FontsVariant } from '../../../../Utils/fontsVariant';
import { useColor } from '../../../../Model/Color/useColor';
import { CustomImage } from '../../../Components/CustomImage';
import { useResponsive } from '../../../../Controller/Styles/useResponsive';
import { BlankSpace } from '../../../Components/BlankSpace';
import ContentPlayCard from '../../../Components/Caregiver/ContentPlayCard';
import CategoryHeader from '../../../Components/CategoryHeader';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NavigationProp } from '../../../../Types/CommonTypes';
import { useEndVideo, useGetCourseDetails, useStartVideo } from '../../../../Utils/apiTrainingMethods';
import { useAppSelector } from '../../../../Adapter/Redux/Store/useAppSelector';
import { useAppDispatch } from '../../../../Adapter/Redux/Store/useAppDispatch';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenParamList, Screens } from '../../../../Adapter/Navigation/screenTypes';
import { colorLog } from '../../../../Utils/colorLog';
import { setCurrentVideo } from '../../../../Model/TrainingModule/trainingSlice';
import { Video, VideoStatus } from '../../../../Types/TrainingType';

type Props = NativeStackScreenProps<ScreenParamList, Screens.TrainingDetailsScreen>;
const TrainingDetailsScreen = ({ navigation, route }: Props): JSX.Element => {
  const Colors = useColor();
  const { wp, hp } = useResponsive();
  const dispatch = useAppDispatch();
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  // const navigation = useNavigation<NavigationProp>();
  const accessToken = useAppSelector((state) => state.AuthSlice.accessToken);
  const courseId = route.params.courseId;
  const courseDetails = useAppSelector((state) => state.TrainingSlice.courseDetails);
  const currentVideo = useAppSelector((state) => state.TrainingSlice.currentVideo);

  const { fetchCourseDetails, pendingCourseDetails } = useGetCourseDetails(accessToken, courseId);
  const { startVideoWatch, isStartingVideo } = useStartVideo(accessToken, currentVideo?.id);
  const { endVideoWatch, isEndingVideo } = useEndVideo(accessToken, currentVideo?.id);
  useEffect(() => {
    colorLog.green(courseId);
    // return
    fetchCourseDetails();
  }, []);

  // Effect to find and set the first 'notstarted' video
  useEffect(() => {
    if (courseDetails?.videos && courseDetails.videos.length > 0) {
      colorLog.blue('Available videos:', courseDetails.videos.map((v: Video) => ({ title: v.title, status: v.video_status })));

      // First priority: Find the first 'notstarted' video
      const firstNotStartedVideo = courseDetails.videos.find(
        (video: Video) => video.video_status === VideoStatus.NOT_STARTED
      );

      // Second priority: Find the first 'ongoing' video
      const firstOngoingVideo = courseDetails.videos.find(
        (video: Video) => video.video_status === VideoStatus.ONGOING
      );

      if (firstNotStartedVideo) {
        colorLog.green('Setting current video (NOT_STARTED):', firstNotStartedVideo.title);
        dispatch(setCurrentVideo(firstNotStartedVideo));
        startVideoWatch();
      } else if (firstOngoingVideo) {
        colorLog.green('Setting current video (ONGOING):', firstOngoingVideo.title);
        dispatch(setCurrentVideo(firstOngoingVideo));
        // startVideoWatch();
      }

      // else {
      //   colorLog.yellow('No video with status "notstarted" or "ongoing" found, using first video');
      //   // Fallback to first video if no 'notstarted' or 'ongoing' video found
      //   startVideoWatch();
      //   dispatch(setCurrentVideo(courseDetails.videos[0]));
      // }
    }
  }, [courseDetails, dispatch]);

  // Log current video changes
  useEffect(() => {
    if (currentVideo) {
      colorLog.cyan('Current video updated:', currentVideo.title);
    }
  }, [currentVideo]);

  return (
    <View style={{ flex: 1, backgroundColor: 'white' }}>

      {/* <TouchableOpacity
        style={{
          borderRadius: wp(11) / 2,
          height: wp(11),
          width: wp(11),
          alignItems: 'center',
          justifyContent: 'center',
          position: 'absolute',
          top: hp(6),
          left: wp(4),
          backgroundColor: 'rgba(255, 255, 255, 0.5)',
          zIndex: 10,
          borderWidth: 1,
          borderColor: 'rgba(255, 255, 255, 0.23)'
        }}
        activeOpacity={0.7}
        onPress={() => navigation.goBack()}>
        <CustomImage
          source={require('../../../../Assets/Images/backarrow.png')}
          height={wp(5)}
          width={wp(5)}
          resizeMode="contain"
          onPress={() => navigation.goBack()}
        />
      </TouchableOpacity> */}
      <VideoPlayer
        source={
          currentVideo?.video_url || 'https://www.w3schools.com/html/mov_bbb.mp4'
        }
        paused={!isVideoPlaying}
        onEnd={() => {
          console.log('Video ended', currentVideo?.id);
          if (currentVideo?.id) {
            endVideoWatch();
          }
        }}
      />
      <View
        style={{
          flex: 1,
          backgroundColor: 'white',
          borderTopLeftRadius: 30,
          borderTopRightRadius: 30,
          marginTop: -30,
        }}>
        <View style={{ padding: 23 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 3 }}>
              <CustomText
                text={courseDetails?.course?.course_name}
                fontSize={textSize.small_2xl}
                fontFamily={FontsVariant.FigtreeMedium}
                color={Colors.default_001}
              />
            </View>
            <View
              style={{ flex: 1, flexDirection: 'row', justifyContent: 'center' }}>
              <CustomImage
                source={require('../../../../Assets/Images/share_details.png')}
                height={wp(6)}
                width={wp(6)}
                resizeMode="contain"
                onPress={() => { }}
              />
              <BlankSpace width={wp(5)} />
              <CustomImage
                source={require('../../../../Assets/Images/bookmark.png')}
                height={wp(6)}
                width={wp(6)}
                resizeMode="contain"
                onPress={() => { }}
              />
            </View>
          </View>
          <BlankSpace height={hp(1)} />
          <CustomText
            text={courseDetails?.course?.course_description}
            fontSize={textSize.small_5x}
            fontFamily={FontsVariant.FigtreeMedium}
            color={Colors.secondary_006}
          />
          <BlankSpace height={hp(1)} />
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <CustomImage
              source={require('../../../../Assets/Images/clock_gray.png')}
              height={wp(2.5)}
              width={wp(2.5)}
              resizeMode="contain"
            // tintColor={Colors.secondary_054}
            />
            <BlankSpace width={wp(1)} />
            <CustomText
              text={courseDetails?.course?.total_duration}
              fontSize={textSize.small_2x}
              fontFamily={FontsVariant.FigtreeRegular}
              color={Colors.secondary_054}
            />
            <BlankSpace width={wp(5)} />
            <CustomImage
              source={require('../../../../Assets/Images/youtube.png')}
              height={wp(3)}
              width={wp(3)}
              resizeMode="contain"
            // tintColor={Colors.secondary_054}
            />
            <BlankSpace width={wp(1)} />
            <CustomText
              text={`${courseDetails?.course?.total_videos} Videos`}
              fontSize={textSize.small_2x}
              fontFamily={FontsVariant.FigtreeRegular}
              color={Colors.secondary_054}
            />
          </View>
        </View>

        <CategoryHeader
          topContainerStyle={{ paddingHorizontal: wp(4) }}
          headText={'Videos'}
          hideViewAllBtn
          renderComponent={
            <FlatList
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingBottom: hp(20),
              }}
              data={courseDetails?.videos}
              renderItem={({ item }) => <ContentPlayCard
                item={item}
                isPlaying={isVideoPlaying}
                onPlayPause={setIsVideoPlaying}
              />}
            />
          }
        />
      </View>

    </View>
  );
};

export default TrainingDetailsScreen;
