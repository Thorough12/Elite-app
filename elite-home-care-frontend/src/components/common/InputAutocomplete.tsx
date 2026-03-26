// filepath: /home/wadmin/Documents/projects/MERN/elite-home/src/components/common/InputAutocomplete.tsx
import React, { useEffect, useRef, useState } from "react";
import DynamicIcon, { IconSet, IconType } from "./DynamicIcon";

interface InputAutocompleteProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  name: string;
  id: string;
  value: string;
  placeholder?: string;
  leftIcon?: { type: IconSet; name: IconType };
  errorMsg?: string;
  onPlaceSelected?: (place: google.maps.places.PlaceResult) => void;
  storePlaceData?: boolean; // Add option to store complete place data
}

const InputAutocomplete: React.FC<InputAutocompleteProps> = ({
  label,
  name,
  id,
  value,
  placeholder,
  leftIcon = undefined,
  errorMsg = undefined,
  onChange,
  onBlur,
  onPlaceSelected,
  storePlaceData = false, // Default to false for backward compatibility
  ...rest
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [autocompleteInitialized, setAutocompleteInitialized] = useState(false);
  const [placeData, setPlaceData] =
    useState<google.maps.places.PlaceResult | null>(null);

  useEffect(() => {
    // Load Google Maps API if it's not already loaded
    if (!window.google || !window.google.maps || !window.google.maps.places) {
      const loadGoogleMapsScript = () => {
        if (
          !document.querySelector('script[src*="maps.googleapis.com/maps/api"]')
        ) {
          const script = document.createElement("script");
          script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY
            }&libraries=places`;
          script.async = true;
          script.defer = true;
          script.onload = initializeAutocomplete;
          document.body.appendChild(script);
        } else if (
          window.google &&
          window.google.maps &&
          window.google.maps.places
        ) {
          initializeAutocomplete();
        }
      };

      loadGoogleMapsScript();
    } else if (!autocompleteInitialized) {
      initializeAutocomplete();
    }

    return () => {
      // Clean up if needed
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const initializeAutocomplete = () => {
    if (
      inputRef.current &&
      window.google &&
      window.google.maps &&
      window.google.maps.places
    ) {
      const autocomplete = new window.google.maps.places.Autocomplete(
        inputRef.current,
        {
          types: ["address"],
          // Using fields parameter to request utc_offset_minutes instead of utc_offset
          fields: [
            "address_components",
            "formatted_address",
            "geometry",
            "name",
            "utc_offset_minutes",
          ],
        }
      );

      autocomplete.addListener("place_changed", () => {
        const place = autocomplete.getPlace();
        setPlaceData(place);

        // Create a synthetic event to update the form value
        const event = {
          target: {
            name,
            value: place.formatted_address || "",
            // If storePlaceData is true, attach the complete place object to the event
            placeData: storePlaceData ? place : undefined,
          },
        } as React.ChangeEvent<HTMLInputElement> & {
          target: { placeData?: google.maps.places.PlaceResult };
        };

        if (onChange) {
          onChange(event);
        }

        // Pass the selected place to parent component if needed
        if (onPlaceSelected) {
          onPlaceSelected(place);
        }
      });

      setAutocompleteInitialized(true);
    }
  };

  return (
    <div className="input-outer-wrap">
      <div className={`form-group ${leftIcon ? 'position-relative' : ''}`}>
        {label && <label htmlFor={id}>{label}</label>}
        {leftIcon && (
          <div className="input-icon">
            <DynamicIcon
              iconSet={leftIcon.type}
              iconName={leftIcon.name}
              size={20}
              color="#7C7C7C"
            />
          </div>
        )}
        <input
          ref={inputRef}
          type="text"
          name={name}
          id={id}
          value={value}
          placeholder={placeholder}
          onChange={onChange}
          onBlur={onBlur}
          className="form-control"
          {...rest}
        />
        {placeData && storePlaceData && (
          <input
            type="hidden"
            name={`${name}_place_data`}
            id={`${name}_place_data`}
            value={JSON.stringify(placeData)}
          />
        )}
      </div>
      {errorMsg && <div className="error">{errorMsg}</div>}
    </div>
  );
};

export default InputAutocomplete;
