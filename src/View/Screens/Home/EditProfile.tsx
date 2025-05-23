import {ScrollView, StyleSheet, Text, View} from 'react-native';
import React from 'react';
import Background from '../../Components/Background';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {SizeType, useSize} from '../../../Utils/useSize';
import CommonHeader from '../../Components/CommonHeader';
import {BlankSpace} from '../../Components/BlankSpace';
import {InputField, InputVariant} from '../../Components/InputField';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {textSize} from '../../../Utils/textSize';
import {images} from '../../../Utils/ImagePath';
import {CustomDropdown} from '../../Components/CustomDropdown';
import {Dropdowndata} from '../../Components/Const';
import {CustomText} from '../../Components/CustomText';
import {Button, ButtonVariant} from '../../Components/Button';

const EditProfile = () => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  const styles = StyleSheet.create({});

  const renderHeader = () => {
    return <CommonHeader title={'Edit Details'} isBack={true} />;
  };

  const renderInputFields = () => {
    return (
      <View style={{paddingHorizontal: wp(5)}}>
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={'Enter first name'}
          keyboardType="default"
          label={'First Name'}
          leftIcon={true}
          leftImage={images.user}
        />
        <BlankSpace height={hp(2)} />
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={'Enter last name'}
          keyboardType="default"
          label={'Last Name'}
          leftIcon={true}
          leftImage={images.user}
        />
        <BlankSpace height={hp(2)} />
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={'Enter email address'}
          keyboardType="default"
          label={'Email Address'}
          leftIcon={true}
          leftImage={images.email1}
        />
        <BlankSpace height={hp(2)} />
        <CustomDropdown
          label={'Gender'}
          data={Dropdowndata}
          placeholder={'Select gender'}
          leftIcon={images.gender}
        />
        <BlankSpace height={hp(2)} />
        <CustomText
          text={'Date of Birth'}
          fontFamily={FontsVariant.FigtreeSemiBold}
          fontSize={textSize.small_4x}
          color={Colors.secondary_003}
        />
        <BlankSpace height={hp(1)} />
        <View style={{flexDirection: 'row'}}>
          <InputField
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={'DD'}
            keyboardType="default"
            width={wp(20)}
          />
          <BlankSpace width={wp(1)} />
          <InputField
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={'MM'}
            keyboardType="default"
            width={wp(20)}
          />
          <BlankSpace width={wp(1)} />
          <InputField
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={'YYYY'}
            keyboardType="default"
            width={wp(20)}
          />
        </View>
        <BlankSpace height={hp(2)} />
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={'Enter Address'}
          keyboardType="default"
          label={'Address'}
          leftIcon={true}
          leftImage={images.locationmarker}
        />
        <BlankSpace height={hp(2)} />
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={'English'}
          keyboardType="default"
          label={'Primary language'}
          leftIcon={true}
          leftImage={images.languageselect}
        />
        <BlankSpace height={hp(2)} />
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={'Enter medical condition'}
          keyboardType="default"
          label={'Medical conditions'}
          leftIcon={true}
          leftImage={images.stheto}
        />
        <BlankSpace height={hp(2)} />
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={'Enter notes'}
          keyboardType="default"
          label={'Medical notes'}
          leftIcon={true}
          leftImage={images.writenote}
        />
      </View>
    );
  };

  const renderButton = () => {
    return (
      <View style={{paddingHorizontal: wp(5)}}>
        <Button
          titleSize={getSize(SizeType.small_5x)}
          height={hp(6.9)}
          width={wp(90)}
          title="Save"
          onPress={() => console.log('test1')}
          variant={ButtonVariant.defaultBackground}
        />
      </View>
    );
  };
  return (
    <Background isFullWidthEnabled={true}>
      {renderHeader()}
      <BlankSpace height={hp(7)} />
      <ScrollView
        contentContainerStyle={{paddingBottom: hp(2)}}
        showsVerticalScrollIndicator={false}>
        {renderInputFields()}
        <BlankSpace height={hp(4)} />
        {renderButton()}
      </ScrollView>
    </Background>
  );
};

export default EditProfile;
