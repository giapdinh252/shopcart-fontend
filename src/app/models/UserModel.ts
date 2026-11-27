export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phoneNumber?: string | null;
  avatarUrl?: string | null;
  role: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  addresses?: UserAddress[];
}

export interface UserAddress {
  id: string;
  receiverName: string;
  phoneNumber: string;
  province: string;
  district: string;
  ward: string;
  detailAddress: string;
  isDefault?: boolean;
}

export interface UpdateProfilePayload {
  fullName?: string;
  phoneNumber?: string;
  avatarUrl?: string;
}

export interface CreateAddressPayload {
  receiverName: string;
  phoneNumber: string;
  province: string;
  district: string;
  ward: string;
  detailAddress: string;
  isDefault?: boolean;
}
