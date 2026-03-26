import React, { useState } from "react";
import CustomButton from "./CustomButton";
import ImageUploader from "./ImageUploader";

interface ImageUploaderButtonProps {
  onImageUploaded: (imageUrl: string) => void;
  buttonLabel?: string;
  buttonClassName?: string;
  buttonIcon?: React.ReactNode;
}

/**
 * A button component that opens an image upload modal when clicked
 * Use this component anywhere you need to trigger an image upload
 */
const ImageUploaderButton: React.FC<ImageUploaderButtonProps> = ({
  onImageUploaded,
  buttonLabel = "Upload Image",
  buttonClassName = "",
}) => {
  const [showImageUploader, setShowImageUploader] = useState(false);

  const handleOpenImageUploader = () => setShowImageUploader(true);
  const handleCloseImageUploader = () => setShowImageUploader(false);

  const handleImageUploaded = (imageUrl: string) => {
    onImageUploaded(imageUrl);
    handleCloseImageUploader();
  };

  return (
    <>
      <CustomButton
        lable={buttonLabel}
        className={buttonClassName}
        onClick={handleOpenImageUploader}
      />

      <ImageUploader
        show={showImageUploader}
        onHide={handleCloseImageUploader}
        onImageUploaded={handleImageUploaded}
      />
    </>
  );
};

export default ImageUploaderButton;
