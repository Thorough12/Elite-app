import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { View, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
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
import {
  useCreateCertificate,
  useEndVideo,
  useGetCourseDetails,
  useStartVideo,
} from '../../../../Utils/apiTrainingMethods';
import { useAppSelector } from '../../../../Adapter/Redux/Store/useAppSelector';
import { useAppDispatch } from '../../../../Adapter/Redux/Store/useAppDispatch';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../../Adapter/Navigation/screenTypes';
import { colorLog } from '../../../../Utils/colorLog';
import {
  setCurrentVideo,
  updateVideoStatus,
} from '../../../../Model/TrainingModule/trainingSlice';
import { Video, VideoStatus } from '../../../../Types/TrainingType';
import { useTranslate } from '../../../../i18n/useTranslate';
import { lngKey } from '../../../../i18n/lngKey';
import { OnPlaybackStateChangedData } from 'react-native-video';

type Props = NativeStackScreenProps<
  ScreenParamList,
  Screens.TrainingDetailsScreen
>;

// Helper function to validate video URL
const isValidVideoUrl = (url: string | undefined | null): boolean => {
  if (!url || typeof url !== 'string' || url.trim() === '') {
    return false;
  }

  // Basic URL validation
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// Helper function to find the next video to play
const findNextVideoToPlay = (videos: Video[]) => {
  if (!videos || videos.length === 0) return null;

  let firstOngoingBeforeNotStarted = null;
  let firstNotStartedIndex = -1;

  // Find the index of the first NOT_STARTED video
  for (let i = 0; i < videos.length; i++) {
    if (videos[i].video_status === VideoStatus.NOT_STARTED) {
      firstNotStartedIndex = i;
      break;
    }
  }

  // If there's a NOT_STARTED video, look for ONGOING videos before it
  if (firstNotStartedIndex !== -1) {
    for (let i = 0; i < firstNotStartedIndex; i++) {
      if (videos[i].video_status === VideoStatus.ONGOING) {
        firstOngoingBeforeNotStarted = videos[i];
        break;
      }
    }
  }

  // If no ONGOING before NOT_STARTED, look for any ONGOING video
  if (!firstOngoingBeforeNotStarted) {
    firstOngoingBeforeNotStarted = videos.find(
      (video: Video) => video.video_status === VideoStatus.ONGOING,
    );
  }

  // Find the first NOT_STARTED video
  const firstNotStartedVideo = videos.find(
    (video: Video) => video.video_status === VideoStatus.NOT_STARTED,
  );

  // Priority: ONGOING before NOT_STARTED > NOT_STARTED > any ONGOING
  if (firstOngoingBeforeNotStarted) {
    return { video: firstOngoingBeforeNotStarted, hasStarted: true };
  } else if (firstNotStartedVideo) {
    return { video: firstNotStartedVideo, hasStarted: false };
  }

  return null;
};

const TrainingDetailsScreen = ({ navigation, route }: Props): JSX.Element => {
  const Colors = useColor();
  const { wp, hp } = useResponsive();
  const dispatch = useAppDispatch();
  const { translate } = useTranslate();

  // Local state
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [hasStartedVideo, setHasStartedVideo] = useState(false);
  const [resetVideo, setResetVideo] = useState(false);
  const [videoError, setVideoError] = useState(false);

  // Redux selectors
  const accessToken = useAppSelector(state => state.AuthSlice.TOKEN);
  const courseDetails = useAppSelector(state => state.TrainingSlice.courseDetails);
  const currentVideo = useAppSelector(state => state.TrainingSlice.currentVideo);

  // Route params
  const courseId = route.params.courseId;

  // Custom hooks
  const { fetchCourseDetails, pendingCourseDetails } = useGetCourseDetails(accessToken, courseId);
  const { startVideoWatch, isStartingVideo } = useStartVideo(accessToken, currentVideo?.id);
  const { endVideoWatch, isEndingVideo } = useEndVideo(accessToken, currentVideo?.id);
  const { createCertificate, isCreatingCertificate } = useCreateCertificate(accessToken);

  // Memoized values
  const videoSource = useMemo(() => {
    let videoUrl = currentVideo?.video_url;
    const hasValidUrl = isValidVideoUrl(videoUrl);

    if (courseDetails?.videos && courseDetails?.videos.length === 0) {
      videoUrl = null;
    }

    if (!hasValidUrl) {
      setVideoError(true);
      return null;
    }

    setVideoError(false);
    return videoUrl;
  }, [currentVideo?.video_url, courseDetails?.videos]);

  const allVideosCompleted = useMemo(() => {
    if (!courseDetails?.videos) return false;
    return courseDetails.videos.every(
      (video: Video) => video.video_status === VideoStatus.COMPLETED,
    );
  }, [courseDetails?.videos]);

  // Callbacks
  const handleGoBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  // for handle Certificate generation
  const handleCertificateCreation = useCallback(() => {
    if (courseDetails?.videos) {
      const allCompleted = courseDetails.videos.every(
        (video: Video) =>
          video.video_status === VideoStatus.COMPLETED
        // ||
        //   (video.id === currentVideo.id && video.video_status === VideoStatus.ONGOING),
      );

      if (allCompleted) {
        createCertificate({
          course_id: courseId,
          agency_id: courseDetails?.agency_id || '',
        });
      }
    }
  }, [courseDetails, createCertificate, courseId])

  const handleVideoEnd = useCallback(() => {
    if (!currentVideo?.id) return;

    endVideoWatch();

    // Update the video status to completed in Redux
    dispatch(
      updateVideoStatus({
        videoId: currentVideo.id,
        status: VideoStatus.COMPLETED,
      }),
    );

    // Check if all videos are completed after ending this video
    handleCertificateCreation();
  }, [currentVideo, endVideoWatch, dispatch, handleCertificateCreation]);



  const handlePlayPause = useCallback((playing: boolean, item: Video) => {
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
  }, [hasStartedVideo, currentVideo, startVideoWatch]);

  const renderVideoItem = useCallback(({ item }: { item: Video }) => (
    <ContentPlayCard
      item={item}
      isPlaying={currentVideo?.id === item.id && isVideoPlaying}
      onPlayPause={(playing) => handlePlayPause(playing, item)}
    />
  ), [isVideoPlaying, handlePlayPause]);

  const getItemLayout = useCallback((data: any, index: number) => ({
    length: hp(10), // Approximate item height
    offset: hp(10) * index,
    index,
  }), [hp]);

  // Effects
  useEffect(() => {
    fetchCourseDetails();
  }, [courseId, fetchCourseDetails]);

  // Effect to find and set the first 'notstarted' video
  useEffect(() => {
    if (!courseDetails?.videos || courseDetails.videos.length === 0) return;

    const videos = courseDetails.videos;

    setIsVideoPlaying(false);
    setResetVideo(true);

    // Reset the reset flag after a short delay
    const timeoutId = setTimeout(() => setResetVideo(false), 100);

    const nextVideoResult = findNextVideoToPlay(videos);

    if (nextVideoResult) {
      const { video, hasStarted } = nextVideoResult;

      dispatch(setCurrentVideo(video));
      setHasStartedVideo(hasStarted);
    }

    // Check if all videos are completed
    if (allVideosCompleted) {
      createCertificate({
        course_id: courseId,
        agency_id: courseDetails?.agency_id || '',
      });
    }

    return () => clearTimeout(timeoutId);
  }, [courseDetails, dispatch, allVideosCompleted, createCertificate, courseId]);


  // Show loader while fetching data
  if (pendingCourseDetails) {
    return (
      <View style={{
        flex: 1,
        backgroundColor: 'white',
        justifyContent: 'center',
        alignItems: 'center',
      }}>
        <ActivityIndicator
          size="large"
          color={Colors.default_001 || '#007AFF'}
        />
        <BlankSpace height={hp(2)} />
        <CustomText
          text="Loading course data..."
          fontSize={textSize.small_4x}
          fontFamily={FontsVariant.FigtreeRegular}
          color={Colors.secondary_006}
          style={{ textAlign: 'center' }}
        />
      </View>
    );
  }

  // Show error if no course data
  if (!courseDetails) {
    return (
      <View style={{
        flex: 1,
        backgroundColor: 'white',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: wp(8),
      }}>
        <CustomText
          text="Failed to load course data"
          fontSize={textSize.small_4x}
          fontFamily={FontsVariant.FigtreeMedium}
          color={Colors.default_001 || '#FF3B30'}
          style={{ textAlign: 'center' }}
        />
        <BlankSpace height={hp(2)} />
        <TouchableOpacity
          style={{
            backgroundColor: Colors.default_001 || '#007AFF',
            paddingHorizontal: wp(6),
            paddingVertical: hp(1.5),
            borderRadius: wp(2),
          }}
          onPress={() => fetchCourseDetails()}
        >
          <CustomText
            text="Retry"
            fontSize={textSize.small_4x}
            fontFamily={FontsVariant.FigtreeMedium}
            color="white"
          />
        </TouchableOpacity>
      </View>
    );
  }

  // for handle play and pause
  const handlePlaybackStateChanged = (state: OnPlaybackStateChangedData) => {
    if (!currentVideo) return;

    if (state?.isPlaying) {
      setIsVideoPlaying(true);
    } else {
      setIsVideoPlaying(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: 'white' }}>
      {/* Back Button */}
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
        onPress={handleGoBack}>
        <CustomImage
          source={require('../../../../Assets/Images/backarrow.png')}
          height={wp(5)}
          width={wp(5)}
          resizeMode="contain"
        />
      </TouchableOpacity>

      {/* Video Player or Error State */}
      {videoError || !videoSource ? (
        <View style={{
          height: hp(30),
          backgroundColor: '#000',
          justifyContent: 'center',
          alignItems: 'center',
        }}>
          <CustomImage
            source={require('../../../../Assets/Images/video_error.png')}
            height={wp(15)}
            width={wp(15)}
            resizeMode="contain"
            tintColor="rgba(255, 255, 255, 0.7)"
          />
          <BlankSpace height={hp(1)} />
          <CustomText
            text="Video not available"
            fontSize={textSize.small_4x}
            fontFamily={FontsVariant.FigtreeMedium}
            color="rgba(255, 255, 255, 0.7)"
            style={{ textAlign: 'center' }}
          />
          <CustomText
            text="Please select another video"
            fontSize={textSize.small_3x}
            fontFamily={FontsVariant.FigtreeRegular}
            color="rgba(255, 255, 255, 0.5)"
            style={{ textAlign: 'center' }}
          />
        </View>
      ) : (
        <VideoPlayer
          source={videoSource}
          paused={!isVideoPlaying}
          reset={resetVideo}
          onEnd={handleVideoEnd}
          onGetPlaybackState={(state) => handlePlaybackStateChanged(state)}
        />
      )}

      {/* Content Container */}
      <View
        style={{
          flex: 1,
          backgroundColor: 'white',
          borderTopLeftRadius: 30,
          borderTopRightRadius: 30,
          marginTop: -30,
        }}>

        {/* Course Info */}
        <View style={{ padding: 23 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 3 }}>
              <CustomText
                text={courseDetails.course?.course_name || 'Course Name'}
                fontSize={textSize.small_2xl}
                fontFamily={FontsVariant.FigtreeMedium}
                color={Colors.default_001}
              />
            </View>
            {/* <View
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
            </View> */}
          </View>

          <BlankSpace height={hp(1)} />

          <CustomText
            text={courseDetails.course?.course_description || 'Course description'}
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
            />
            <BlankSpace width={wp(1)} />
            <CustomText
              text={courseDetails.course?.total_duration || '0 min'}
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
            />
            <BlankSpace width={wp(1)} />
            <CustomText
              text={`${courseDetails.course?.total_videos || 0} Videos`}
              fontSize={textSize.small_2x}
              fontFamily={FontsVariant.FigtreeRegular}
              color={Colors.secondary_054}
            />
          </View>
        </View>

        {/* Videos List */}
        <CategoryHeader
          topContainerStyle={{ paddingHorizontal: wp(4) }}
          headText={translate(lngKey.Videos)}
          hideViewAllBtn
          renderComponent={
            <FlatList
              data={courseDetails.videos || []}
              renderItem={renderVideoItem}
              keyExtractor={(item, index) => item.id?.toString() || index.toString()}
              showsVerticalScrollIndicator={false}
              removeClippedSubviews={true}
              maxToRenderPerBatch={10}
              windowSize={10}
              initialNumToRender={5}
              getItemLayout={getItemLayout}
              contentContainerStyle={{
                paddingBottom: hp(20),
              }}
            />
          }
        />
      </View>

      {/* Loading Overlay for API Operations */}
      {(isStartingVideo || isEndingVideo || isCreatingCertificate) && (
        <View style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 20,
        }}>
          <View style={{
            backgroundColor: 'white',
            padding: wp(6),
            borderRadius: wp(3),
            alignItems: 'center',
          }}>
            <ActivityIndicator size="large" color={Colors.default_001 || '#007AFF'} />
            <BlankSpace height={hp(1)} />
            <CustomText
              text={
                isStartingVideo
                  ? "Starting video..."
                  : isEndingVideo
                    ? "Saving progress..."
                    : "Generating certificate..."
              }
              fontSize={textSize.small_3x}
              fontFamily={FontsVariant.FigtreeRegular}
              color={Colors.secondary_006}
              style={{ textAlign: 'center' }}
            />
          </View>
        </View>
      )}
    </View>
  );
};

export default TrainingDetailsScreen;