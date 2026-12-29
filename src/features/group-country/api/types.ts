export interface GroupCountry {
  id: number;
  name: string;
  created_at: string;
  status: boolean;
  created_by: string;
}

export interface GroupCountryResponse<T> {
  success: boolean;
  data?: T;
  total?: number;
  message?: string;
}

export interface GroupCountryPayload {
  name: string;
  status?: string;
}
