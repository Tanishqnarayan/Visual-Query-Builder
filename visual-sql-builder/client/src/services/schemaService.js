import api from './api';

const schemaService = {
  async getBuiltInSchemas() {
    const response = await api.get('/builtin-schemas');
    return response.data;
  },

  async getBuiltInSchema(id) {
    const response = await api.get(`/builtin-schemas/${id}`);
    return response.data;
  },

  async getBuiltInMockData(schemaId) {
    const response = await api.get(`/builtin-schemas/${schemaId}/mockdata`);
    return response.data;
  },

  async getCustomSchemas() {
    const response = await api.get('/schemas');
    return response.data;
  },

  async createCustomSchema(schema) {
    const response = await api.post('/schemas', schema);
    return response.data;
  },

  async updateCustomSchema(id, updates) {
    const response = await api.put(`/schemas/${id}`, updates);
    return response.data;
  },

  async deleteCustomSchema(id) {
    const response = await api.delete(`/schemas/${id}`);
    return response.data;
  },

  async addTable(schemaId, table) {
    const response = await api.post(`/schemas/${schemaId}/tables`, table);
    return response.data;
  },

  async updateTable(schemaId, tableId, updates) {
    const response = await api.put(`/schemas/${schemaId}/tables/${tableId}`, updates);
    return response.data;
  },

  async deleteTable(schemaId, tableId) {
    const response = await api.delete(`/schemas/${schemaId}/tables/${tableId}`);
    return response.data;
  }
};

export default schemaService;