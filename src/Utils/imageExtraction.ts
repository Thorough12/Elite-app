import { createThumbnail } from 'react-native-create-thumbnail';
import { useState, useEffect } from 'react';

export interface ThumbnailOptions {
    url: string;
    timeStamp?: number; // Time in milliseconds to extract thumbnail from
    format?: 'jpeg' | 'png';
    dirSize?: number; // Directory size limit in bytes
}

export interface ThumbnailResult {
    path: string;
    size: number;
    mime: string;
    width: number;
    height: number;
}

/**
 * Extracts a thumbnail image from a video URL
 * @param options - Configuration options for thumbnail extraction
 * @returns Promise<ThumbnailResult> - Object containing thumbnail details
 */
export const extractVideoThumbnail = async (
    options: ThumbnailOptions
): Promise<ThumbnailResult> => {
    try {
        const {
            url,
            timeStamp = 0, // Default to 0ms (beginning of video)
            format = 'jpeg',
            dirSize = 0, // No directory size limit
        } = options;

        const result = await createThumbnail({
            url,
            timeStamp,
            format,
            dirSize,
        });

        return result;
    } catch (error) {
        console.error('Error extracting video thumbnail:', error);
        throw new Error(`Failed to extract thumbnail: ${error}`);
    }
};

/**
 * Extracts thumbnail from video URL with default settings
 * @param videoUrl - The video URL to extract thumbnail from
 * @returns Promise<ThumbnailResult> - Object containing thumbnail details
 */
export const getVideoThumbnail = async (
    videoUrl: string
): Promise<ThumbnailResult> => {
    return extractVideoThumbnail({
        url: videoUrl,
    });
};

/**
 * Extracts thumbnail from video URL at a specific timestamp
 * @param videoUrl - The video URL to extract thumbnail from
 * @param timeStamp - Time in milliseconds to extract thumbnail from
 * @returns Promise<ThumbnailResult> - Object containing thumbnail details
 */
export const getVideoThumbnailAtTime = async (
    videoUrl: string,
    timeStamp: number
): Promise<ThumbnailResult> => {
    return extractVideoThumbnail({
        url: videoUrl,
        timeStamp,
    });
};

/**
 * React hook for extracting video thumbnails
 * @param videoUrl - The video URL to extract thumbnail from
 * @param timeStamp - Optional timestamp in milliseconds
 * @returns Object containing thumbnail data and loading state
 */
export const useVideoThumbnail = (videoUrl: string, timeStamp?: number) => {
    const [thumbnail, setThumbnail] = useState<ThumbnailResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!videoUrl) {
            setThumbnail(null);
            setError(null);
            return;
        }

        const extractThumbnail = async () => {
            setLoading(true);
            setError(null);

            try {
                const result = timeStamp
                    ? await getVideoThumbnailAtTime(videoUrl, timeStamp)
                    : await getVideoThumbnail(videoUrl);

                setThumbnail(result);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to extract thumbnail');
                console.error('Thumbnail extraction error:', err);
            } finally {
                setLoading(false);
            }
        };

        extractThumbnail();
    }, [videoUrl, timeStamp]);

    return { thumbnail, loading, error };
};

/**
 * Example usage in a component:
 * 
 * ```tsx
 * import { useVideoThumbnail } from '../Utils/imageExtraction';
 * 
 * const VideoThumbnailComponent = ({ videoUrl }: { videoUrl: string }) => {
 *   const { thumbnail, loading, error } = useVideoThumbnail(videoUrl);
 * 
 *   if (loading) {
 *     return <ActivityIndicator size="small" />;
 *   }
 * 
 *   if (error) {
 *     return <Text>Error: {error}</Text>;
 *   }
 * 
 *   if (thumbnail) {
 *     return (
 *       <Image 
 *         source={{ uri: `file://${thumbnail.path}` }} 
 *         style={{ width: thumbnail.width, height: thumbnail.height }}
 *       />
 *     );
 *   }
 * 
 *   return null;
 * };
 * ```
 */
