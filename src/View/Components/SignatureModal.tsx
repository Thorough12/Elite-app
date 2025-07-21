import React, { useRef } from 'react';
import { StyleSheet, View, Modal, TouchableOpacity } from 'react-native';
import SignatureCanvas from 'react-native-signature-canvas';
import { useResponsive } from '../../Controller/Styles/useResponsive';
import { CustomText } from './CustomText';
import { FontsVariant } from '../../Utils/fontsVariant';
import { textSize } from '../../Utils/textSize';
import { useColor } from '../../Model/Color/useColor';
import { BlankSpace } from './BlankSpace';
import { Button, ButtonVariant } from './Button';
import { SizeType, useSize } from '../../Utils/useSize';

interface SignatureModalProps {
  visible: boolean;
  onClose: () => void;
  onSignature: (signature: string) => void;
  title?: string;
}

const SignatureModal: React.FC<SignatureModalProps> = ({
  visible,
  onClose,
  onSignature,
  title = 'Draw your signature',
}) => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { getSize } = useSize();
  const ref = useRef<any>(null);

  const handleSignature = (signature: string) => {
    console.log('signature from signature model',signature)
    onSignature(signature);
    onClose();
  };

  const handleClear = () => {
    ref.current?.clearSignature();
  };

  const handleConfirm = () => {
    ref.current?.readSignature();
  };

  const handleEmpty = () => {
    console.log('Empty signature');
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}>
      <View style={styles.centeredView}>
        <View style={styles.modalView}>
          <CustomText
            text={title}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={textSize.medium_1x}
            color={Colors.secondary_003}
          />
          <BlankSpace height={hp(2)} />
          <View style={{ width: wp(80), height: hp(45), backgroundColor: '#fff', borderRadius: 8, overflow: 'hidden' }}>
            <SignatureCanvas
              ref={ref}
              onOK={handleSignature}
              onEmpty={handleEmpty}
              descriptionText=""
              penColor="#000"
              backgroundColor="#fff"
              webStyle={`
                .m-signature-pad {
                  box-shadow: none;
                  border: none;
                  margin: 0;
                  padding: 0;
                  width: 100vw;
                  height: 100vh;
                  max-width: 100%;
                  max-height: 100%;
                }
                .m-signature-pad--body {
                  border: 1px solid #eee;
                  border-radius: 8px;
                  width: 100vw;
                  height: 100vh;
                  max-width: 100%;
                  max-height: 100%;
                }
              `}
            />
          </View>
        
          <BlankSpace height={hp(2)} />
          <TouchableOpacity onPress={onClose}>
            <CustomText
              text="Cancel"
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_4x}
              color={Colors.secondary_004}
            />
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalView: {
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 25,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    width: '90%',
  },
});

export default SignatureModal; 