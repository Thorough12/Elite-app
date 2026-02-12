import React, { useEffect, useState } from 'react';
import { FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { google_key } from '../../Utils/constants';

type Prediction = {
  placePrediction: {
    placeId: string;
    text: {
      text: string;
    };
  };
};

type PlaceDetails = {
  location?: {
    latitude: number;
    longitude: number;
  };
  addressComponents?: any;
};

type Props = {
  text: string;
  label?: string;
  placeData: (data: PlaceDetails & { address: string }) => void;
  children?: React.ReactNode;
  predictionState?: [];
  cleanSuggetion: boolean
};

export const CustomGoogleAutoComplete: React.FC<Props> = ({
  text,
  label,
  placeData,
  children,
  predictionState = [],
  cleanSuggetion = false,
}) => {

  const [predictions, setPredictions] = useState<Prediction[] | null>(null);
  const [placeDetails, setPlaceDetails] = useState<PlaceDetails | null>(null);

  useEffect(() => {
    if (text.length > 0) {
      fetchPlaces(text);
    } else {
      setPredictions(null);
    }
  }, [text]);

  async function fetchPlaces(input: string) {
    const endpoint = `https://places.googleapis.com/v1/places:autocomplete`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': 'AIzaSyA7vlk2KUAjUt_COwxINOxqnddCc0CNdjo',
        'X-Goog-FieldMask': '*',
      },
      body: JSON.stringify({
        input,
        languageCode: 'en',
        regionCode: 'IN',
      }),
    });

    const data = await response.json();
    // setPredictions(predictionState)
    if (cleanSuggetion) {
      setPredictions(predictionState)
    }
    else {

      setPredictions(data?.suggestions ?? predictionState);
    }
    console.log('Predictions:', JSON.stringify(data));
  }

  async function fetchPlaceDetails(placeId: string, place: string) {
    // console.log('Place ID:', placeId);
    // console.log('Place:', place);
    const endpoint = `https://places.googleapis.com/v1/places/${placeId}`;

    try {
      const response = await fetch(
        `${endpoint}?fields=location,addressComponents&key=${google_key}`,
      );
      const data = await response.json();
      // console.log('Place Details:', JSON.stringify({ ...data, address: place }));
      placeData({ ...data, address: place });
      setPlaceDetails(data);
      setPredictions(null);
    } catch (error) {
      console.error('Error fetching place details:', error);
    }
  }

  const handleSelect = (placeId: string, place: string) => {
    console.log('Selected Place:', placeId);
    fetchPlaceDetails(placeId, place);
  };

  return (
    <View style={{ marginHorizontal: 10 }}>
      <FlatList
        data={predictions ?? []}
        scrollEnabled={false}
        keyExtractor={(item) => item.placePrediction.placeId}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() =>
              handleSelect(
                item.placePrediction.placeId,
                item.placePrediction.text.text,
              )
            }
          >
            <Text
              style={{
                padding: 10,
                borderBottomWidth: 1,
                borderColor: '#eee',
                color: 'gray'
              }}
            >
              {item.placePrediction.text.text}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};
