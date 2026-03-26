import { useState } from "react";
import InputAutocomplete from "./common/InputAutocomplete";

interface Address {
  street?: string;
  country?: string;
  state?: string;
  city?: string;
  postalCode?: string;
  lat?: number;
  lon?: number;
}

interface AddressAutocompleteProps {
  address?: Address;
  onAddressChange: (address: Address) => void;
  className?: string; // Make it accept className prop
}

function AddressAutocomplete({
  address = {},
  onAddressChange,
  className = "",
}: AddressAutocompleteProps) {
  const [addressQuery, setAddressQuery] = useState(address.street || "");

  // Handle basic input change
  const handleAddressChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const query = event.target.value;
    setAddressQuery(query);

    // Update the address with just the street value
    onAddressChange({
      ...address,
      street: query,
    });
  };

  // Handle place selection from Google Places API
  const handlePlaceSelected = (place: google.maps.places.PlaceResult) => {
    // Initialize the address components
    let street = "";
    let city = "";
    let state = "";
    let country = "";
    let postalCode = "";

    // Get coordinates from place geometry
    let lat = 0;
    let lon = 0;

    if (place.geometry && place.geometry.location) {
      lat = place.geometry.location.lat();
      lon = place.geometry.location.lng();
    }

    // Extract address components
    if (place.address_components) {
      for (const component of place.address_components) {
        const types = component.types;

        if (types.includes("street_number") || types.includes("route")) {
          street = street
            ? `${street} ${component.long_name}`
            : component.long_name;
        }
        if (types.includes("locality")) {
          city = component.long_name;
        }
        if (types.includes("administrative_area_level_1")) {
          state = component.long_name;
        }
        if (types.includes("country")) {
          country = component.long_name;
        }
        if (types.includes("postal_code")) {
          postalCode = component.long_name;
        }
      }
    }

    // Use formatted_address as street if no street components found
    if (!street && place.formatted_address) {
      street = place.formatted_address;
    }

    // Update addressQuery state
    setAddressQuery(place.formatted_address || "");

    // Update address with all components and include lat/lon
    onAddressChange({
      street,
      city,
      state,
      country,
      postalCode,
      lat,
      lon,
    });
  };

  // Display the current full address if available
  const displayCurrentAddress = () => {
    const { street, city, state, country, postalCode } = address;
    const parts = [];

    if (street) parts.push(street);
    if (city) parts.push(city);
    if (state) parts.push(state);
    if (postalCode) parts.push(postalCode);
    if (country) parts.push(country);

    return parts.join(", ") || "No address set";
  };

  return (
    <div className={`personal_information_wrap ${className}`}>
      <h3>Address Information</h3>
      <div className="row">
        <div className="col-lg-12 col-md-12">
          <div className="input-data_wrap">
            <div
              className="google-places-container modal-autocomplete"
              style={{ position: "relative", zIndex: 9999 }}
            >
              <InputAutocomplete
                label="Address Search"
                id="address-search"
                name="address-search"
                placeholder="Start typing your address..."
                value={addressQuery}
                onChange={handleAddressChange}
                onPlaceSelected={handlePlaceSelected}
                leftIcon={{ type: "fa", name: "FaMapMarkerAlt" }}
                storePlaceData={true}
              />
            </div>
          </div>
        </div>
        <div className="col-lg-12 col-md-12">
          <div className="input-data_wrap">
            <div className="label_text">Current Address</div>
            <div className="input_data">{displayCurrentAddress()}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AddressAutocomplete;
