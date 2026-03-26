import { getProfilePictureBasedOnGender } from '../../HeaderProfile';

/* eslint-disable @typescript-eslint/no-explicit-any */
export const getColumns = () => {
  const defaultAvatar = '/assets/images/user_.png'; // Use your default user image path or SVG
  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (value: unknown, row: any) => {
        console.log(row, 'sdfsfsfsf');
        return (
          <span className="td-name-wrap">
            <img
              src={
                row.avatarUrl ||
                getProfilePictureBasedOnGender(row?.gender || '')
              }
              alt="avatar"
              onError={e => {
                const target = e.target as HTMLImageElement;
                if (target.src !== window.location.origin + defaultAvatar) {
                  target.src = defaultAvatar;
                }
              }}
            />
            {String(value)}
          </span>
        );
      },
    },
    { key: 'role', header: 'Role' },
    { key: 'rating', header: 'Employee Rating' },
    { key: 'phone', header: 'Phone Number' },
    {
      key: 'email',
      header: 'Email',
      render: (value: unknown) => (
        <span style={{ wordBreak: 'break-all', maxWidth: 160, display: 'inline-block', whiteSpace: 'normal' }}>{String(value)}</span>
      ),
    },
    {
      key: 'address',
      header: 'Address',
      render: (value: unknown) => (
        <span style={{ wordBreak: 'break-word', maxWidth: 220, display: 'inline-block', whiteSpace: 'normal' }}>{String(value)}</span>
      ),
    },
    { key: 'employeeId', header: 'ID' },
  ];

  return columns;
};
