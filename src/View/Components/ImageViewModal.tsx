import React, { useState } from 'react';
import {
  View,
  Modal,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Text,
  ActivityIndicator,
} from 'react-native';
import { CustomImage } from './CustomImage';
import { images } from '../../Utils/ImagePath';
import { useResponsive } from '../../Controller/Styles/useResponsive';
import { downloadDocument } from '../../Utils/fileDownload';
import { BlankSpace } from './BlankSpace';

const { width, height } = Dimensions.get('window');

export const ImageViewModal = ({ visible, imageUrl, onClose, donwloadFile, hideDownloadOption = false }: {
  visible: boolean, imageUrl: string, onClose: () => void, donwloadFile?: string, hideDownloadOption?: boolean
}) => {
  const { wp, hp } = useResponsive();
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const onDownload = async () => {
    if (donwloadFile) {
      try {
        setIsDownloading(true);
        await downloadDocument(donwloadFile);
        setIsDownloading(false);
      } catch {
        setIsDownloading(false);
      }

    }
  }
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
            resizeMode="contain"
          />
          {/* for download section */}
          <View style={{ flexDirection: 'row', gap: wp(5), justifyContent: 'center', alignItems: "center", position: 'absolute', bottom: -60, }}>
            {(!hideDownloadOption && donwloadFile) && <TouchableOpacity style={styles.closeButton} onPress={onDownload}>
              {isDownloading ?
                <ActivityIndicator color={"#9667e0"} /> :
                <CustomImage
                  source={images.downloadImg}
                  height={wp(5)}
                  width={wp(5)}
                  resizeMode="contain"
                />
              }
            </TouchableOpacity>}
            {/* Close button positioned at bottom */}
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <CustomImage
                source={images.cross}
                height={wp(5)}
                width={wp(5)}
                resizeMode="contain"
              />
            </TouchableOpacity>
            <BlankSpace height={hp(11)} />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageContainer: {
    position: 'relative',
    width: width * 0.9,
    height: height * 0.8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  closeButton: {
    alignSelf: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 30,
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  closeButtonText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
});