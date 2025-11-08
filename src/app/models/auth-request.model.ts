export interface UserRegistrationRequest {
  username: string;
  password: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  profilePhotoUrl?: string;
  role: 'PATIENT' | 'DOCTOR' | 'ADMIN';
}

export interface LoginRequest {
  username: string;
  password: string;
}
