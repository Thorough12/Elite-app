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
        const { fs } = ReactNativeBlobUtil;
        const dirToSave = fs.dirs.DocumentDir;

        // Extract filename from URL or generate one
        const filename = extractFilenameFromUrl(uri) || generateUniqueFilename(uri);
        const filePath = `${dirToSave}/${filename}`;

        const config = {
            fileCache: true,
            path: filePath,
            IOSBackgroundTask: true,
        };

        const response = await ReactNativeBlobUtil
            .config(config)
            .fetch('GET', uri);

        // For iOS, preview the document
        if (Platform.OS === 'ios') {
            ReactNativeBlobUtil.ios.previewDocument(filePath);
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

        // Extract filename from URL or generate one
        const filename = extractFilenameFromUrl(uri) || generateUniqueFilename(uri);
        let date = new Date();
        const filePath = `${fs.dirs.LegacyDownloadDir}/${filename}`;
        const fileExtension = getFileExtension(filename);

        // Get Android version
        const androidVersion = Platform.Version as number;

        // For Android 14+ (API 34+), use simpler approach without DownloadManager
        if (androidVersion >= 34) {
            const config = {
                fileCache: true,
                path: filePath,
                addAndroidDownloads: {
                    useDownloadManager: false, // Disable to avoid broadcast receiver issues
                    notification: true, // Disable system notifications
                    title: filename,
                    description: 'File downloaded successfully',
                    mime: getMimeType(fileExtension),
                    path: filePath,
                }
            };

            await ReactNativeBlobUtil.config(config).fetch('GET', uri);

            // Show custom toast instead of system notification
            ToastMessage.TOAST_SHORT_CENTER('File Downloaded Successfully.');

        } else {
            // For older Android versions, use full feature set
            let notificationEnabled = options.showNotification !== false;

            // Request notification permission for Android 13+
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
                addAndroidDownloads: {
                    useDownloadManager: true,
                    notification: notificationEnabled,
                    title: filename,
                    description: 'Downloading file...',
                    mime: getMimeType(fileExtension),
                    path: filePath,
                }
            };

            await ReactNativeBlobUtil.config(config).fetch('GET', uri);

            if (!notificationEnabled) {
                ToastMessage.TOAST_SHORT_CENTER('File Downloaded Successfully.');
            }
        }

        // Verify file exists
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

// Extract filename from URL path
const extractFilenameFromUrl = (url: string): string | null => {
    try {
        // Remove query parameters and fragments
        const cleanUrl = url.split('?')[0].split('#')[0];

        // Extract filename from path
        const urlPath = cleanUrl.split('/');
        const filename = urlPath[urlPath.length - 1];

        // Check if it has a valid extension
        if (filename && filename.includes('.') && filename.length > 1) {
            // Decode URL encoding
            return decodeURIComponent(filename);
        }

        return null;
    } catch (error) {
        console.warn('Error extracting filename from URL:', error);
        return null;
    }
};

const getFileExtension = (fileUrl: string): string | null => {
    if (!fileUrl || typeof fileUrl !== 'string') {
        return null;
    }

    const match = fileUrl.match(/\.([^.]+)$/);
    return match ? match[1].toLowerCase() : null;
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

// const generateUniqueFilename = (originalUrl: string, prefix = 'file'): string => {
//     const extension = getFileExtension(originalUrl);
//     const timestamp = Date.now();
//     const random = Math.floor(Math.random() * 1000);

//     return `${prefix}_${timestamp}_${random}${extension ? `.${extension}` : ''}`;
// };

const generateUniqueFilename = async (originalUrl: string, prefix = 'file'): Promise<string> => {
    const { fs } = ReactNativeBlobUtil;
    const extension = getFileExtension(originalUrl);
    const downloadDir = getDownloadDir();

    let counter = 1;
    let filename: string;

    do {
        const timestamp = Date.now();
        filename = `${prefix}_${timestamp}_${counter}${extension ? `.${extension}` : ''}`;
        const filePath = `${downloadDir}/${filename}`;

        const exists = await fs.exists(filePath);
        if (!exists) {
            break;
        }
        counter++;
    } while (counter < 1000); // Prevent infinite loop

    return filename;
};

// Enhanced download function with retry logic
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
                // Wait before retrying (exponential backoff)
                const delay = Math.min(Math.pow(2, attempt) * 1000, 10000); // Max 10 seconds
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }
    }

    return {
        success: false,
        error: lastError?.message || 'Download failed after all retry attempts'
    };
}

// Utility functions
export async function checkAvailableSpace(): Promise<number> {
    try {
        const { fs } = ReactNativeBlobUtil;
        if (Platform.OS === 'android') {
            const stat = await fs.df();
            return stat.free;
        }
        return -1; // Not available on iOS through this library
    } catch (error) {
        console.error('Error checking storage space:', error);
        return -1;
    }
}

export function getDownloadDir(): string {
    const { fs } = ReactNativeBlobUtil;
    return Platform.OS === 'ios' ? fs.dirs.DocumentDir : fs.dirs.DownloadDir;
}

// Function to open downloaded file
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
            ReactNativeBlobUtil.android.actionViewIntent(filePath, getMimeType(getFileExtension(filePath)));
        }
    } catch (error) {
        console.error('Error opening file:', error);
        throw error;
    }
}