import api from '../api';

// Lấy danh sách thương hiệu
export const getBrands = async () => {
    const response = await api.get('/admin/brands');
    return response.data;
};

// Lấy chi tiết thương hiệu
export const getBrandDetail = async (brandId) => {
    const response = await api.get(`/admin/brands/${brandId}`);
    return response.data;
};

// Tạo thương hiệu
export const createBrand = async (data) => {
    const response = await api.post('/admin/brands', data);
    return response.data;
};

// Cập nhật thương hiệu
export const updateBrand = async (brandId, data) => {
    const response = await api.patch(`/admin/brands/${brandId}`, data);
    return response.data;
};

// Cập nhật trạng thái
export const updateBrandStatus = async (brandId, isActive) => {
    const response = await api.patch(
        `/admin/brands/${brandId}/status`,
        { is_active: isActive }
    );

    return response.data;
};

// Xóa thương hiệu
export const deleteBrand = async (brandId) => {
    const response = await api.delete(`/admin/brands/${brandId}`);
    return response.data;
};