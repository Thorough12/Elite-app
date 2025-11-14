import { StyleSheet, View } from 'react-native';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { useSize } from '../../../Utils/useSize';
import { ColorObject } from '../../../Model/Color/ColorName';
import { CustomImage } from '../CustomImage';
import FastImage from 'react-native-fast-image';
import { Certificate } from '../../../Types/CaregiverType';
import { getResponsiveValue } from '../../../Controller/Styles/useResponsive';


const CertificateCard = ({ cardWidth, item, cardHeight, }: { cardWidth: number, item: Certificate, cardHeight: number }) => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const styles = makeStyles(Colors, hp, wp);
  const { getSize } = useSize();

  return (
    <View style={[styles.cardContainer, { width: cardWidth, height: cardHeight }]}>
      <FastImage
        source={item.certificate_url_image ? { uri: item.certificate_url_image } : require('../../../Assets/Images/training_image.png')}
        resizeMode="contain"
        style={{ width: wp(30), height: wp(22), borderRadius: 15 }}

      />
      {/* 
      <PDFView
        fadeInDuration={250.0}
        style={{ flex: 1 }}
        resource={item.certificate_url}
        resourceType={'url'}
        onLoad={() => console.log(`PDF rendered from ${item.certificate_url}`)}
        onError={(error) => console.log('Cannot render PDF', error)}
      /> */}

    </View>
  );
};

export default CertificateCard;

const makeStyles = (Colors: ColorObject, hp: any, wp: any) =>
  StyleSheet.create({
    cardContainer: {
      backgroundColor: Colors.secondary_001,
      height: hp(13),
      // height: getResponsiveValue(hp(13), hp(13), hp(13), hp(13)),
      borderRadius: 15,
      borderWidth: 0.5,
      borderColor: 'rgba(150, 103, 224, 0.15)',
      marginRight: 15,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
