import { Notification } from '../Types/NotificationType';

/**
 * Returns a human-friendly date label for a given ISO date string.
 * "Today", "Yesterday", or a formatted date like "Feb 24, 2026".
 */
export const getDateLabel = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();

    const stripTime = (d: Date) =>
        new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

    const diff = stripTime(now) - stripTime(date);
    const ONE_DAY = 86400000;

    if (diff === 0) return 'Today';
    if (diff === ONE_DAY) return 'Yesterday';

    const months = [
        'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];
    return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
};

/**
 * Formats an ISO date string into a 12-hour time like "2:30 PM".
 */
export const formatTime = (dateString: string): string => {
    const date = new Date(dateString);
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    const mins = minutes < 10 ? `0${minutes}` : minutes;
    return `${hours}:${mins} ${ampm}`;
};

export interface NotificationSection {
    title: string;
    data: Notification[];
}

/**
 * Groups a flat array of notifications into sections by date label.
 * Preserves the original order (newest first).
 */
export const groupNotificationsByDate = (
    notifications: Notification[],
): NotificationSection[] => {
    const map = new Map<string, Notification[]>();

    for (const item of notifications) {
        const label = getDateLabel(item.created_at);
        if (!map.has(label)) {
            map.set(label, []);
        }
        map.get(label)!.push(item);
    }

    return Array.from(map.entries()).map(([title, data]) => ({ title, data }));
};
