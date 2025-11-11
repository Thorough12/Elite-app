import React, { useState } from 'react';
import { Image, StyleSheet, View, ViewStyle, ActivityIndicator, TouchableOpacity } from 'react-native';
import { CustomText } from '../CustomText';
import { BlankSpace } from '../BlankSpace';
import { textSize } from '../../../Utils/textSize';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { getOrientationValue, getResponsiveValue, useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { ColorObject } from '../../../Model/Color/ColorName';
import { Video, VideoStatus } from '../../../Types/TrainingType';
import { CustomImage } from '../CustomImage';
import { images } from '../../../Utils/ImagePath';
import { useVideoThumbnail } from '../../../Utils/imageExtraction';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { Card } from 'react-native-paper';

const ContentPlayCard = ({
  containerStyle,
  item,
  isPlaying = false,
  onPlayPause
}: {
  containerStyle?: ViewStyle,
  item: Video,
  isPlaying?: boolean,
  onPlayPause?: (playing: boolean) => void
}) => {
  const { hp, wp } = useResponsive();
  const Colors = useColor();
  const styles = makeStyles(Colors, hp, wp);
  const currentVideo = useAppSelector((state) => state.TrainingSlice.currentVideo);

  // Add state for image loading error handling
  const [imageError, setImageError] = useState(false);

  // Extract thumbnail from video URL
  const { thumbnail, loading, error } = useVideoThumbnail(item?.video_url);

  // Check if this is the current video
  const isCurrentVideo = currentVideo?.id === item?.id;

  // Determine right icon and color
  let rightIcon = null;
  let iconBg = 'transparent';

  switch (item.video_status) {
    case VideoStatus.COMPLETED:
      rightIcon = images.check;
      iconBg = '#A259FF';
      break;

    case VideoStatus.NOT_STARTED:
      if (isCurrentVideo) {
        rightIcon = isPlaying ? images.pause_icon : images.play;
        iconBg = '#A259FF';
      } else {
        rightIcon = images.play;
        iconBg = '#E6E6E6';
      }
      break;

    case VideoStatus.Started:
    case VideoStatus.ONGOING:
      if (isCurrentVideo) {
        rightIcon = isPlaying ? images.pause_icon : images.play;
        iconBg = '#A259FF';
      } else {
        rightIcon = images.play;
        iconBg = '#E6E6E6';
      }
      break;
  }

  const handlePlayPause = () => {
    if (isCurrentVideo && (item.video_status === VideoStatus.ONGOING || item.video_status === VideoStatus.NOT_STARTED)) {
      onPlayPause && onPlayPause(!isPlaying);
    }
  };

  // Enhanced image source logic with better error handling
  const getImageSource = () => {
    // If there was an error loading the thumbnail image, use fallback
    if (imageError) {
      return require('../../../Assets/Images/training_image.png');
    }

    // If still loading, show default image
    if (loading) {
      return require('../../../Assets/Images/training_image.png');
    }

    // If thumbnail exists and no extraction error, try to use it
    if (thumbnail && !error && thumbnail.path) {
      // Ensure the path is valid
      const thumbnailUri = thumbnail.path.startsWith('file://')
        ? thumbnail.path
        : `file://${thumbnail.path}`;
      return { uri: thumbnailUri };
    }

    // Fallback to default image
    return require('../../../Assets/Images/training_image.png');
  };

  // Handle image load error
  const handleImageError = () => {
    setImageError(true);
  };

  // Reset image error when item changes
  React.useEffect(() => {
    setImageError(false);
  }, [item?.id, thumbnail]);

  return (
    <>
      {isCurrentVideo ? (
        <Card
          mode={"elevated"}
          style={[
            styles.card,
            containerStyle,
          ]}
          elevation={3}
        >
          <View style={styles.row}>
            <Image
              source={getImageSource()}
              style={styles.thumbnail}
              resizeMode="cover"
              onError={handleImageError}
              defaultSource={require('../../../Assets/Images/training_image.png')}
            />
            <View style={styles.infoContainer}>
              <CustomText
                text={item?.title}
                fontSize={getResponsiveValue(textSize.small_4x,textSize.small_3x,textSize.small_3xl,textSize.small_2xl)}
                fontFamily={FontsVariant.FigtreeMedium}
                color={Colors.secondary_003}
              />
              <BlankSpace height={hp(0.5)} />
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <CustomImage
                  source={images.clock_gray}
                  height={getOrientationValue(wp(2.5),hp(2.5))}
                  width={getOrientationValue(wp(2.5),hp(2.5))}
                  resizeMode="contain"
                />
                <BlankSpace width={wp(1)} />
                <CustomText
                  text={item?.duration + ' mins'}
                  fontSize={textSize.small_3x}
                  fontFamily={FontsVariant.FigtreeRegular}
                  color={Colors.secondary_004}
                />
              </View>
            </View>
            <TouchableOpacity
              style={[styles.rightIconContainer, { backgroundColor: iconBg }]}
              onPress={handlePlayPause}
              disabled={item.video_status === VideoStatus.COMPLETED}
            >
              <Image
                source={rightIcon}
                style={{ height: hp(2), width: hp(2), tintColor: 'white' }}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>
        </Card>
      ) : (
        <View style={[styles.card, containerStyle]}>
          <View style={styles.row}>
            <Image
              source={getImageSource()}
              style={styles.thumbnail}
              resizeMode="cover"
              onError={handleImageError}
              defaultSource={require('../../../Assets/Images/training_image.png')}
            />
            <View style={styles.infoContainer}>
              <CustomText
                text={item?.title}
                fontSize={getResponsiveValue(textSize.small_4x,textSize.small_3x,textSize.small_3xl,textSize.small_2xl)}
                fontFamily={FontsVariant.FigtreeMedium}
                color={Colors.secondary_003}
              />
              <BlankSpace height={hp(0.5)} />
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <CustomImage
                  source={images.clock_gray}
                  height={getOrientationValue(wp(2.5),hp(2.5))}
                  width={getOrientationValue(wp(2.5),hp(2.5))}
                  resizeMode="contain"
                />
                <BlankSpace width={wp(1)} />
                <CustomText
                  text={item?.duration + ' mins'}
                  fontSize={textSize.small_3x}
                  fontFamily={FontsVariant.FigtreeRegular}
                  color={Colors.secondary_004}
                />
              </View>
            </View>
            <TouchableOpacity
              style={[styles.rightIconContainer, { backgroundColor: iconBg }]}
              onPress={handlePlayPause}
              disabled={item.video_status === VideoStatus.COMPLETED || item.video_status === VideoStatus.NOT_STARTED}
            >
              <Image
                source={rightIcon}
                style={{ height: hp(2), width: hp(2), tintColor: 'white' }}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </>
  );
};

const makeStyles = (
  Colors: ColorObject,
  hp: (i: number) => number,
  wp: (i: number) => number,
) =>
  StyleSheet.create({
    card: {
      backgroundColor: 'white',
      padding: 0,
      overflow: 'hidden',
      marginVertical: hp(0.1),
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 15,
      minHeight: hp(10),
    },
    thumbnail: {
      width: wp(18),
      height: wp(18),
      borderRadius: 12,
      marginRight: wp(4),
      backgroundColor: '#F3F3F3',
    },
    infoContainer: {
      flex: 1,
      justifyContent: 'center',
    },
    rightIconContainer: {
      width: getOrientationValue(hp(3.5),wp(3.5)),
      height: getOrientationValue(hp(3.5),wp(3.5)),
      borderRadius: getOrientationValue(hp(3.5) / 2,wp(3.5) /2),
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: wp(2),
    },
  });

export default ContentPlayCard;
