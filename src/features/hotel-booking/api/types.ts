export interface THotelBookings {
  nights?: number;
  room_type?: string;
  total_guests?: number;
  booked_by?: string;
  agency_name?: string;
  id: number;
  booking_ref: string;
  hotel_code: number;
  hotel_name: string;
  sell_price: SellPrice;
  checkin_date: string;
  checkout_date: string;
  status: string;
  finalized: boolean;
  created_at: string;
}

export interface SellPrice {
  price: number;
  tax: number;
  total_price: number;
  markup: number;
  discount: number;
  agent_markup: number;
  agent_discount: number;
}

export type IHotelBookingDetails = {
  id: number;
  booking_ref: string;
  hotel_code: number;
  hotel_name: string;
  checkin_date: string;
  checkout_date: string;
  supplier: string;
  source_type: string;
  agency_id: number;
  agency_name: string;
  created_by: number;
  created_by_name: string;
  created_at: string;
  holder: Holder;
  sell_price: SellPrice;
  confirmation_no: string | null;
  supplier_ref: string | null;
  refundable: boolean;
  free_cancellation: boolean;
  hotel_extra_charges: HotelExtraCharges;
  status: string;
  hotel_data: HotelData;
  city_code: number;
  city_country_name: string;
  finalized: boolean;
  free_cancellation_last_date: string;
  supplier_cancellation_data: SupplierCancellationData;
  search_id: string;
  rooms: Room[];
  travelers: Traveler[];
  supplier_price: {
    price: number;
    tax: number;
    total_price: number;
  };
};

export interface Holder {
  title: string;
  name: string;
  surname: string;
  phone_number: string;
  client_nationality: string;
  email: string;
}

export interface HotelData {
  name: string;
  hotel_code: string;
  category: number;
  geolocation: Geolocation;
  contact_details: ContactDetails;
  images: Images;
  facilities: string;
}

export interface ContactDetails {
  email: string;
  phone: string;
  fax: string;
  website_url: string;
  address: string;
  city_code: string;
  country: string;
}

export interface Geolocation {
  latitude: number;
  longitude: number;
}

export interface Images {
  main_image: string;
  additional_images: AdditionalImage[];
}

export interface AdditionalImage {
  id: number;
  image_url: string;
  image_caption: ImageCaption;
  hotel_code: number;
}

export enum ImageCaption {
  Guestroom = 'Guestroom'
}

export interface HotelExtraCharges {
  total_payable_amount: number;
  payable_currency: string;
  charges_name: unknown[];
}

export interface Room {
  description: string;
  no_of_adults: number;
  no_of_children: number;
  no_of_rooms: number;
  room_reference: string;
  room_type: string;
}

export interface SupplierCancellationData {
  no_show_fee: number;
  details: Detail[];
  free_cancellation: boolean;
  free_cancellation_last_date: string;
  free_cancellation_modified_last_date: string;
}

export interface Detail {
  fee: number;
  from_date: string;
}

export interface Traveler {
  id: number;
  booking_id: number;
  room: number;
  type: string;
  title: string;
  name: string;
  surname: string;
  id_file: string | null;
}

export type HotelFilters = { page: number; limit: number };
export type HotelResponse<T> = { success: boolean; data?: T; total?: number; message?: string };
export const hotelStatuses = ['Pending', 'Booked', 'Cancelled', 'Confirmed'] as const;
