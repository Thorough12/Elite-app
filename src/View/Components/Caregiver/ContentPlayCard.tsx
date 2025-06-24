import { Image, StyleSheet, View, ViewStyle, ActivityIndicator } from 'react-native';
import { CustomText } from '../CustomText';
import { BlankSpace } from '../BlankSpace';
import { textSize } from '../../../Utils/textSize';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { ColorObject } from '../../../Model/Color/ColorName';
import { Video } from '../../../Types/TrainingType';
import { CustomImage } from '../CustomImage';
import { images } from '../../../Utils/ImagePath';
import { useVideoThumbnail } from '../../../Utils/imageExtraction';
import { colorLog } from '../../../Utils/colorLog';

const ContentPlayCard = ({ containerStyle, item }: { containerStyle?: ViewStyle, item: Video }) => {
  const { hp, wp } = useResponsive();
  const Colors = useColor();
  const styles = makeStyles(Colors, hp, wp);

  // Extract thumbnail from video URL
  const { thumbnail, loading, error } = useVideoThumbnail(item?.video_url);

  // colorLog.green('Video URL', item?.video_url);

  // Determine image source
  const getImageSource = () => {
    if (loading) {
      return require('../../../Assets/Images/training_image.png');
    }

    if (thumbnail && !error) {
      return { uri: `file://${thumbnail.path}` };
    }

    // Fallback to default image if no video URL or error
    return require('../../../Assets/Images/training_image.png');
  };

  return (
    <View
      style={[{
        flexDirection: 'row',
        flex: 1,
        alignItems: 'center',
        padding: 15,
        height: hp(13),
        backgroundColor: Colors.secondary_001,
      }, containerStyle]}>
      <View style={{ flex: 1, marginRight: 15, position: 'relative' }}>
        <Image
          source={getImageSource()}
          style={{ height: '100%', width: '100%', borderRadius: 15 }}
          resizeMode="cover"
        />

        {/* Loading indicator overlay */}
        {loading && (
          <View style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            borderRadius: 15,
          }}>
            <ActivityIndicator size="small" color={Colors.default_001} />
          </View>
        )}

        {/* Play button overlay */}
        <View style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: [{ translateX: -15 }, { translateY: -15 }],
          width: 30,
          height: 30,
          borderRadius: 15,
          backgroundColor: 'rgba(0, 0, 0, 0.6)',
          justifyContent: 'center',
          alignItems: 'center',
        }}>
          <CustomImage
            source={require('../../../Assets/Images/play.png')}
            height={15}
            width={15}
            resizeMode="contain"
          />
        </View>
      </View>
      <View style={styles.content}>

        <CustomText
          text={item?.title}
          fontSize={textSize.small_4x}
          fontFamily={FontsVariant.FigtreeMedium}
          color={Colors.secondary_003}
        />

        <BlankSpace height={hp(0.5)} />

        <View style={{ flexDirection: 'row', alignItems: 'center' }}>

          <CustomImage
            source={images.clock_gray}
            height={wp(2.5)}
            width={wp(2.5)}
            resizeMode="contain"
          // tintColor={Colors.secondary_054}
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
      <View style={{ flex: 0.5 }}>
        <View
          style={{
            height: hp(3.5),
            width: hp(3.5),
            borderRadius: hp(3.5) / 2,
            borderWidth: 1,
            borderColor: Colors.default_001,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Image
            source={require('../../../Assets/Images/right_top.png')}
            style={{ height: hp(2.5), width: hp(2.5) }}
            resizeMode="cover"
          />
        </View>
      </View>
    </View>
  );
};

const makeStyles = (
  Colors: ColorObject,
  hp: (i: number) => number,
  wp: (i: number) => number,
) =>
  StyleSheet.create({
    container: {
      backgroundColor: Colors.secondary_050,
      flex: 1,
    },
    content: {
      flex: 2,
    },
    headerRow: {
      //   flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
  });

export default ContentPlayCard;
