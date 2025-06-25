import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Text,
  ActivityIndicator,
  StatusBar,
  TouchableWithoutFeedback,
  GestureResponderEvent,
} from 'react-native';
import Video from 'react-native-video';
import { CustomImage } from '../CustomImage';
import { useResponsive } from '../../../Controller/Styles/useResponsive';

const { width } = Dimensions.get('window');

const VideoPlayer = ({ source, paused = true, onEnd, reset = false }: { source: any, paused?: boolean, onEnd?: () => void, reset?: boolean }) => {
  const { wp, hp } = useResponsive();

  const playerRef = useRef<any>(null);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isBuffering, setIsBuffering] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const controlTimeout = useRef<NodeJS.Timeout | null>(null);

  // Reset video to beginning when reset prop changes
  useEffect(() => {
    if (reset && playerRef.current) {
      playerRef.current.seek(0);
      setCurrentTime(0);
    }
  }, [reset]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m < 10 ? '0' + m : m}:${s < 10 ? '0' + s : s}`;
  };

  const showAndHideControls = () => {
    setShowControls(true);
    if (controlTimeout.current) clearTimeout(controlTimeout.current);
    controlTimeout.current = setTimeout(() => setShowControls(false), 3000);
  };

  const handleSeek = (evt: GestureResponderEvent) => {
    const touchX = evt.nativeEvent.locationX;
    const percent = touchX / width;
    const newTime = percent * duration;
    playerRef.current?.seek(newTime);
    setCurrentTime(newTime);
  };

  return (
    <View style={styles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      <TouchableWithoutFeedback onPress={showAndHideControls}>
        <View style={[StyleSheet.absoluteFill, { marginBottom: 30 }]}>
          {/* <Video
            ref={playerRef}
            source={{ uri: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' }}
            style={styles.video}
            resizeMode="cover"
            paused={paused}
            muted={false}
            controls={false}
            repeat={false}
            onLoad={data => {
              setIsBuffering(false);
              setDuration(data.duration);
              showAndHideControls();
            }}
            onProgress={data => setCurrentTime(data.currentTime)}
            onLoadStart={() => setIsBuffering(true)}
            onBuffer={({ isBuffering }) => setIsBuffering(isBuffering)}
            onError={e => console.log('Video error:', e)}
          /> */}

          <Video
            ref={playerRef}
            source={{ uri: source }}
            // style={{ width: '100%', aspectRatio: 16 / 9 }}
            style={styles.video}
            controls={true}
            paused={paused}
            onProgress={data => setCurrentTime(data.currentTime)}
            onLoadStart={() => setIsBuffering(true)}
            onEnd={() => {
              console.log('Video ended');
              onEnd?.();
            }}
            // onEnd={onEnd}
            onBuffer={({ isBuffering }) => setIsBuffering(isBuffering)}
            onError={e => console.log('Video error:', e)}
          />

          {isBuffering && (
            <ActivityIndicator
              size="large"
              color="#fff"
              style={[
                StyleSheet.absoluteFillObject,
                { justifyContent: 'center', alignItems: 'center' },
              ]}
            />
          )}

          {/* {showControls && (
            <>
              <View style={styles.overlay}>
                <TouchableOpacity
                  onPress={togglePlay}
                  style={styles.playButton}>
                  {!paused ? <CustomImage
                    source={require('../../../Assets/Images/video_play.png')}
                    height={wp(8)}
                    width={wp(8)}
                    resizeMode="contain"
                  /> : <CustomImage
                    source={require('../../../Assets/Images/video_pause.png')}
                    height={wp(8)}
                    width={wp(8)}
                    resizeMode="contain"
                  />}

                </TouchableOpacity>
              </View>

              <View style={styles.bottomBar}>
                <Text style={styles.time}>{formatTime(currentTime)}</Text>

                <TouchableWithoutFeedback onPress={handleSeek}>
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progress,
                        { width: `${(currentTime / duration) * 100}%` },
                      ]}
                    />
                    <TouchableOpacity
                      onPress={handleSeek}
                      hitSlop={{ top: 10, left: 10, right: 10 }}
                      style={[
                        styles.thumb,
                        {
                          left: `${(currentTime / duration) * 100}%`,
                          transform: [{ translateX: -6 }],
                        },
                      ]}
                    />
                  </View>
                </TouchableWithoutFeedback>

                <Text style={styles.time}>{formatTime(duration)}</Text>
              </View>
            </>
          )} */}
        </View>
      </TouchableWithoutFeedback>
    </View>
  );
};

export default VideoPlayer;

const styles = StyleSheet.create({
  container: {
    width: width,
    height: width * 0.9,
    backgroundColor: '#000',
  },
  video: {
    width: '100%',
    height: '100%',

  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  playButton: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 64,
    width: 64,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderWidth: 1,
    borderRadius: 64 / 2,
    borderColor: 'rgba(255, 255, 255, 1)'
  },
  bottomBar: {
    position: 'absolute',
    bottom: 30,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    marginHorizontal: 8,
    borderRadius: 2,
    position: 'relative',
  },
  progress: {
    height: 4,
    backgroundColor: '#fff',
    borderRadius: 2,
  },
  thumb: {
    position: 'absolute',
    top: -4,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#fff',
  },
  time: {
    color: '#fff',
    fontSize: 12,
    width: 40,
    textAlign: 'center',
  },
});
