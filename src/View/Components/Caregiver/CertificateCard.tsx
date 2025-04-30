import {StyleSheet, View} from 'react-native';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {useSize} from '../../../Utils/useSize';
import {ColorObject} from '../../../Model/Color/ColorName';
import {CustomImage} from '../CustomImage';
import FastImage from 'react-native-fast-image';

const CertificateCard = ({cardWidth}: {cardWidth: number}) => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const styles = makeStyles(Colors, hp, wp);
  const {getSize} = useSize();

  return (
    <View style={[styles.cardContainer, {width: cardWidth}]}>
      <FastImage
        source={require('../../../Assets/Images/certificate.png')}
        resizeMode="contain"
        style={{width: wp(34), height: wp(22), borderRadius:15}}

      />
    </View>
  );
};

export default CertificateCard;

const makeStyles = (Colors: ColorObject, hp: any, wp: any) =>
  StyleSheet.create({
    cardContainer: {
      backgroundColor: Colors.secondary_001,
      height: hp(13),
      borderRadius: 15,
      borderWidth: 0.5,
      borderColor: 'rgba(150, 103, 224, 0.15)',
      marginRight: 15,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
