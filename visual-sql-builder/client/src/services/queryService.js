import api from './api';

const queryService = {
  async getSavedQueries() {
    const response = await api.get('/queries');
    return response.data;
  },

  async getSavedQuery(id) {
    const response = await api.get(`/queries/${id}`);
    return response.data;
  },

  async saveQuery(query) {
    const response = await api.post('/queries', query);
    return response.data;
  },

  async updateQuery(id, updates) {
    const response = await api.put(`/queries/${id}`, updates);
    return response.data;
  },

  async deleteQuery(id) {
    const response = await api.delete(`/queries/${id}`);
    return response.data;
  }
};

export default queryService;