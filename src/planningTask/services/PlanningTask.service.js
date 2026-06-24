import httpInstance from '../../shared/services/http.instance.js';

const BASE_URL = import.meta.env.VITE_API_BASE_URL;
const ENDPOINT = import.meta.env.VITE_TASKS_ENDPOINT_PATH || '/api/v1/designandplanning/textiles-machine/tasks';

class PlanningTaskService {
    async getAll() {
        const response = await httpInstance.get(`${BASE_URL}${ENDPOINT}`);
        return response.data;
    }
    async getById(id) {
        const response = await httpInstance.get(`${BASE_URL}${ENDPOINT}/${id}`);
        return response.data;
    }
    async create(payload) {
        const response = await httpInstance.post(`${BASE_URL}${ENDPOINT}`, payload);
        return response.data;
    }
    async update(id, payload) {
        const response = await httpInstance.put(`${BASE_URL}${ENDPOINT}/${id}`, payload);
        return response.data;
    }
    async remove(id) {
        await httpInstance.delete(`${BASE_URL}${ENDPOINT}/${id}`);
    }
}

export default new PlanningTaskService();
