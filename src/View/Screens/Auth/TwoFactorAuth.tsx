import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {createRef, useState} from 'react';
import Background from '../../Components/Background';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {SizeType, useSize} from '../../../Utils/useSize';
import {CustomText} from '../../Components/CustomText';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {textSize} from '../../../Utils/textSize';
import {BlankSpace} from '../../Components/BlankSpace';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import {produce} from 'immer';
import {Button, ButtonVariant} from '../../Components/Button';
import {CustomImage} from '../../Components/CustomImage';
import {images} from '../../../Utils/ImagePath';
import {useTranslate} from '../../../i18n/useTranslate';
import {lngKey} from '../../../i18n/lngKey';

type Props = NativeStackScreenProps<ScreenParamList, Screens.TwoFactorAuth>;
const TwoFactorAuth = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {translate} = useTranslate();
  const {getSize} = useSize();
  const styles = StyleSheet.create({});

  const TPIN_INPUTSIZE = 6;

  const [tpin, setTpin] = useState<string[]>(Array(TPIN_INPUTSIZE).fill(''));
  const [confirmTpin, setConfirmTpin] = useState<string[]>(
    Array(TPIN_INPUTSIZE).fill(''),
  );

  const [inputRefs, setInputRefs] = useState(
    Array(TPIN_INPUTSIZE * 2)
      .fill('')
      .map(() => createRef<TextInput>()),
  );

  const renderTPINInput = (isRetype: boolean) => {
    const input_JSX: JSX.Element[] = [];

    let curr_index = 0;
    let max_limit: number = TPIN_INPUTSIZE;

    //if retype tpin continue than
    if (isRetype) {
      curr_index = TPIN_INPUTSIZE;
      max_limit = TPIN_INPUTSIZE * 2;
    }

    for (let i = curr_index; i < max_limit; i++) {
      input_JSX.push(
        <TextInput
          // caretHidden={true}
          ref={inputRefs[i]}
          key={i}
          maxLength={1}
          value={!isRetype ? tpin[i] : confirmTpin[i - TPIN_INPUTSIZE]}
          keyboardType="numeric"
          placeholder="0"
          textAlign="center"
          multiline={true}
          placeholderTextColor={Colors.secondary_004}
          style={{
            width: wp(13.5),
            height: wp(15),
            borderWidth: wp(0.2),
            borderColor: Colors.secondary_005,
            borderRadius: wp(5),
            backgroundColor: Colors.secondary_001,
            color: Colors.secondary_002,
            textAlign: 'center',
            fontSize: textSize.medium_1x,
            fontFamily: FontsVariant.FigtreeRegular,
            marginLeft: i === 6 ? 0 : wp(2),
            right: wp(6),
          }}
          onKeyPress={({nativeEvent: {key}}) => {
            // update tpin
            !isRetype
              ? setTpin(
                  produce(draft => {
                    draft[i] = key === 'Backspace' ? '' : key;
                    return draft;
                  }),
                )
              : setConfirmTpin(
                  produce(draft => {
                    draft[i - TPIN_INPUTSIZE] = key === 'Backspace' ? '' : key;
                    return draft;
                  }),
                );

            //change focus of tpin
            if (key === 'Backspace') {
              inputRefs[i - 1]?.current?.focus();
            } else {
              inputRefs[i + 1]?.current?.focus();
            }
          }}
        />,
      );
    }
    return (
      <View
        style={{
          width: wp(60),
          flexDirection: 'row',
          justifyContent: 'space-between',
          paddingHorizontal: wp(5),
        }}>
        {input_JSX}
      </View>
    );
  };

  const renderTitle = () => {
    return (
      <>
        <View>
          <CustomText
            text={'Two-Factor\nAuthentication'}
            fontFamily={FontsVariant.FigtreeBold}
            fontSize={textSize.extraLarge_1x}
            color={Colors.secondary_006}
          />
          <BlankSpace height={hp(1)} />
          <CustomText
            text={'Enter the six digit code from your authentication'}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_3x}
            color={Colors.secondary_003}
          />
        </View>
      </>
    );
  };

  const renderButton = () => {
    return (
      <>
        <Button
          titleSize={getSize(SizeType.small_5x)}
          height={hp(6.9)}
          width={wp(90)}
          title={'Verify'}
          onPress={() => navigation.navigate(Screens.TabScreen)}
          variant={ButtonVariant.defaultBackground}
        />
      </>
    );
  };
  return (
    <Background>
      <BlankSpace height={hp(8)} />
      {renderTitle()}
      <BlankSpace height={hp(5)} />
      <CustomText
        text={'Enter the code'}
        fontSize={textSize.small_4x}
        fontFamily={FontsVariant.FigtreeSemiBold}
        color={Colors.secondary_003}
      />
      <BlankSpace height={hp(1)} />
      {renderTPINInput(true)}
      <BlankSpace height={hp(3)} />
      {renderButton()}
      <BlankSpace height={hp(5)} />
      <TouchableOpacity style={{flexDirection: 'row', alignSelf: 'center'}}>
        <CustomImage
          source={images.backicon}
          resizeMode="contain"
          height={wp(5)}
          width={wp(5)}
        />
        <BlankSpace width={wp(2)} />
        <CustomText
          onPress={() => navigation.replace(Screens.SignIn)}
          text={translate(lngKey.Backtosignin)}
          fontFamily={FontsVariant.FigtreeRegular}
          color={Colors.secondary_003}
          fontSize={textSize.small_4x}
        />
      </TouchableOpacity>
    </Background>
  );
};

export default TwoFactorAuth;
