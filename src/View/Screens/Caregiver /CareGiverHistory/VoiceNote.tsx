// import {StyleSheet, TouchableOpacity, View} from 'react-native';
// import React from 'react';
// import {useResponsive} from '../../../../Controller/Styles/useResponsive';
// import {useColor} from '../../../../Model/Color/useColor';
// import {useSize} from '../../../../Utils/useSize';
// import CommonHeader from '../../../Components/CommonHeader';
// import {CustomImage} from '../../../Components/CustomImage';
// import {images} from '../../../../Utils/ImagePath';
// import {BlankSpace} from '../../../Components/BlankSpace';
// import {CustomText} from '../../../Components/CustomText';
// import {FontsVariant} from '../../../../Utils/fontsVariant';
// import {textSize} from '../../../../Utils/textSize';

// const VoiceNote = () => {
//   const {wp, hp} = useResponsive();
//   const Colors = useColor();
//   const {getSize} = useSize();

//   const styles = StyleSheet.create({});

//   const renderHeader = () => {
//     return <CommonHeader title={'Voice Note'} isBack={true} />;
//   };

//   const renderVoiceSection = () => {
//     return (
//       <View style={{alignSelf: 'center'}}>
//         <CustomImage
//           source={images.soundrecord}
//           resizeMode="contain"
//           height={wp(100)}
//           width={wp(100)}
//         />
//         <CustomText
//           text={'00:15:00'}
//           fontFamily={FontsVariant.FigtreeSemiBold}
//           fontSize={textSize.medium_2x}
//           color={Colors.secondary_006}
//           style={{textAlign: 'center', bottom: hp(8)}}
//         />
//       </View>
//     );
//   };

//   const renderBottomControls = () => {
//     return (
//       <View
//         style={{
//           position: 'absolute',
//           bottom: hp(4),
//           width: '100%',
//           flexDirection: 'row',
//           justifyContent: 'space-between',
//           alignItems: 'center',
//           paddingHorizontal: wp(10),
//         }}>
//         <View style={{alignItems: 'center'}}>
//           <TouchableOpacity
//             style={{
//               width: wp(15),
//               height: wp(15),
//               borderRadius: wp(50),
//               backgroundColor: '#F1E9FF',
//               justifyContent: 'center',
//               alignItems: 'center',
//             }}>
//             <CustomImage
//               source={images.cross}
//               height={wp(5)}
//               width={wp(5)}
//               resizeMode="contain"
//             />
//           </TouchableOpacity>
//           <BlankSpace height={hp(1)} />
//           <CustomText
//             text="Stop"
//             fontFamily={FontsVariant.FigtreeRegular}
//             fontSize={textSize.small_1xl}
//             color={Colors.secondary_006}
//           />
//         </View>

//         <View style={{alignItems: 'center'}}>
//           <TouchableOpacity
//             style={{
//               width: wp(14),
//               height: wp(14),
//               borderRadius: wp(7),
//               backgroundColor: Colors.default_001,
//               justifyContent: 'center',
//               alignItems: 'center',
//             }}>
//             <CustomImage
//               source={images.playpause}
//               height={wp(5)}
//               width={wp(5)}
//               resizeMode="contain"
//             />
//           </TouchableOpacity>
//           <BlankSpace height={hp(1)} />
//           <CustomText
//             text="Pause"
//             fontFamily={FontsVariant.FigtreeRegular}
//             fontSize={textSize.small_1xl}
//             color={Colors.secondary_006}
//           />
//         </View>

//         <View style={{alignItems: 'center'}}>
//           <TouchableOpacity
//             style={{
//               width: wp(15),
//               height: wp(15),
//               borderRadius: wp(50),
//               backgroundColor: '#F1E9FF',
//               justifyContent: 'center',
//               alignItems: 'center',
//             }}>
//             <CustomImage
//               source={images.tick}
//               height={wp(8)}
//               width={wp(8)}
//               resizeMode="contain"
//             />
//           </TouchableOpacity>
//           <BlankSpace height={hp(1)} />
//           <CustomText
//             text="Done"
//             fontFamily={FontsVariant.FigtreeRegular}
//             fontSize={textSize.small_1xl}
//             color={Colors.secondary_006}
//           />
//         </View>
//       </View>
//     );
//   };

//   return (
//     <View style={{flex: 1}}>
//       {renderHeader()}
//       <BlankSpace height={hp(3)} />
//       {renderVoiceSection()}
//       {renderBottomControls()}
//     </View>
//   );
// };

// export default VoiceNote;



import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Dimensions,
  Alert,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import AudioRecorderPlayer from 'react-native-audio-recorder-player';

const { width } = Dimensions.get('window');
const audioRecorderPlayer = AudioRecorderPlayer;

const VoiceNoteScreen = () => {
  const [recordingUri, setRecordingUri] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0);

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
        setDuration(e.current_position);
        return;
      });

      setRecordingUri(result);
      setIsRecording(true);
    } catch (e) {
      console.log('Error starting recording:', e);
    }
  };

  const onStopRecord = async () => {
    try {
      const result = await audioRecorderPlayer.stopRecorder();
      audioRecorderPlayer.removeRecordBackListener();
      setIsRecording(false);
      setRecordingUri(result);
    } catch (e) {
      console.log('Error stopping recording:', e);
    }
  };

  const onStartPlay = async () => {
    try {
      await audioRecorderPlayer.startPlayer(recordingUri);
      audioRecorderPlayer.setVolume(1.0);
      audioRecorderPlayer.addPlayBackListener((e) => {
        setPosition(e.current_position);
        setDuration(e.duration);
        if (e.current_position >= e.duration) {
          onStopPlay();
        }
        return;
      });
      setIsPlaying(true);
    } catch (e) {
      console.log('Error playing recording:', e);
    }
  };

  const onPausePlay = async () => {
    await audioRecorderPlayer.pausePlayer();
    setIsPlaying(false);
  };

  const onStopPlay = async () => {
    await audioRecorderPlayer.stopPlayer();
    audioRecorderPlayer.removePlayBackListener();
    setIsPlaying(false);
    setPosition(0);
  };

  const handleMainButtonPress = () => {
    if (isRecording) {
      onStopRecord();
    } else if (recordingUri && isPlaying) {
      onPausePlay();
    } else if (recordingUri && !isPlaying) {
      onStartPlay();
    } else {
      onStartRecord();
    }
  };

  const handleStop = () => {
    if (isRecording) {
      onStopRecord();
    } else {
      onStopPlay();
      setRecordingUri('');
      setDuration(0);
      setPosition(0);
    }
  };

  const handleDone = () => {
    if (recordingUri) {
      Alert.alert('Recording Saved', `File saved at: ${recordingUri}`);
    } else {
      Alert.alert('No Recording', 'Please record a voice note first.');
    }
  };

  const formatTime = (millis: number) => {
    const totalSeconds = Math.floor(millis / 1000);
    const minutes = Math.floor(totalSeconds / 60)
      .toString()
      .padStart(2, '0');
    const seconds = (totalSeconds % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
  };

  const getMainButtonIcon = () => {
    if (isRecording) return 'stop';
    if (isPlaying) return 'pause';
    return recordingUri ? 'play' : 'mic';
  };

  const getDisplayTime = () => {
    if (isRecording) return formatTime(duration);
    if (recordingUri) return formatTime(position);
    return '00:00';
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f7ff" />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton}>
          {/* <Ionicons name="chevron-back" size={24} color="#333" /> */}
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Voice Note</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.content}>
        <TouchableOpacity
          style={[
            styles.micButton,
            isRecording && styles.micButtonRecording,
            recordingUri && !isRecording && styles.micButtonPlaying,
          ]}
          onPress={handleMainButtonPress}
        >
          {/* <Ionicons name={getMainButtonIcon()} size={32} color="#fff" /> */}
        </TouchableOpacity>
        <Text style={styles.timer}>{getDisplayTime()}</Text>
      </View>

      <View style={styles.bottomControls}>
        <TouchableOpacity style={styles.controlButton} onPress={handleStop}>
          {/* <Ionicons name="close" size={24} color="#666" /> */}
          <Text style={styles.controlText}>Stop</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.controlButton, styles.pauseButton]}
          onPress={handleMainButtonPress}
        >
          {/* <Ionicons name={getMainButtonIcon()} size={24} color="#fff" /> */}
          <Text style={styles.pauseText}>
            {isRecording ? 'Stop' : recordingUri ? (isPlaying ? 'Pause' : 'Play') : 'Record'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.controlButton} onPress={handleDone}>
          {/* <Ionicons name="checkmark" size={24} color="#666" /> */}
          <Text style={styles.controlText}>Done</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.homeIndicator} />
    </View>
  );
};

const styles = StyleSheet.create({
  // Use same styles from your original code...
  container: {
    flex: 1,
    backgroundColor: '#f8f7ff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    alignItems: 'center',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  micButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#8B5CF6',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    marginBottom: 40,
  },
  micButtonRecording: {
    backgroundColor: '#EF4444',
  },
  micButtonPlaying: {
    backgroundColor: '#10B981',
  },
  timer: {
    fontSize: 28,
    color: '#333',
    fontWeight: '300',
  },
  bottomControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingBottom: 40,
    paddingHorizontal: 40,
  },
  controlButton: {
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  controlText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  pauseButton: {
    backgroundColor: '#8B5CF6',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 25,
  },
  pauseText: {
    fontSize: 12,
    color: 'white',
    marginTop: 4,
    fontWeight: '600',
  },
  homeIndicator: {
    width: 134,
    height: 5,
    backgroundColor: '#000',
    borderRadius: 2.5,
    alignSelf: 'center',
    marginBottom: 8,
    opacity: 0.3,
  },
});

export default VoiceNoteScreen;

