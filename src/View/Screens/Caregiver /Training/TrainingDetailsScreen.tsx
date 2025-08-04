import React, {useEffect, useState} from 'react';
import {View, ScrollView, FlatList, TouchableOpacity} from 'react-native';
import VideoPlayer from '../../../Components/Caregiver/VideoPlayer';
import {CustomText} from '../../../Components/CustomText';
import {textSize} from '../../../../Utils/textSize';
import {FontsVariant} from '../../../../Utils/fontsVariant';
import {useColor} from '../../../../Model/Color/useColor';
import {CustomImage} from '../../../Components/CustomImage';
import {useResponsive} from '../../../../Controller/Styles/useResponsive';
import {BlankSpace} from '../../../Components/BlankSpace';
import ContentPlayCard from '../../../Components/Caregiver/ContentPlayCard';
import CategoryHeader from '../../../Components/CategoryHeader';
import {RouteProp, useNavigation, useRoute} from '@react-navigation/native';
import {NavigationProp} from '../../../../Types/CommonTypes';
import {
  useCreateCertificate,
  useEndVideo,
  useGetCourseDetails,
  useStartVideo,
} from '../../../../Utils/apiTrainingMethods';
import {useAppSelector} from '../../../../Adapter/Redux/Store/useAppSelector';
import {useAppDispatch} from '../../../../Adapter/Redux/Store/useAppDispatch';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../../Adapter/Navigation/screenTypes';
import {colorLog} from '../../../../Utils/colorLog';
import {
  setCurrentVideo,
  updateVideoStatus,
} from '../../../../Model/TrainingModule/trainingSlice';
import {Video, VideoStatus} from '../../../../Types/TrainingType';
import {useTranslate} from '../../../../i18n/useTranslate';
import { lngKey } from '../../../../i18n/lngKey';

type Props = NativeStackScreenProps<
  ScreenParamList,
  Screens.TrainingDetailsScreen
>;
const TrainingDetailsScreen = ({navigation, route}: Props): JSX.Element => {
  const Colors = useColor();
  const {wp, hp} = useResponsive();
  const dispatch = useAppDispatch();
  const {translate} = useTranslate();
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [hasStartedVideo, setHasStartedVideo] = useState(false);
  const [resetVideo, setResetVideo] = useState(false);
  // const navigation = useNavigation<NavigationProp>();
  const accessToken = useAppSelector(state => state.AuthSlice.TOKEN);
  const courseId = route.params.courseId;
  const courseDetails = useAppSelector(
    state => state.TrainingSlice.courseDetails,
  );
  const currentVideo = useAppSelector(
    state => state.TrainingSlice.currentVideo,
  );

  const {fetchCourseDetails, pendingCourseDetails} = useGetCourseDetails(
    accessToken,
    courseId,
  );
  const {startVideoWatch, isStartingVideo} = useStartVideo(
    accessToken,
    currentVideo?.id,
  );
  const {endVideoWatch, isEndingVideo} = useEndVideo(
    accessToken,
    currentVideo?.id,
  );
  const {createCertificate, isCreatingCertificate} =
    useCreateCertificate(accessToken);
  useEffect(() => {
    colorLog.green(courseId);
    // return
    fetchCourseDetails();
  }, []);

  // Effect to find and set the first 'notstarted' video
  useEffect(() => {
    if (courseDetails?.videos && courseDetails.videos.length > 0) {
      colorLog.blue(
        'Available videos:',
        courseDetails.videos.map((v: Video) => ({
          title: v.title,
          status: v.video_status,
        })),
      );

      setIsVideoPlaying(false);
      setResetVideo(true);

      // Reset the reset flag after a short delay
      setTimeout(() => setResetVideo(false), 100);

      // Find the first ongoing video that comes before any not started video
      let firstOngoingBeforeNotStarted = null;
      let firstNotStartedIndex = -1;

      // First, find the index of the first NOT_STARTED video
      for (let i = 0; i < courseDetails.videos.length; i++) {
        if (courseDetails.videos[i].video_status === VideoStatus.NOT_STARTED) {
          firstNotStartedIndex = i;
          break;
        }
      }

      // If there's a NOT_STARTED video, look for ONGOING videos before it
      if (firstNotStartedIndex !== -1) {
        for (let i = 0; i < firstNotStartedIndex; i++) {
          if (courseDetails.videos[i].video_status === VideoStatus.ONGOING) {
            firstOngoingBeforeNotStarted = courseDetails.videos[i];
            break;
          }
        }
      }

      // If no ONGOING before NOT_STARTED, look for any ONGOING video
      if (!firstOngoingBeforeNotStarted) {
        firstOngoingBeforeNotStarted = courseDetails.videos.find(
          (video: Video) => video.video_status === VideoStatus.ONGOING,
        );
      }

      // Find the first NOT_STARTED video
      const firstNotStartedVideo = courseDetails.videos.find(
        (video: Video) => video.video_status === VideoStatus.NOT_STARTED,
      );

      // Priority: ONGOING before NOT_STARTED > NOT_STARTED > any ONGOING
      if (firstOngoingBeforeNotStarted) {
        colorLog.green(
          'Setting current video (ONGOING before NOT_STARTED):',
          firstOngoingBeforeNotStarted.title,
        );
        dispatch(setCurrentVideo(firstOngoingBeforeNotStarted));
        setHasStartedVideo(true);
      } else if (firstNotStartedVideo) {
        colorLog.green(
          'Setting current video (NOT_STARTED):',
          firstNotStartedVideo.title,
        );
        dispatch(setCurrentVideo(firstNotStartedVideo));
        setHasStartedVideo(false);
      }

      if (courseDetails?.videos) {
        const allVideosCompleted = courseDetails.videos.every(
          (video: Video) => video.video_status === VideoStatus.COMPLETED,
        );

        if (allVideosCompleted) {
          console.log('All videos completed, creating certificate');
          createCertificate({
            course_id: courseId,
            agency_id: courseDetails?.agency_id || '',
          });
        }
      }
    }
  }, [courseDetails, dispatch]);

  console.log('currentVideo?.video_url', currentVideo?.video_url);
  // Log current video changes
  useEffect(() => {
    if (currentVideo) {
      colorLog.cyan('Current video updated:', currentVideo.title);
    }
  }, [currentVideo]);

  return (
    <View style={{flex: 1, backgroundColor: 'white'}}>
      <TouchableOpacity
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
          borderColor: 'rgba(255, 255, 255, 0.23)',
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
      </TouchableOpacity>
      <VideoPlayer
        source={
          currentVideo?.video_url ||
          'https://www.w3schools.com/html/mov_bbb.mp4'
        }
        paused={!isVideoPlaying}
        reset={resetVideo}
        onEnd={() => {
          console.log('Video ended', currentVideo?.id);
          if (currentVideo?.id) {
            endVideoWatch();

            // Update the video status to completed in Redux
            dispatch(
              updateVideoStatus({
                videoId: currentVideo.id,
                status: VideoStatus.COMPLETED,
              }),
            );

            // Check if all videos are completed after ending this video
            if (courseDetails?.videos) {
              const allVideosCompleted = courseDetails.videos.every(
                (video: Video) =>
                  video.video_status === VideoStatus.COMPLETED ||
                  (video.id === currentVideo.id &&
                    video.video_status === VideoStatus.ONGOING),
              );

              if (allVideosCompleted) {
                console.log('All videos completed, creating certificate');
                createCertificate({
                  course_id: courseId,
                  agency_id: courseDetails?.agency_id || '',
                });
              }
            }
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
        <View style={{padding: 23}}>
          <View style={{flexDirection: 'row', alignItems: 'center'}}>
            <View style={{flex: 3}}>
              <CustomText
                text={courseDetails?.course?.course_name}
                fontSize={textSize.small_2xl}
                fontFamily={FontsVariant.FigtreeMedium}
                color={Colors.default_001}
              />
            </View>
            <View
              style={{flex: 1, flexDirection: 'row', justifyContent: 'center'}}>
              <CustomImage
                source={require('../../../../Assets/Images/share_details.png')}
                height={wp(6)}
                width={wp(6)}
                resizeMode="contain"
                onPress={() => {}}
              />
              <BlankSpace width={wp(5)} />
              <CustomImage
                source={require('../../../../Assets/Images/bookmark.png')}
                height={wp(6)}
                width={wp(6)}
                resizeMode="contain"
                onPress={() => {}}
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
          <View style={{flexDirection: 'row', alignItems: 'center'}}>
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
          topContainerStyle={{paddingHorizontal: wp(4)}}
          headText={translate(lngKey.Videos)}
          hideViewAllBtn
          renderComponent={
            <FlatList
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingBottom: hp(20),
              }}
              data={courseDetails?.videos}
              renderItem={({item}) => (
                <ContentPlayCard
                  item={item}
                  isPlaying={isVideoPlaying}
                  onPlayPause={playing => {
                    setIsVideoPlaying(playing);

                    // Call startVideoWatch only once when a NOT_STARTED video is first played
                    if (
                      playing &&
                      item.video_status === VideoStatus.NOT_STARTED &&
                      !hasStartedVideo &&
                      currentVideo?.id === item.id
                    ) {
                      startVideoWatch();
                      setHasStartedVideo(true);
                    }
                  }}
                />
              )}
            />
          }
        />
      </View>
    </View>
  );
};

export default TrainingDetailsScreen;
