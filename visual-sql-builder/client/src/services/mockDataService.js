import api from './api';

const mockDataService = {
  async getMockData(tableId) {
    const response = await api.get(`/mockdata/${tableId}`);
    return response.data;
  },

  async getBatchMockData(schemaId) {
    const response = await api.get(`/mockdata/batch/${schemaId}`);
    return response.data;
  },

  async setMockData(tableId, rows) {
    const response = await api.put(`/mockdata/${tableId}`, { rows });
    return response.data;
  },

  async deleteMockData(tableId) {
    const response = await api.delete(`/mockdata/${tableId}`);
    return response.data;
  }
};

export default mockDataService;