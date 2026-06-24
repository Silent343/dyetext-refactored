import httpInstance from '../../shared/services/http.instance.js';

const endpoint = import.meta.env.VITE_PROFILES_ENDPOINT_PATH || '/profiles';

export class ProfileService {
  async getProfile(id) {
    const r = await httpInstance.get(`${endpoint}/${id}`);
    return r.data;
  }
  async updateProfile(id, data) {
    const r = await httpInstance.put(`${endpoint}/${id}`, data);
    return r.data;
  }
}
