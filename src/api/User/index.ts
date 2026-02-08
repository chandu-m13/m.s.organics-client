import axiosInstance from '../axiosConfig';

export const UserService = {
  login: async (email: string, password: string): Promise<any> => {
    // console.log('Login URL:', `/user/login`);
    const response = await axiosInstance.post(`/user/login`, {
      email,
      password
    });
    // console.log('Response : ', response.data)
    return response.data;
  },

  logout: async (): Promise<any> => {
    // Cookies contain tokens and will be cleared by server
    const response = await axiosInstance.post(`/user/logout`);
    return response.data;
  },

  refreshToken: async (refreshToken: string): Promise<any> => {
    const response = await axiosInstance.post(
      `/user/refresh-token`,
      { refreshToken }
    );
    return response.data;
  },

  resetPassword: async (userId: number, currentPassword: string, newPassword: string): Promise<any> => {
    const response = await axiosInstance.post(
      `/user/reset-password`,
      {
        userId,
        currentPassword,
        newPassword
      }
    );
    return response.data;
  },

  getProfile: async (userId?: number): Promise<any> => {
    const response = await axiosInstance.get(`/user/profile`, {
      params: { userId }
    });
    return response.data;
  }
};

