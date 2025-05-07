import {StyleSheet, Text, View} from 'react-native';
import React, {useState} from 'react';
import {useResponsive} from '../../../../Controller/Styles/useResponsive';
import {useColor} from '../../../../Model/Color/useColor';
import {SizeType, useSize} from '../../../../Utils/useSize';
import CommonHeader from '../../../Components/CommonHeader';
import {InputField, InputVariant} from '../../../Components/InputField';
import {textSize} from '../../../../Utils/textSize';
import {produce} from 'immer';
import {BlankSpace} from '../../../Components/BlankSpace';
import {Button, ButtonVariant} from '../../../Components/Button';

const WrittenNote = () => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();

  const [writtenNotes, setShowWrittenNotes] = useState<{
    note: string;
  }>({
    note: '',
  });
  const styles = StyleSheet.create({});

  const renderHeader = () => {
    return (
      <>
        <CommonHeader title="Written Note" isBack={true} />
      </>
    );
  };

  const renderInputField = () => {
    return (
      <View style={{paddingHorizontal: wp(5.5)}}>
        <InputField
          height={hp(25)}
          inputTextSize={textSize.small_3x}
          variant={InputVariant.SECONDARY}
          label={'Write a Note'}
          placeHolder={'Write your notes|'}
          keyboardType="default"
          multiline={true}
          textAlignVertical="top"
          style={{paddingVertical: wp(4)}}
          borderRadius={wp(2.5)}
          onChangeText={txt =>
            setShowWrittenNotes(
              produce(draft => {
                draft.note = txt;
              }),
            )
          }
        />
      </View>
    );
  };

  const renderButton = () => {
    return (
      <View
        style={{
          position: 'absolute',
          bottom: wp(10),
          alignSelf: 'center',
        }}>
        <Button
          titleSize={getSize(SizeType.small_4x)}
          height={hp(6.9)}
          width={wp(90)}
          title={'Submit'}
          onPress={() => console.log('test')}
          variant={ButtonVariant.defaultBackground}
        />
      </View>
    );
  };
  return (
    <>
      {renderHeader()}
      <BlankSpace height={hp(8)} />
      {renderInputField()}
      {renderButton()}
    </>
  );
};

export default WrittenNote;
