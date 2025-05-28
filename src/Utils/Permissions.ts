import {
    request,
    PERMISSIONS,
    check,
    Permission,
    PermissionStatus,
    RESULTS,
} from 'react-native-permissions';
import { Platform } from 'react-native';
import { ToastMessage } from '../Adapter/Alert/ToastMessage';

class NativePermission {
    //List of permission used .....
    private IOS_CAMERA = PERMISSIONS.IOS.CAMERA;
    private ANDROID_CAMERA = PERMISSIONS.ANDROID.CAMERA;
    private IOS_GALLERY = PERMISSIONS.IOS.MEDIA_LIBRARY;
    private ANDROID_GALLERY = PERMISSIONS.ANDROID.READ_MEDIA_IMAGES;

    //-------------------------------------------------------------------------

    private showAlertMessageDuringPermission(permissionStatus: PermissionStatus) {
        switch (permissionStatus) {
            case RESULTS.BLOCKED:
                ToastMessage.TOAST_LONG_BOTTOM('Permission Needed');
                break;
            case RESULTS.UNAVAILABLE:
                ToastMessage.TOAST_LONG_BOTTOM('Feature Unavailable');
                break;
        }
    }

    private async getPermission(permission: Permission): Promise<boolean> {
        try {
            let isPermissionGranted = false;
            const permission_status = await check(permission);

            switch (permission_status) {
                case RESULTS.GRANTED:
                    isPermissionGranted = true;
                    break;
                case RESULTS.DENIED:
                    try {
                        const status = await request(permission);
                        if (status === RESULTS.GRANTED) {
                            isPermissionGranted = true;
                        } else if (status === RESULTS.BLOCKED) {
                            this.showAlertMessageDuringPermission(status);
                        }
                    } catch (err) {
                        console.log(err);
                    }
                    break;
                case RESULTS.BLOCKED:
                    this.showAlertMessageDuringPermission(RESULTS.BLOCKED);
                    break;
                default:
                    this.showAlertMessageDuringPermission(permission_status);
            }
            return isPermissionGranted;
        } catch (err) {
            console.log(err);
            throw err;
        }
    }

    //-----------------------------PUBLIC method started from here ----------------------------------
    async getCameraPermission(): Promise<boolean> {
        let cameraPermission = false;
        if (Platform.OS === 'ios') {
            cameraPermission = await this.getPermission(this.IOS_CAMERA);
        } else if (Platform.OS === 'android') {
            cameraPermission = await this.getPermission(this.ANDROID_CAMERA);
        }
        return cameraPermission;
    }

    async getGalleryPermission(): Promise<boolean> {
        let galleryPermission = false;
        if (Platform.OS === 'ios') {
            galleryPermission = await this.getPermission(this.IOS_GALLERY);
        } else if (Platform.OS === 'android') {
            galleryPermission = await this.getPermission(this.ANDROID_GALLERY);
        }
        return galleryPermission;
    }
}

export const permission = new NativePermission();
