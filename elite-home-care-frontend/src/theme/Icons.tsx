import { IconSet, IconType } from '../components/common/DynamicIcon';

export const iconMap: { [key: string]: { type: IconSet; name: IconType } } = {
  mail: { type: 'ci', name: 'CiMail' },
  lock: { type: 'ci', name: 'CiLock' },
  user: { type: 'fi', name: 'FiUser' },
  phone: { type: 'md', name: 'MdPhone' },
  search: { type: 'io5', name: 'IoSearch' },
  mapMarker: { type: 'fa', name: 'FaMapMarkerAlt' },
  building: { type: 'fa', name: 'FaBuilding' },
};
