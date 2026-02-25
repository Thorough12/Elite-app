/* eslint-disable react-native/no-inline-styles */
import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { View, FlatList, TouchableOpacity, ActivityIndicator, Linking, Alert, Platform, ScrollView, StatusBar } from 'react-native';
import VideoPlayer from '../../../Components/Caregiver/VideoPlayer';
import { CustomText } from '../../../Components/CustomText';
import { textSize } from '../../../../Utils/textSize';
import { FontsVariant } from '../../../../Utils/fontsVariant';
import { useColor } from '../../../../Model/Color/useColor';
import { CustomImage } from '../../../Components/CustomImage';
import { getOrientationValue, getResponsiveValue, useResponsive } from '../../../../Controller/Styles/useResponsive';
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
import FastImage from 'react-native-fast-image';
import { ImageViewModal } from '../../../Components/ImageViewModal';
import { downloadFile } from '../../../../Utils/utilsMethods';
import { useSafeArea } from '../../../../Adapter/SafeAreaView/useSafeArea';
import { WWAnimatedView } from '../../../Components/atoms';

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
  const { hasNotch, top } = useSafeArea();
  // Refs for tracking state
  const isInitialized = useRef(false);
  const certificateCreated = useRef(false);
  const lastCourseId = useRef<string | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Local state
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [hasStartedVideo, setHasStartedVideo] = useState(false);
  const [resetVideo, setResetVideo] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [modalVisibleForImg, setModalVisibleForImg] = React.useState<boolean>(false);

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

  // Stable references for callbacks
  const stableFetchCourseDetails = useCallback(() => {
    if (courseId) {
      fetchCourseDetails();
    }
  }, [fetchCourseDetails, courseId]);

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
    if (!courseDetails?.videos || courseDetails?.videos.length === 0) return false;
    return courseDetails.videos.every(
      (video: Video) => video.video_status === VideoStatus.COMPLETED,
    );
  }, [courseDetails?.videos]);

  const hasCertificate = useMemo(() => {
    return courseDetails?.course?.certificate !== undefined &&
      courseDetails?.course?.certificate !== null &&
      courseDetails?.course?.certificate.length > 0;
  }, [courseDetails?.course?.certificate]);

  // Callbacks
  const handleGoBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  // Optimized certificate creation handler
  const handleCertificateCreation = useCallback(() => {
    if (!courseDetails?.videos || !allVideosCompleted || certificateCreated.current || hasCertificate) {
      return;
    }

    certificateCreated.current = true;
    createCertificate({
      course_id: courseId,
      agency_id: courseDetails?.agency_id || '',
    }).then(() => {
      // Only fetch course details after successful certificate creation
      stableFetchCourseDetails();
    }).catch((error) => {
      console.error('Certificate creation failed:', error);
      certificateCreated.current = false; // Reset on error
    });
  }, [courseDetails, allVideosCompleted, hasCertificate, createCertificate, courseId, stableFetchCourseDetails]);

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

    // Reset certificate creation flag when a new video completes
    certificateCreated.current = false;

    // Check if all videos are completed after ending this video
    // Use a small delay to ensure Redux state is updated
    setTimeout(() => {
      handleCertificateCreation();
    }, 100);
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

  const handlePlaybackStateChanged = useCallback((state: OnPlaybackStateChangedData) => {
    if (!currentVideo) return;
    setIsVideoPlaying(state?.isPlaying || false);
  }, [currentVideo]);

  const renderVideoItem = useCallback(({ item, index }: { item: Video, index: number }) => (
    <WWAnimatedView type="slideScale" duration={300} delay={index * 100}>
      <ContentPlayCard
        item={item}
        isPlaying={currentVideo?.id === item.id && isVideoPlaying}
        onPlayPause={(playing) => handlePlayPause(playing, item)}
      />
    </WWAnimatedView>
  ), [currentVideo?.id, isVideoPlaying, handlePlayPause]);

  const getItemLayout = useCallback((data: any, index: number) => ({
    length: hp(10), // Approximate item height
    offset: hp(10) * index,
    index,
  }), [hp]);

  // Effects
  useEffect(() => {
    // Only fetch if course ID changed or component is mounting for the first time
    if (!isInitialized.current || lastCourseId.current !== courseId) {
      isInitialized.current = true;
      lastCourseId.current = courseId;
      certificateCreated.current = false; // Reset certificate flag for new course
      stableFetchCourseDetails();
    }
  }, [courseId, stableFetchCourseDetails]);

  // Effect to find and set the next video to play - optimized to prevent infinite loops
  useEffect(() => {
    if (!courseDetails?.videos || courseDetails?.videos.length === 0) return;

    const videos = courseDetails.videos;

    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    setIsVideoPlaying(false);
    setResetVideo(true);

    // Reset the reset flag after a short delay
    timeoutRef.current = setTimeout(() => setResetVideo(false), 100);

    const nextVideoResult = findNextVideoToPlay(videos);

    if (nextVideoResult) {
      const { video, hasStarted } = nextVideoResult;

      // Only update if the video has actually changed
      if (currentVideo?.id !== video.id) {
        dispatch(setCurrentVideo(video));
        setHasStartedVideo(hasStarted);
      }
    }

    // Handle certificate creation for completed courses
    if (allVideosCompleted && !hasCertificate && !certificateCreated.current) {
      handleCertificateCreation();
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [courseDetails?.videos, dispatch, currentVideo?.id, allVideosCompleted, hasCertificate, handleCertificateCreation]);

  // Cleanup effect
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Show loader while fetching data initially or when no course details exist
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
          text={`${translate(lngKey.LoadingCourseData)}...`}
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
          text={translate(lngKey.FailedToLoadCourseData)}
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
          onPress={stableFetchCourseDetails}
        >
          <CustomText
            text={translate(lngKey.Retry)}
            fontSize={textSize.small_4x}
            fontFamily={FontsVariant.FigtreeMedium}
            color="white"
          />
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: 'black', paddingTop: top / 1.7 }}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />
      <ScrollView style={{ flex: 1, backgroundColor: 'white', }}>
        <ImageViewModal visible={modalVisibleForImg} donwloadFile={courseDetails?.course?.certificate} imageUrl={courseDetails?.course?.certificate_url_image} onClose={() => {
          setModalVisibleForImg(false);
        }} />
        {/* Back Button */}
        <WWAnimatedView
          type="fadeIn"
          delay={100}
          style={{
            position: 'absolute',
            top: getOrientationValue(hp(2.5), wp(2)),
            left: getOrientationValue(wp(4), hp(4)),
            zIndex: 10,
          }}>
          <TouchableOpacity
            style={{
              borderRadius: wp(11) / 2,
              height: getOrientationValue(wp(8), hp(8)),
              width: getOrientationValue(wp(8), hp(8)),
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(255, 255, 255, 0.5)',
              borderWidth: 1,
              borderColor: 'rgba(255, 255, 255, 0.23)',

            }}
            activeOpacity={0.7}
            onPress={handleGoBack}>
            <CustomImage
              source={require('../../../../Assets/Images/backarrow.png')}
              height={getOrientationValue(wp(5), hp(5))}
              width={getOrientationValue(wp(5), hp(5))}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </WWAnimatedView>

        {/* Video Player or Error State */}
        <WWAnimatedView type="zoomIn" delay={100}>
          {allVideosCompleted && hasCertificate ? (
            <View style={{
              height: hp(30),
              backgroundColor: '#000',
              justifyContent: 'center',
              alignItems: 'center',
            }}>
              <CustomImage
                source={{ uri: courseDetails?.course?.banner_url }}
                height={'100%'}
                width={'100%'}
                resizeMode="contain"
              />
            </View>
          ) : (
            <>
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
                  // tintColor="rgba(255, 255, 255, 0.7)"
                  />
                  <BlankSpace height={hp(1)} />
                  <CustomText
                    text={translate(lngKey.VideoNotAvailable)}
                    fontSize={textSize.small_4x}
                    fontFamily={FontsVariant.FigtreeMedium}
                    color="rgba(255, 255, 255, 0.7)"
                    style={{ textAlign: 'center' }}
                  />
                  <CustomText
                    text={translate(lngKey.PleaseSelectAnotherVideo)}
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
                  onGetPlaybackState={handlePlaybackStateChanged}
                />
              )}
            </>
          )}
        </WWAnimatedView>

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
          <WWAnimatedView type="slideInRight" delay={200}>
            <View style={{ padding: 23 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ flex: 3 }}>
                  <CustomText
                    text={courseDetails.course?.course_name || 'Course Name'}
                    fontSize={getResponsiveValue(textSize.small_2xl, textSize.small_2x, textSize.small_2x, textSize.small_1xl)}
                    fontFamily={FontsVariant.FigtreeMedium}
                    color={Colors.default_001}
                  />
                </View>
              </View>

              <BlankSpace height={hp(1)} />

              <CustomText
                text={courseDetails.course?.course_description || 'Course description'}
                fontSize={getResponsiveValue(textSize.small_5x, textSize.small_4x, textSize.small_3xl, textSize.small_3x)}
                fontFamily={FontsVariant.FigtreeMedium}
                color={Colors.secondary_006}
              />

              <BlankSpace height={hp(1)} />

              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <CustomImage
                  source={require('../../../../Assets/Images/clock_gray.png')}
                  height={getOrientationValue(wp(2.5), hp(2.5))}
                  width={getOrientationValue(wp(2.5), hp(2.5))}
                  resizeMode="contain"
                />
                <BlankSpace width={wp(1)} />
                <CustomText
                  text={courseDetails.course?.total_duration || '0 min'}
                  fontSize={getResponsiveValue(textSize.small_2x, textSize.small_1xl, textSize.small_1xl, textSize.small_1x)}
                  fontFamily={FontsVariant.FigtreeRegular}
                  color={Colors.secondary_054}
                />
                <BlankSpace width={wp(5)} />
                <CustomImage
                  source={require('../../../../Assets/Images/youtube.png')}
                  height={getOrientationValue(wp(3), hp(3))}
                  width={getOrientationValue(wp(3), hp(3))}
                  resizeMode="contain"
                />
                <BlankSpace width={wp(1)} />
                <CustomText
                  text={`${courseDetails.course?.total_videos || 0} Videos`}
                  fontSize={getResponsiveValue(textSize.small_2x, textSize.small_1xl, textSize.small_1xl, textSize.small_1x)}
                  fontFamily={FontsVariant.FigtreeRegular}
                  color={Colors.secondary_054}
                />
              </View>
            </View>
          </WWAnimatedView>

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
                  paddingHorizontal: getOrientationValue(undefined, wp(2)),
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
                    ? `${translate(lngKey.StartingVideo)}...`
                    : isEndingVideo
                      ? `${translate(lngKey.SavingProgress)}...`
                      : `${translate(lngKey.GeneratingCertificate)}...`
                }
                fontSize={textSize.small_3x}
                fontFamily={FontsVariant.FigtreeRegular}
                color={Colors.secondary_006}
                style={{ textAlign: 'center' }}
              />
            </View>
          </View>
        )}

        {/* Floating Download Certificate Button */}
        {allVideosCompleted && hasCertificate && (
          <TouchableOpacity
            style={{
              position: 'absolute',
              bottom: hp(2),
              right: wp(25),
              left: wp(25),
              backgroundColor: Colors.default_001 || '#007AFF',
              paddingHorizontal: wp(4),
              paddingVertical: hp(1.5),
              borderRadius: wp(6),
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              alignSelf: 'center',
              shadowColor: '#000',
              shadowOffset: {
                width: 0,
                height: 4,
              },
              shadowOpacity: 0.3,
              shadowRadius: 4.65,
              elevation: 8,
              zIndex: 15,
              opacity: isDownloading ? 0.7 : 1,
            }}
            activeOpacity={0.8}
            onPress={() => setModalVisibleForImg(true)}
            disabled={isDownloading}
          >
            {isDownloading ? (
              <ActivityIndicator
                size="small"
                color="white"
                style={{ marginRight: wp(2) }}
              />
            ) : (
              <>
                <CustomImage
                  source={require('../../../../Assets/Images/ShowIcon.png')}
                  height={wp(4)}
                  width={wp(4)}
                  resizeMode="contain"
                // tintColor="white"
                />
                <BlankSpace width={wp(2)} />
              </>
            )}
            <CustomText
              text={isDownloading ? `${translate(lngKey.Downloading)}...` : translate(lngKey.ViewCertificate)}
              fontSize={textSize.small_3x}
              fontFamily={FontsVariant.FigtreeMedium}
              color="white"
            />
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
};

export default TrainingDetailsScreen;
