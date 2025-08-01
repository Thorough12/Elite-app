import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  Platform,
  Alert,
  PermissionsAndroid,
  Animated,
  StyleSheet,
  Image,
  ActivityIndicator,
} from 'react-native';
import AudioRecorderPlayer from 'react-native-audio-recorder-player';
import { useResponsive } from '../../../../Controller/Styles/useResponsive';
import { useColor } from '../../../../Model/Color/useColor';
import { useSize } from '../../../../Utils/useSize';
import CommonHeader from '../../../Components/CommonHeader';
import { CustomImage } from '../../../Components/CustomImage';
import { images } from '../../../../Utils/ImagePath';
import { BlankSpace } from '../../../Components/BlankSpace';
import { CustomText } from '../../../Components/CustomText';
import { FontsVariant } from '../../../../Utils/fontsVariant';
import { textSize } from '../../../../Utils/textSize';
import Svg, { Circle } from 'react-native-svg';
import { END_POINTS } from '../../../../Utils/constants';
import { apiServices } from '../../../../Adapter/Axios/axiosService';
import { useAppSelector } from '../../../../Adapter/Redux/Store/useAppSelector';
import { useNavigation } from '@react-navigation/native';
import { errorTypes, NavigationProp } from '../../../../Types/types';
import { useAppDispatch } from '../../../../Adapter/Redux/Store/useAppDispatch';
import { ToastMessage } from '../../../../Adapter/Alert/ToastMessage';
import { addNoteInAppointmentDetails } from '../../../../Model/Appointment/appointmentSlice';
import { ErrorMethods } from '../../../../Utils/ErrorHandler';
import { useMutation } from '@tanstack/react-query';
import { useTranslate } from '../../../../i18n/useTranslate';
import { lngKey } from '../../../../i18n/lngKey';
const audioRecorderPlayer = AudioRecorderPlayer;

const VoiceNote = () => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const {translate}=useTranslate();
  const { getSize } = useSize();
  const dispatch = useAppDispatch();
  const navigation = useNavigation<NavigationProp>();

  const accessToken = useAppSelector((state) => state.AuthSlice.TOKEN);
  const appointmentDetails = useAppSelector((state) => state.AppointmentSlice.APPOINTMENT_DETAILS);

  const { care_plan, schedule } = appointmentDetails
  // States
  const [recordingUri, setRecordingUri] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [totalRecordingTime, setTotalRecordingTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [svgProgress, setSvgProgress] = useState(0); // Separate state for SVG progress
  const [isUploading, setIsUploading] = useState(false); // Upload/save state



  console.log('state.......', recordingUri, isRecording, isPaused, isPlaying, totalRecordingTime, duration, svgProgress, isUploading)

  // Animation refs
  const progressAnim = useRef(new Animated.Value(0)).current;
  const rippleAnim = useRef(new Animated.Value(0)).current;
  const svgProgressAnim = useRef(new Animated.Value(0)).current; // Separate animation for SVG

  const styles = StyleSheet.create({});

  // Auto-stop recording after 2 minutes
  useEffect(() => {
    let timer;
    if (isRecording && !isPaused) {
      timer = setTimeout(() => {
        onStopRecord();
        handleSave(); // Auto-save after 2 minutes
      }, (1 * 60 * 1000) - totalRecordingTime);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isRecording, isPaused, totalRecordingTime]);

  const renderHeader = () => {
    return <CommonHeader title={'Voice Note'} isBack={true} />;
  };

  const stopRecordingAnimations = () => {
    setIsRecording(false);
    setIsPaused(false);
    progressAnim.setValue(0);
    svgProgressAnim.stopAnimation();
    rippleAnim.stopAnimation();
    rippleAnim.setValue(0);
  };

  const startRecordingAnimations = () => {
    setIsRecording(true);
    setIsPaused(false);

    // Calculate remaining duration and current progress
    const maxTime = 1 * 60 * 1000; // 2 minutes
    const currentTotalTime = totalRecordingTime;
    const remainingDuration = maxTime - currentTotalTime;
    const startValue = currentTotalTime / maxTime;

    // Set initial values
    progressAnim.setValue(startValue);
    svgProgressAnim.setValue(startValue);

    // Start progress animation from current position
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: remainingDuration,
      useNativeDriver: false,
    }).start();

    // Start SVG progress animation
    Animated.timing(svgProgressAnim, {
      toValue: 1,
      duration: remainingDuration,
      useNativeDriver: false,
    }).start();

    // Start ripple loop
    Animated.loop(
      Animated.sequence([
        Animated.timing(rippleAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(rippleAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const pauseRecordingAnimations = () => {
    setIsPaused(true);
    progressAnim.stopAnimation();
    svgProgressAnim.stopAnimation();
    rippleAnim.stopAnimation();
    rippleAnim.setValue(0);
  };

  // Recording functions
  const onStartRecord = async () => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          {
            title: 'Microphone Permission',
            message: 'App needs access to your microphone',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert('Permission Denied', 'Microphone permission is required');
          return;
        }
      }

      const result = await audioRecorderPlayer.startRecorder();

      audioRecorderPlayer.addRecordBackListener((e) => {
        const currentTime = (e.currentPosition || 0) + totalRecordingTime;
        console.log('currentTime from start......', currentTime)
        setRecordingTime(currentTime);
        return;
      });

      console.log('result from start......', result)

      setRecordingUri(result);
      startRecordingAnimations();
    } catch (e) {
      console.log('Error starting recording:', e);
      Alert.alert('Error', 'Failed to start recording');
    }
  };

  const onPauseRecord = async () => {
    try {
      await audioRecorderPlayer.pauseRecorder();
      audioRecorderPlayer.removeRecordBackListener();
      setTotalRecordingTime(recordingTime);
      pauseRecordingAnimations();
    } catch (e) {
      console.log('Error pausing recording:', e);
      Alert.alert('Error', 'Failed to pause recording');
    }
  };

  const onResumeRecord = async () => {
    try {
      await audioRecorderPlayer.resumeRecorder();

      audioRecorderPlayer.addRecordBackListener((e) => {
        const currentTime = (e.currentPosition || 0) + totalRecordingTime;
        setRecordingTime(currentTime);
        return;
      });

      startRecordingAnimations();
    } catch (e) {
      console.log('Error resuming recording:', e);
      Alert.alert('Error', 'Failed to resume recording');
    }
  };

  const onStopRecord = async () => {
    try {
      const result = await audioRecorderPlayer.stopRecorder();
      audioRecorderPlayer.removeRecordBackListener();
      setRecordingUri(result);
      setTotalRecordingTime(recordingTime);
      stopRecordingAnimations();
    } catch (e) {
      console.log('Error stopping recording:', e);
      Alert.alert('Error', 'Failed to stop recording');
    }
  };

  const onStartPlay = async () => {
    try {
      await audioRecorderPlayer.startPlayer(recordingUri);
      audioRecorderPlayer.setVolume(1.0);

      audioRecorderPlayer.addPlayBackListener((e) => {
        setDuration(e.duration || duration);

        if (e.currentPosition >= e.duration) {
          onStopPlay();
        }
        return;
      });

      setIsPlaying(true);
    } catch (e) {
      console.log('Error playing recording:', e);
      Alert.alert('Error', 'Failed to play recording');
    }
  };

  const onPausePlay = async () => {
    try {
      await audioRecorderPlayer.pausePlayer();
      setIsPlaying(false);
    } catch (e) {
      console.log('Error pausing playback:', e);
    }
  };

  const onStopPlay = async () => {
    try {
      await audioRecorderPlayer.stopPlayer();
      audioRecorderPlayer.removePlayBackListener();
      setIsPlaying(false);
    } catch (e) {
      console.log('Error stopping playback:', e);
    }
  };

  // API call function
  const uploadRecording = async (audioUri: string) => {
    console.log('audioUri', audioUri)
    try {
      const formData = new FormData();

      const audioType = Platform.OS === 'ios' ? 'audio/m4a' : 'audio/mp4';
      const fileName = Platform.OS === 'ios' ? 'recording.m4a' : 'recording.mp4';

      formData.append(`file`, {
        uri: Platform.OS === 'android' ? `file://${audioUri}` : audioUri,
        name: fileName,
        type: audioType,
      });

      const response: any = await apiServices.postCall(
        END_POINTS.UPLOAD_VOICE_URL,
        formData,
        {},
        {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${accessToken}`,
        }
      );


      console.log('response.....', response)

      const { sucess, data, message } = response
      if (response?.sucess) {
        mutate({
          body: {
            title: generateVoiceNoteFunctionName(),
            voice_note_url: data?.audio_url,
            schedule_id: schedule?.id
          }
        })
      }
      // if (response.ok) {
      //   const result = await response.json();
      //   Alert.alert('Success', 'Recording uploaded successfully!');
      //   return result;
      // } else {
      //   throw new Error('Upload failed');
      // }
    } catch (error) {
      console.log('Upload error:', error);
      handleReset();
      Alert.alert('Error', 'Failed to upload recording');
      throw error;
    }
  };

  function generateVoiceNoteFunctionName(): string {
    const timestamp = Date.now(); // or use a random number if preferred
    return `Voice_note${timestamp}`;
  }

  const { mutate, isPending } = useMutation({
    mutationKey: [END_POINTS.SAVE_NOTE],
    mutationFn: async ({
      body
    }: {
      body: {
        title: string;
        voice_note_url?: string;
        voice_note_text?: string;
        schedule_id: string;
      }
    }): Promise<any> => {
      return await apiServices.postCall(END_POINTS.SAVE_NOTE, body, {}, {
        Authorization: `Bearer ${accessToken}`,
      });
    },
    onSuccess: (data: any) => {
      ToastMessage.TOAST_LONG_BOTTOM(data?.message);
      dispatch(addNoteInAppointmentDetails(data?.data))
      navigation.goBack();
    },
    onError: (error: errorTypes) => {
      ErrorMethods.errorHandler(error);
    },
  });

  const handleSave = async () => {
    if (isUploading) return; // Prevent multiple save attempts

    let uriToUpload = recordingUri;

    // If currently recording, stop it first to get the URI
    if (isRecording || isPaused) {
      try {
        const result = await audioRecorderPlayer.stopRecorder();
        audioRecorderPlayer.removeRecordBackListener();
        // uriToUpload = result;
        setRecordingUri(result);
        setTotalRecordingTime(recordingTime);
        stopRecordingAnimations();
      } catch (e) {
        console.log('Error stopping recording for save:', e);
        Alert.alert('Error', 'Failed to save recording');
        return;
      }
    }

    if (uriToUpload) {
      setIsUploading(true);
      try {
        await uploadRecording(uriToUpload);
        // Reset everything after successful upload
        handleReset();
      } catch (error) {
        // Error already handled in uploadRecording
      } finally {
        setIsUploading(false);
      }
    } else {
      Alert.alert('No Recording', 'Please record a voice note first.');
    }
  };

  const handleReset = () => {
    // Stop any ongoing recording or playback
    if (isRecording || isPaused) {
      audioRecorderPlayer.stopRecorder();
      audioRecorderPlayer.removeRecordBackListener();
    } else if (isPlaying) {
      onStopPlay();
    }

    // Reset all states
    setRecordingUri('');
    setDuration(0);
    setRecordingTime(0);
    setTotalRecordingTime(0);
    setSvgProgress(0);
    setIsUploading(false);
    stopRecordingAnimations();

    // Reset all animations
    progressAnim.setValue(0);
    svgProgressAnim.setValue(0);
  };

  const handlePlayPause = () => {
    if (recordingUri) {
      if (isPlaying) {
        onPausePlay();
      } else {
        onStartPlay();
      }
    }
  };

  // Fixed handleMicPress function - removed platform restriction
  const handleMicPress = async () => {
    // Don't allow mic actions while uploading
    if (isUploading) return;

    // Request permission for Android
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        {
          title: 'Microphone Permission',
          message: 'App needs access to your microphone',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        }
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        Alert.alert('Permission Denied', 'Microphone permission is required');
        return;
      }
    }

    // Handle different states
    if (isRecording && !isPaused) {
      // Currently recording -> Pause
      onPauseRecord();
    } else if (isPaused) {
      // Currently paused -> Resume
      onResumeRecord();
    } else if (recordingUri && !isRecording) {
      // Has recording but not recording -> Play/Pause playback
      handlePlayPause();
    } else {
      // No recording -> Start new recording
      onStartRecord();
    }
  };

  // Generic Animated SVG Progress Circle Component
  const AnimatedProgressCircle = ({
    progress,
    size = wp(40),
    strokeWidth = 5,
    backgroundColor = "#E0E0E0",
    progressColor,
    children
  }) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (circumference * progress);
    const center = size / 2;

    return (
      <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
        <Svg width={size} height={size} style={{ position: 'absolute' }}>
          {/* Background circle */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={backgroundColor}
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Progress circle */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={progressColor}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            transform={`rotate(-90 ${center} ${center})`}
          />
        </Svg>
        {/* Children (like mic button) */}
        {children}
      </View>
    );
  };

  const renderVoiceSection = () => {
    // Update SVG progress when animation value changes
    useEffect(() => {
      const listener = svgProgressAnim.addListener(({ value }) => {
        setSvgProgress(value);
      });

      return () => {
        svgProgressAnim.removeListener(listener);
      };
    }, []);

    return (
      <View style={{ alignSelf: 'center', justifyContent: 'center', flex: 0.6 }}>
        <View style={{ alignItems: 'center', justifyContent: 'center' }}>
          {/* Generic Animated Progress Circle */}
          <AnimatedProgressCircle
            progress={svgProgress}
            size={wp(40)}
            strokeWidth={5}
            backgroundColor="#E0E0E0"
            progressColor={Colors.default_001}
          >
            {/* Mic Button */}
            <View
              style={{
                width: wp(30),
                height: wp(30),
                borderRadius: wp(15),
                backgroundColor: Colors.default_001,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <CustomImage
                source={images.microphone}
                height={wp(10)}
                width={wp(10)}
                resizeMode="contain"
              />
            </View>
          </AnimatedProgressCircle>

          {/* Multiple ripple effects during recording */}
          {isRecording && !isPaused && (
            <>
              <Animated.View
                style={{
                  position: 'absolute',
                  width: wp(45),
                  height: wp(45),
                  borderRadius: wp(22.5),
                  backgroundColor: Colors.default_001 + '20',
                  transform: [
                    {
                      scale: rippleAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 1.8],
                      }),
                    },
                  ],
                  opacity: rippleAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.8, 0],
                  }),
                }}
              />
              <Animated.View
                style={{
                  position: 'absolute',
                  width: wp(50),
                  height: wp(50),
                  borderRadius: wp(25),
                  backgroundColor: Colors.default_001 + '15',
                  transform: [
                    {
                      scale: rippleAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 2.2],
                      }),
                    },
                  ],
                  opacity: rippleAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.6, 0],
                  }),
                }}
              />
              <Animated.View
                style={{
                  position: 'absolute',
                  width: wp(55),
                  height: wp(55),
                  borderRadius: wp(27.5),
                  backgroundColor: Colors.default_001 + '10',
                  transform: [
                    {
                      scale: rippleAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 2.5],
                      }),
                    },
                  ],
                  opacity: rippleAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.4, 0],
                  }),
                }}
              />
            </>
          )}
        </View>
      </View>
    );
  };

  const renderBottomControls = () => {
    // Show loader instead of controls when uploading
    if (isUploading) {
      return (
        <View
          style={{
            position: 'absolute',
            bottom: hp(4),
            width: '100%',
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: wp(10),
          }}
        >
          <View style={{ alignItems: 'center' }}>
            <ActivityIndicator size="large" color={Colors.default_001} />
            <BlankSpace height={hp(1)} />
            <CustomText
              text="Uploading..."
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_4x}
              color={Colors.secondary_006}
            />
          </View>
        </View>
      );
    }

    const getRecordButtonIcon = () => {
      if (isRecording && !isPaused) return images.playpause; // Show pause icon when recording
      if (isPaused) return images.play; // Show play/resume icon when paused
      return images.microphone; // Show mic icon for start
    };

    const getButtonText = () => {
      if (isRecording && !isPaused) return 'Pause';
      if (isPaused) return 'Resume';
      return 'Start';
    };

    const canSave = recordingUri || isRecording || isPaused;

    return (
      <View
        style={{
          position: 'absolute',
          bottom: hp(4),
          width: '100%',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingHorizontal: wp(10),
        }}
      >
        {/* Reset Button */}
        <View style={{ alignItems: 'center' }}>
          <TouchableOpacity
            onPress={handleReset}
            style={{
              width: wp(15),
              height: wp(15),
              borderRadius: wp(50),
              backgroundColor: '#F1E9FF',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <CustomImage
              source={images.cross}
              height={wp(5)}
              width={wp(5)}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <BlankSpace height={hp(1)} />
          <CustomText
            text="Reset"
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_1xl}
            color={Colors.secondary_006}
          />
        </View>

        {/* Single Central Button: Start / Pause / Resume */}
        <View style={{ alignItems: 'center' }}>
          <TouchableOpacity
            onPress={handleMicPress}
            style={{
              width: wp(16),
              height: wp(16),
              borderRadius: wp(8),
              backgroundColor: Colors.default_001,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Image
              source={getRecordButtonIcon()}

              tintColor={'white'}
              style={{ height: wp(6), width: wp(6), resizeMode: 'contain' }}

            />
          </TouchableOpacity>
          <BlankSpace height={hp(1)} />
          <CustomText
            text={getButtonText()}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_1xl}
            color={Colors.secondary_006}
          />
        </View>

        {/* Save Button */}
        <View style={{ alignItems: 'center' }}>
          <TouchableOpacity
            onPress={handleSave}
            disabled={!canSave}
            style={{
              width: wp(15),
              height: wp(15),
              borderRadius: wp(50),
              backgroundColor: canSave ? '#F1E9FF' : '#F0F0F0',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <CustomImage
              source={images.tick}
              height={wp(8)}
              width={wp(8)}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <BlankSpace height={hp(1)} />
          <CustomText
            text={translate(lngKey.Save)}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_1xl}
            color={canSave ? Colors.secondary_006 : '#B0B0B0'}
          />
        </View>
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: 'white' }}>
      {Platform.OS == 'ios' && <BlankSpace height={hp(3)} />}
      {renderHeader()}
      <BlankSpace height={hp(3)} />
      {renderVoiceSection()}
      {renderBottomControls()}
    </View>
  );
};

export default VoiceNote;