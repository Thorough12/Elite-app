import { PermissionsAndroid, Platform, PermissionStatus } from "react-native";

// Type definitions
type PermissionType = "camera" | "storage" | "audio" | "all";

interface PermissionResult {
  [key: string]: PermissionStatus;
}

// Main function to get all permissions based on type
export async function getAllPermissionsForAccess(type: PermissionType): Promise<boolean | PermissionResult | null> {
  try {
    if (Platform.OS === "android") {
      if (Platform.Version < 33) {
        switch (type) {
          case "camera":
            return await getCameraPermission();
          case "storage":
            let tempPermission = await getWriteExternalStoragePermission();
            tempPermission = await getReadExternalStoragePermission();
            return tempPermission;
          case "all":
            return await getAllPermissionLessSdk33();
          default:
            return true;
        }
      } else {
        switch (type) {
          case "camera":
            return await getCameraPermission();
          case "storage":
            let tempPermission = true;
            // await getAccessReadMediaImagesPermission();
            // tempPermission = await getAccessReadMediaVideoPermission();
            // tempPermission = await getAccessReadMediaAudioPermission();
            return tempPermission;
          case "audio":
            return await getAccessReadMediaAudioPermission();
          case "all":
            return await getAllPermissionGreaterSdk33();
          default:
            return true;
        }
      }
    } else {
      return null;
    }
  } catch (err) {
    console.warn("Permission error:", err);
    return null;
  }
}

// All permissions for Android SDK < 33
export async function getAllPermissionLessSdk33(): Promise<PermissionResult | null> {
  try {
    const userResponse = await PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.CAMERA,
      PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
    ]);
    return userResponse;
  } catch (err) {
    console.warn("Permission request error:", err);
    return null;
  }
}

// All permissions for Android SDK >= 33
export async function getAllPermissionGreaterSdk33(): Promise<PermissionResult | null> {
  try {
    const userResponse = await PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
      PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
      PermissionsAndroid.PERMISSIONS.READ_MEDIA_AUDIO,
      PermissionsAndroid.PERMISSIONS.CAMERA,
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
    ]);
    return userResponse;
  } catch (err) {
    console.warn("Permission request error:", err);
    return null;
  }
}

// Camera permission
export async function getCameraPermission(): Promise<boolean> {
  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.CAMERA,
      {
        title: "Camera",
        message: "This app would like to access your camera so you can take awesome pictures.",
        buttonPositive: "OK"
      }
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch (err) {
    console.warn("Camera permission error:", err);
    return false;
  }
}

// Audio record permission
export async function getAudioRecordPermission(): Promise<boolean> {
  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
      {
        title: "Microphone Permission",
        message: "App needs access to your microphone.",
        buttonNeutral: "Ask Me Later",
        buttonNegative: "Cancel",
        buttonPositive: "OK",
      }
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch (err) {
    console.warn("Audio permission error:", err);
    return false;
  }
}

// Write external storage permission (for Android < 13)
export async function getWriteExternalStoragePermission(): Promise<boolean> {
  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      {
        title: "File",
        message: "This app would like to write your file.",
        buttonPositive: "OK"
      }
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch (err) {
    console.warn("Write storage permission error:", err);
    return false;
  }
}

// Read external storage permission (for Android < 13)
export async function getReadExternalStoragePermission(): Promise<boolean> {
  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
      {
        title: "File",
        message: "This app would like to view your file.",
        buttonPositive: "OK"
      }
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch (err) {
    console.warn("Read storage permission error:", err);
    return false;
  }
}

// Read media images permission (for Android >= 13)
export async function getAccessReadMediaImagesPermission(): Promise<boolean> {
  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
      {
        title: "Read Images",
        message: "This app would like to access your images so you can take awesome pictures.",
        buttonPositive: "OK"
      }
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch (err) {
    console.warn("Read media images permission error:", err);
    return false;
  }
}

// Read media video permission (for Android >= 13)
export async function getAccessReadMediaVideoPermission(): Promise<boolean> {
  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
      {
        title: "Read Video",
        message: "This app would like to access your Video.",
        buttonPositive: "OK"
      }
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch (err) {
    console.warn("Read media video permission error:", err);
    return false;
  }
}

// Read media audio permission (for Android >= 13)
export async function getAccessReadMediaAudioPermission(): Promise<boolean> {
  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.READ_MEDIA_AUDIO,
      {
        title: "Your Audio",
        message: "This app would like to access your Audio.",
        buttonPositive: "OK"
      }
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch (err) {
    console.warn("Read media audio permission error:", err);
    return false;
  }
}

// Legacy function for multiple permissions
export async function getAllPermissions(): Promise<PermissionResult | null> {
  try {
    if (Platform.OS === "android") {
      const userResponse = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.CAMERA,
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
        PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        // PermissionsAndroid.PERMISSIONS.RECORD_AUDIO
      ]);
      return userResponse;
    }
    return null;
  } catch (err) {
    console.warn("Get all permissions error:", err);
    return null;
  }
}

// Helper function for gallery permission (used in your download code)
export const permission = {
  getGalleryPermission: async (): Promise<boolean> => {
    if (Platform.OS === "ios") return true;
    
    try {
      if (Number(Platform.Version) >= 33) {
        // Android 13+ requires media permissions
        const imagePermission = await getAccessReadMediaImagesPermission();
        const videoPermission = await getAccessReadMediaVideoPermission();
        return imagePermission && videoPermission;
      } else {
        // Android 12 and below
        return await getReadExternalStoragePermission();
      }
    } catch (err) {
      console.warn("Gallery permission error:", err);
      return false;
    }
  }
};
