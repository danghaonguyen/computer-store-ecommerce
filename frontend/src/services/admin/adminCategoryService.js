import api from '../api';

// Lấy danh sách danh mục
export const getCategories = async () => {
    const response = await api.get('/admin/categories');
    return response.data;
};

// Lấy chi tiết danh mục
export const getCategoryDetail = async (categoryId) => {
    const response = await api.get(`/admin/categories/${categoryId}`);
    return response.data;
};

// Tạo danh mục
export const createCategory = async (data) => {
    const response = await api.post('/admin/categories', data);
    return response.data;
};

// Cập nhật danh mục
export const updateCategory = async (categoryId, data) => {
    const response = await api.patch(`/admin/categories/${categoryId}`, data);
    return response.data;
};

// Cập nhật trạng thái
export const updateCategoryStatus = async (categoryId, isActive) => {
    const response = await api.patch(
        `/admin/categories/${categoryId}/status`,
        { is_active: isActive }
    );

    return response.data;
};

// Xóa danh mục
export const deleteCategory = async (categoryId) => {
    const response = await api.delete(`/admin/categories/${categoryId}`);
    return response.data;
};