import api from './api';

const dbService = {
  async getConnections() {
    const response = await api.get('/databases');
    return response.data;
  },

  async addConnection(connection) {
    const response = await api.post('/databases', connection);
    return response.data;
  },

  async deleteConnection(id) {
    const response = await api.delete(`/databases/${id}`);
    return response.data;
  },

  async testConnection(id) {
    const response = await api.post(`/databases/${id}/test`);
    return response.data;
  },

  async executeQuery(id, sql) {
    const response = await api.post(`/databases/${id}/execute`, { sql });
    return response.data;
  }
};

export default dbService;