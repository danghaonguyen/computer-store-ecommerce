
import api from '../api';

const brandService = {
  // Get all active brands
  getBrands: async () => {
    const response = await api.get('/catalog/brands');
    return response.data;
  },
};

export default brandService;
