interface PersonalInformationProps {
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  role?: string;
  agency_name?: string | null;
}

function PersonalInformation({
  firstName = '',
  lastName = '',
  email = '',
  phoneNumber = '',
  role = '',
  agency_name = '',
}: PersonalInformationProps) {
  const fullName = `${firstName} ${lastName}`.trim() || 'Not provided';

  return (
    <div className="personal_information_wrap">
      <h3>Personal Information</h3>
      <div className="row">
        <div className="col-lg-3 col-md-6">
          <div className="input-data_wrap">
            <div className="label_text">Full name</div>
            <div className="input_data">{fullName}</div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6">
          <div className="input-data_wrap">
            <div className="label_text">Email address</div>
            <div className="input_data">{email || 'Not provided'}</div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6">
          <div className="input-data_wrap">
            <div className="label_text">Phone number</div>
            <div className="input_data">{phoneNumber || 'Not provided'}</div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6">
          <div className="input-data_wrap">
            <div className="label_text">Role</div>
            <div className="input_data">{role || 'Not provided'}</div>
          </div>
        </div>
        {role === 'Agency' && (
          <div className="col-lg-3 col-md-6">
            <div className="input-data_wrap">
              <div className="label_text">Agency Name</div>
              <div className="input_data">{agency_name || 'Not provided'}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default PersonalInformation;
