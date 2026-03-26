interface ResidentialInformationProps {
  address?: {
    street?: string;
    country?: string;
    state?: string;
    city?: string;
    postalCode?: string;
  };
}

function ResidentialInformation({ address = {} }: ResidentialInformationProps) {
  const {
    street = "",
    country = "",
    state = "",
    city = "",
    postalCode = "",
  } = address;

  return (
    <div className="personal_information_wrap">
      <h3>Residential Information</h3>
      <div className="row">
        <div className="col-lg-12 col-md-12">
          <div className="input-data_wrap">
            <div className="label_text">Address</div>
            <div className="input_data">{street || "Not provided"}</div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6">
          <div className="input-data_wrap">
            <div className="label_text">Country</div>
            <div className="input_data">{country || "Not provided"}</div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6">
          <div className="input-data_wrap">
            <div className="label_text">State</div>
            <div className="input_data">{state || "Not provided"}</div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6">
          <div className="input-data_wrap">
            <div className="label_text">City</div>
            <div className="input_data">{city || "Not provided"}</div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6">
          <div className="input-data_wrap">
            <div className="label_text">Postal code</div>
            <div className="input_data">{postalCode || "Not provided"}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ResidentialInformation;
