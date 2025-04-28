export interface locationTypes {
  address: {
    line: string;
    city: string;
    state: string;
    postalCode: string;
  };
  type: string;
  coordinates: number[];
}

export enum UserRole {
  FARMER = 'farmer',
  AGRICULTURIST = 'agriculturist',
  BUSINESS = 'business',
  GOVERNMENT = 'government',
}

export enum CategoryTypes {
  agriculture = 'agriculture',
  horticulture = 'horticulture',
  animalHusbandry = 'animalhusbandry',
}

export interface categoryTypes {
  _id: string;
  name: string;
  categoryRole: string;
  image: string;
  createdAt: string;
  updatedAt: string;
}

export interface categoryListResponseTypes {
  success: boolean;
  data: categoryTypes[];
  message: string;
  timestamp: string;
}
