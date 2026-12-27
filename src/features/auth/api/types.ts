export interface AdminPermission {
  permission_id: number;
  permission_name: string;
  read: number;
  write: number;
  update: number;
  delete: number;
}

export interface AdminProfile {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  photo: string;
  phone_number: string;
  gender?: string | null;
  role?: string | null;
  status: boolean;
  twoFA?: number;
  permissions: {
    role_id: number;
    role_name: string;
    permissions: AdminPermission[];
  };
}
export interface PasswordResetResult {
  success: boolean;
  message?: string;
  token?: string;
}
