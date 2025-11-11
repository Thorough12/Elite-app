import React, { useRef, useState, useEffect, useCallback } from 'react';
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
import Video, { OnPlaybackStateChangedData } from 'react-native-video';
import { CustomImage } from '../CustomImage';
import { getResponsiveValue, useResponsive } from '../../../Controller/Styles/useResponsive';
import { useVideoThumbnail } from '../../../Utils/imageExtraction';


const VideoPlayer = ({ source, paused = true, onEnd, reset = false, onGetPlaybackState }: { source: any, paused?: boolean, onEnd?: () => void, reset?: boolean, onGetPlaybackState?: (state: OnPlaybackStateChangedData) => void, }) => {
  const { wp, hp , screenWidth : width} = useResponsive();


  const playerRef = useRef<any>(null);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isBuffering, setIsBuffering] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const [hasEnded, setHasEnded] = useState(false); // Add flag to prevent multiple onEnd calls
  const controlTimeout = useRef<NodeJS.Timeout | null>(null);
  const { thumbnail, loading, error } = useVideoThumbnail(source);

  // Reset video and clear end flag when reset prop changes
  useEffect(() => {
    if (reset) {
      setHasEnded(false);
      if (playerRef.current) {
        playerRef.current.seek(0);
        setCurrentTime(0);
      }
    }
  }, [reset]);

  // Reset hasEnded when source changes
  useEffect(() => {
    setHasEnded(false);
    setIsBuffering(true);
  }, [source]);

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

  // Memoized callback to prevent multiple onEnd calls
  const handleVideoEnd = useCallback(() => {
    if (!hasEnded) {
      setHasEnded(true);
      onEnd?.();
    }
  }, [hasEnded, onEnd, currentTime, duration]);

  // Memoized callback for load event
  const handleVideoLoad = useCallback((data: any) => {
    setIsBuffering(false);
    setDuration(data.duration);
    setHasEnded(false); // Reset end flag when video loads
    showAndHideControls();
  }, []);

  // Memoized callback for progress event
  const handleProgress = useCallback((data: any) => {
    setCurrentTime(data.currentTime);
  }, []);

  // Memoized callback for buffer event
  const handleBuffer = useCallback(({ isBuffering }: { isBuffering: boolean }) => {
    setIsBuffering(isBuffering);
  }, []);

  // Memoized callback for playback state change
  const handlePlaybackStateChange = useCallback((state: OnPlaybackStateChangedData) => {
    if (onGetPlaybackState) {
      onGetPlaybackState(state);
    }
  }, [onGetPlaybackState]);

  return (
    <View style={[styles.container, {
      width: width,
      height: getResponsiveValue(width * 0.9,width * 0.5,width * 0.8,width * 0.75),
    }]}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      <TouchableWithoutFeedback style={{flex:1}} onPress={showAndHideControls}>
        <View style={[StyleSheet.absoluteFill, { marginBottom: 30 }]}>
          <Video
            key={`${source}-${reset}`} // Force remount on source or reset change
            ref={playerRef}
            source={{ uri: source }}
            style={styles.video}
            controls={true}
            paused={paused}
            poster={thumbnail && typeof thumbnail === 'string' ? thumbnail : undefined}
            onLoad={handleVideoLoad}
            onProgress={handleProgress}
            onLoadStart={() => setIsBuffering(true)}
            onEnd={handleVideoEnd}
            onBuffer={handleBuffer}
            onError={e => console.log('Video error:', e)}
            onPlaybackStateChanged={handlePlaybackStateChange}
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

          {/* Custom controls are commented out but preserved for future use */}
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
