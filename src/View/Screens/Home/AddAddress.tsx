import {StyleSheet, View} from 'react-native';
import React from 'react';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {SizeType, useSize} from '../../../Utils/useSize';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import Background from '../../Components/Background';
import CommonHeader from '../../Components/CommonHeader';
import {InputField, InputVariant} from '../../Components/InputField';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {textSize} from '../../../Utils/textSize';
import {images} from '../../../Utils/ImagePath';
import {BlankSpace} from '../../Components/BlankSpace';
import {Button, ButtonVariant} from '../../Components/Button';
import {useTranslate} from '../../../i18n/useTranslate';
import {lngKey} from '../../../i18n/lngKey';

type Props = NativeStackScreenProps<ScreenParamList, Screens.AddAddress>;
const AddAddress = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {translate} = useTranslate();
  const {getSize} = useSize();
  const styles = StyleSheet.create({});

  const renderHeader = () => {
    return (
      <CommonHeader
        title={translate(lngKey.EnterCompleteAddress)}
        isBack={true}
      />
    );
  };

  const renderInputFields = () => {
    return (
      <View style={{paddingHorizontal: wp(6)}}>
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={translate(lngKey.Enterhouseno)}
          keyboardType="default"
          label={translate(lngKey.HouseFlatBuildingNo)}
          leftIcon={true}
          leftImage={images.locationmarker}
        />
        <BlankSpace height={hp(2)} />
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={translate(lngKey.Enterroadname)}
          keyboardType="default"
          label={translate(lngKey.RoadNameArea)}
          leftIcon={true}
          leftImage={images.locationmarker}
        />
        <BlankSpace height={hp(2)} />
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={translate(lngKey.Enterpincode)}
          keyboardType="default"
          label={translate(lngKey.Pincode)}
          leftIcon={true}
          leftImage={images.locationmarker}
        />
        <BlankSpace height={hp(2)} />
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={translate(lngKey.Enterfullname)}
          keyboardType="default"
          label={translate(lngKey.FullName)}
          leftIcon={true}
          leftImage={images.user}
        />
        <BlankSpace height={hp(2)} />
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={translate(lngKey.Enterphone)}
          keyboardType="default"
          label={translate(lngKey.PhoneNumber)}
          leftIcon={true}
          leftImage={images.phone}
        />
      </View>
    );
  };

  const renderButton = () => {
    return (
      <>
        <View
          style={{
            position: 'absolute',
            bottom: wp(6),
            alignSelf: 'center',
          }}>
          <Button
            titleSize={getSize(SizeType.small_4x)}
            height={hp(6.9)}
            width={wp(90)}
            title={translate(lngKey.Book)}
            onPress={() => console.log('test1')}
            variant={ButtonVariant.defaultBackground}
          />
        </View>
      </>
    );
  };
  return (
    <Background isFullWidthEnabled={true}>
      {renderHeader()}
      <BlankSpace height={hp(8)} />
      {renderInputFields()}
      {renderButton()}
    </Background>
  );
};

export default AddAddress;
