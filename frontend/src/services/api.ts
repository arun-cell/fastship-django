import axios, { AxiosInstance, AxiosResponse } from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor to handle token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const refreshToken = localStorage.getItem('refresh_token');
            if (refreshToken) {
              const response = await axios.post(`${API_BASE_URL}/token/refresh/`, {
                refresh: refreshToken,
              });

              const { access } = response.data;
              localStorage.setItem('access_token', access);

              // Retry the original request
              originalRequest.headers.Authorization = `Bearer ${access}`;
              return this.client(originalRequest);
            }
          } catch (refreshError) {
            // Refresh failed, logout user
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            localStorage.removeItem('user');
            window.location.href = '/login';
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      }
    );
  }

  // Authentication endpoints
  async login(email: string, password: string) {
    const response: AxiosResponse = await this.client.post('/accounts/login/', {
      email,
      password,
    });
    return response.data;
  }

  async register(userData: any) {
    const response: AxiosResponse = await this.client.post('/accounts/register/', userData);
    return response.data;
  }

  async verifyEmail(token: string) {
    const response: AxiosResponse = await this.client.get('/accounts/verify-email/', {
      params: { token },
    });
    return response.data;
  }

  async forgotPassword(email: string) {
    const response: AxiosResponse = await this.client.post('/accounts/forgot-password/', {
      email,
    });
    return response.data;
  }

  async resetPassword(token: string, password: string) {
    const response: AxiosResponse = await this.client.post('/accounts/reset-password/', {
      token,
      password,
    });
    return response.data;
  }

  async logout(refreshToken: string) {
    const response: AxiosResponse = await this.client.post('/accounts/logout/', {
      refresh: refreshToken,
    });
    return response.data;
  }

  async getProfile() {
    const response: AxiosResponse = await this.client.get('/accounts/profile/');
    return response.data;
  }

  async updateProfile(userData: any) {
    const response: AxiosResponse = await this.client.patch('/accounts/profile/', userData);
    return response.data;
  }

  // Shipment endpoints
  async getShipments(params?: any) {
    const response: AxiosResponse = await this.client.get('/shipments/', { params });
    return response.data;
  }

  async getShipment(id: number) {
    const response: AxiosResponse = await this.client.get(`/shipments/${id}/`);
    return response.data;
  }

  async createShipment(shipmentData: any) {
    const response: AxiosResponse = await this.client.post('/shipments/', shipmentData);
    return response.data;
  }

  async updateShipment(id: number, shipmentData: any) {
    const response: AxiosResponse = await this.client.patch(`/shipments/${id}/`, shipmentData);
    return response.data;
  }

  async deleteShipment(id: number) {
    const response: AxiosResponse = await this.client.delete(`/shipments/${id}/`);
    return response.data;
  }

  async trackShipment(trackingNumber: string) {
    const response: AxiosResponse = await this.client.get(`/shipments/track/${trackingNumber}/`);
    return response.data;
  }

  async addTrackingUpdate(shipmentId: number, trackingData: any) {
    const response: AxiosResponse = await this.client.post(`/shipments/${shipmentId}/tracking/`, trackingData);
    return response.data;
  }

  async listTags() {
    const response: AxiosResponse = await this.client.get('/shipments/tags/');
    return response.data;
  }

  async addTag(shipmentId: number, name: string) {
    const response: AxiosResponse = await this.client.post(`/shipments/${shipmentId}/tags/add/`, {
      name,
    });
    return response.data;
  }

  async removeTag(shipmentId: number, name: string) {
    const response: AxiosResponse = await this.client.delete(`/shipments/${shipmentId}/tags/remove/`, {
      data: { name },
    });
    return response.data;
  }

  async publicTrackShipment(trackingNumber: string) {
    const response: AxiosResponse = await this.client.get(`/shipments/public-track/${trackingNumber}/`);
    return response.data;
  }

  async getAvailableShipments() {
    const response: AxiosResponse = await this.client.get('/shipments/available/');
    return response.data;
  }

  async acceptShipment(shipmentId: number) {
    const response: AxiosResponse = await this.client.post(`/shipments/${shipmentId}/accept/`);
    return response.data;
  }

  // Profile endpoints
  async getSellerProfile() {
    const response: AxiosResponse = await this.client.get('/accounts/seller/profile/');
    return response.data;
  }

  async updateSellerProfile(profileData: any) {
    const response: AxiosResponse = await this.client.patch('/accounts/seller/profile/', profileData);
    return response.data;
  }

  async getPartnerProfile() {
    const response: AxiosResponse = await this.client.get('/accounts/partner/profile/');
    return response.data;
  }

  async updatePartnerProfile(profileData: any) {
    const response: AxiosResponse = await this.client.patch('/accounts/partner/profile/', profileData);
    return response.data;
  }

  async updatePartnerLocation(locationData: any) {
    const response: AxiosResponse = await this.client.patch('/accounts/partner/location/', locationData);
    return response.data;
  }

  // Cancel shipment
  async cancelShipment(shipmentId: number) {
    const response: AxiosResponse = await this.client.get(`/shipments/${shipmentId}/cancel/`);
    return response.data;
  }

  // Review by token
  async getReviewByToken(token: string) {
    const response: AxiosResponse = await this.client.get(`/shipments/review/${token}/`);
    return response.data;
  }

  async submitReviewByToken(token: string, rating: number, comment?: string) {
    const response: AxiosResponse = await this.client.post(`/shipments/review/${token}/submit/`, { rating, comment });
    return response.data;
  }
}

export const apiService = new ApiService();
export default apiService;
