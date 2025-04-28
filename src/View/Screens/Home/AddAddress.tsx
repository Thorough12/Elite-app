import {StyleSheet, Text, View} from 'react-native';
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

type Props = NativeStackScreenProps<ScreenParamList, Screens.AddAddress>;
const AddAddress = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  const styles = StyleSheet.create({});

  const renderHeader = () => {
    return <CommonHeader title={'Enter Complete Address'} isBack={true} />;
  };

  const renderInputFields = () => {
    return (
      <View style={{paddingHorizontal: wp(6)}}>
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={'Enter house no.'}
          keyboardType="default"
          label={'House/ Flat/ Building No.'}
          leftIcon={true}
          leftImage={images.locationmarker}
        />
        <BlankSpace height={hp(2)} />
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={'Enter road name'}
          keyboardType="default"
          label={'Road Name/ Area'}
          leftIcon={true}
          leftImage={images.locationmarker}
        />
        <BlankSpace height={hp(2)} />
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={'Enter pincode'}
          keyboardType="default"
          label={'Pincode'}
          leftIcon={true}
          leftImage={images.locationmarker}
        />
        <BlankSpace height={hp(2)} />
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={'Enter full name'}
          keyboardType="default"
          label={'Full Name'}
          leftIcon={true}
          leftImage={images.user}
        />
        <BlankSpace height={hp(2)} />
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={'Enter phone number'}
          keyboardType="default"
          label={'Phone Number'}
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
            title={'Book'}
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
