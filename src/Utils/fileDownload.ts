import { Platform, PermissionsAndroid, Alert } from 'react-native';
import ReactNativeBlobUtil from 'react-native-blob-util';
import { ToastMessage } from '../Adapter/Alert/ToastMessage';
import { getAllPermissionsForAccess } from './PermissionsRequest';

interface DownloadOptions {
    showNotification?: boolean;
    maxRetries?: number;
}

interface DownloadResult {
    success: boolean;
    filePath?: string;
    error?: string;
}

export async function downloadDocument(
    documentPath: string,
    options: DownloadOptions = {}
): Promise<boolean> {
    try {
        if (Platform.OS === 'ios') {
            await downloadFileForIos(documentPath, options);
            return true;
        } else {
            const granted = await getAllPermissionsForAccess("storage");
            if (granted) {
                await downloadFile(documentPath, options);
                return true;
            } else {
                Alert.alert('Error', 'Storage Permission Not Granted');
                throw new Error('Storage Permission Not Granted');
            }
        }
    } catch (error) {
        console.error('Download failed:', error);
        throw error;
    }
}

const downloadFileForIos = async (
    uri: string,
    options: DownloadOptions = {}
): Promise<string> => {
    try {
        // Validate URI
        if (!uri || typeof uri !== 'string' || (!uri.startsWith('http://') && !uri.startsWith('https://'))) {
            throw new Error('Invalid URI provided');
        }

        const { fs } = ReactNativeBlobUtil;
        const dirToSave = fs.dirs.DocumentDir;
        const filename = extractFilenameFromUrl(uri);
        
        if (!filename) {
            throw new Error('Could not extract filename from URL');
        }
        
        const filePath = `${dirToSave}/${filename}`;

        const config = {
            fileCache: true,
            path: filePath,
            IOSBackgroundTask: true,
            trusty: true, // Ignore SSL certificate issues
            timeout: 30000, // 30 second timeout
        };

        const response = await ReactNativeBlobUtil
            .config(config)
            .fetch('GET', uri, {
                'User-Agent': 'ReactNativeBlobUtil',
                'Accept': '*/*',
            });
        
        // Verify the response
        if (response.info().status !== 200) {
            throw new Error(`HTTP ${response.info().status}: ${response.info().statusText || 'Request failed'}`);
        }

        // Check if file was actually saved
        const fileExists = await fs.exists(filePath);
        if (!fileExists) {
            throw new Error('File download completed but file not found at path');
        }

        // Get file stats to verify it's not empty
        const stat = await fs.stat(filePath);
        if (stat.size === 0) {
            throw new Error('Downloaded file is empty');
        }

        console.log(`File downloaded successfully. Size: ${stat.size} bytes`);

        // Preview the document on iOS
        try {
            await ReactNativeBlobUtil.ios.previewDocument(filePath);
            console.log('Document preview opened successfully');
        } catch (previewError) {
            console.error('Error opening document preview:', previewError);
            // Still show success message even if preview fails
            ToastMessage.TOAST_SHORT_CENTER('File Downloaded Successfully. Check Files app.');
        }

        ToastMessage.TOAST_SHORT_CENTER('File Downloaded Successfully.');
        return filePath;

    } catch (error) {
        console.error('iOS download error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        ToastMessage.TOAST_SHORT_CENTER('Download failed: ' + errorMessage);
        throw error;
    }
};

const downloadFile = async (
    uri: string,
    options: DownloadOptions = {}
): Promise<string> => {
    try {
        const { fs } = ReactNativeBlobUtil;

        let file_ext = getFileExtention(uri);

        if (!file_ext) {
            throw new Error('Invalid file URL or no extension found');
        }

        const filename = extractFilenameFromUrl(uri);
        const filePath = `${fs.dirs.LegacyDownloadDir}/${filename}`;
        const fileExtension = file_ext[file_ext.length - 1];

        const androidVersion = Platform.Version as number;

        if (androidVersion >= 34) {
            const config = {
                fileCache: true,
                path: filePath,
                trusty: false, // Add SSL fix for Android too
                timeout: 30000,
                addAndroidDownloads: {
                    useDownloadManager: false,
                    notification: true,
                    title: filename,
                    description: 'File downloaded successfully',
                    mime: getMimeType(fileExtension),
                    path: filePath,
                }
            };

            await ReactNativeBlobUtil.config(config).fetch('GET', uri, {
                'User-Agent': 'ReactNativeBlobUtil',
                'Accept': '*/*',
            });
            ToastMessage.TOAST_SHORT_CENTER('File Downloaded Successfully.');

        } else {
            let notificationEnabled = options.showNotification !== false;

            if (androidVersion >= 33 && notificationEnabled) {
                try {
                    const granted = await PermissionsAndroid.request(
                        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
                    );
                    notificationEnabled = granted === PermissionsAndroid.RESULTS.GRANTED;
                } catch (error) {
                    console.warn('Notification permission error:', error);
                    notificationEnabled = false;
                }
            }

            const config = {
                fileCache: true,
                trusty: false, // Add SSL fix
                timeout: 30000,
                addAndroidDownloads: {
                    useDownloadManager: true,
                    notification: notificationEnabled,
                    title: filename,
                    description: 'Downloading file...',
                    mime: getMimeType(fileExtension),
                    path: filePath,
                }
            };

            await ReactNativeBlobUtil.config(config).fetch('GET', uri, {
                'User-Agent': 'ReactNativeBlobUtil',
                'Accept': '*/*',
            });

            if (!notificationEnabled) {
                ToastMessage.TOAST_SHORT_CENTER('File Downloaded Successfully.');
            }
        }

        const fileExists = await fs.exists(filePath);
        if (!fileExists) {
            throw new Error('File download completed but file not found');
        }

        return filePath;

    } catch (error) {
        console.error('Android download error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        ToastMessage.TOAST_SHORT_CENTER('Download failed: ' + errorMessage);
        throw error;
    }
};

const extractFilenameFromUrl = (url: string): string | null => {
    try {
        const cleanUrl = url.split('?')[0].split('#')[0];

        let file_ext = getFileExtention(cleanUrl);

        if (!file_ext) {
            throw new Error('Invalid file URL or no extension found');
        }

        const urlPath = cleanUrl.split('/');
        const filename = urlPath[urlPath.length - 1];

        if (filename && filename.includes('.') && filename.length > 1) {
            let date = new Date();
            let fileNameArr = filename.split(".");
            let finalFileName = fileNameArr.slice(0, -1).join("");
            finalFileName += (Math.floor(date.getTime() + date.getSeconds() / 2)).toString();
            finalFileName += "." + file_ext[file_ext.length - 1];
            if (Platform.OS === "ios") {
                return decodeURIComponent(finalFileName);
            } else {
                return finalFileName;
            }
        }

        return null;
    } catch (error) {
        console.warn('Error extracting filename from URL:', error);
        return null;
    }
};

const getMimeType = (extension: string | null): string => {
    if (!extension) return 'application/octet-stream';

    const mimeTypes: Record<string, string> = {
        'pdf': 'application/pdf',
        'doc': 'application/msword',
        'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'xls': 'application/vnd.ms-excel',
        'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'ppt': 'application/vnd.ms-powerpoint',
        'pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'txt': 'text/plain',
        'jpg': 'image/jpeg',
        'jpeg': 'image/jpeg',
        'png': 'image/png',
        'gif': 'image/gif',
        'mp4': 'video/mp4',
        'mp3': 'audio/mpeg',
        'zip': 'application/zip',
    };

    return mimeTypes[extension.toLowerCase()] || 'application/octet-stream';
};

export async function downloadDocumentWithRetry(
    documentPath: string,
    options: DownloadOptions = {}
): Promise<DownloadResult> {
    const maxRetries = options.maxRetries || 3;
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            const success = await downloadDocument(documentPath, options);
            return {
                success: true,
                filePath: documentPath
            };
        } catch (error) {
            lastError = error instanceof Error ? error : new Error('Unknown error');
            console.warn(`Download attempt ${attempt} failed:`, lastError.message);

            if (attempt < maxRetries) {
                const delay = Math.min(Math.pow(2, attempt) * 1000, 10000);
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }
    }

    return {
        success: false,
        error: lastError?.message || 'Download failed after all retry attempts'
    };
}

export async function checkAvailableSpace(): Promise<number> {
    try {
        const { fs } = ReactNativeBlobUtil;
        if (Platform.OS === 'android') {
            const stat = await fs.df();
            return stat.free;
        }
        return -1;
    } catch (error) {
        console.error('Error checking storage space:', error);
        return -1;
    }
}

export function getDownloadDir(): string {
    const { fs } = ReactNativeBlobUtil;
    return Platform.OS === 'ios' ? fs.dirs.DocumentDir : fs.dirs.LegacyDownloadDir;
}

export async function openDownloadedFile(filePath: string): Promise<void> {
    try {
        const { fs } = ReactNativeBlobUtil;
        const fileExists = await fs.exists(filePath);

        if (!fileExists) {
            throw new Error('File not found');
        }

        if (Platform.OS === 'ios') {
            ReactNativeBlobUtil.ios.previewDocument(filePath);
        } else {
            const fileExt = getFileExtention(filePath);
            const extension = fileExt ? fileExt[fileExt.length - 1] : null;
            ReactNativeBlobUtil.android.actionViewIntent(filePath, getMimeType(extension));
        }
    } catch (error) {
        console.error('Error opening file:', error);
        throw error;
    }
}

const getFileExtention = (fileUrl: string) => {
    return /[.]/.exec(fileUrl) ?
        /[^.]+$/.exec(fileUrl) : undefined;
};