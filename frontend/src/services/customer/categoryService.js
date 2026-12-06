
import api from '../api';

const categoryService = {
  // Get all active categories
  getCategories: async () => {
    const response = await api.get('/catalog/categories');
    return response.data;
  },
};

export default categoryService;
