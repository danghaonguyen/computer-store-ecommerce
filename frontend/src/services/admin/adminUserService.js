import api from '../api';

const adminUserService = {
    // GET USERS
    getUsers: async () => {
        const response = await api.get('/admin/users');
        return response.data;
    },

    // GET USER DETAIL
    getUserDetail: async (userId) => {
        const response = await api.get(`/admin/users/${userId}`);
        return response.data;
    },

    // UPDATE USER
    updateUser: async (userId, data) => {
        const response = await api.patch(`/admin/users/${userId}`, data);
        return response.data;
    },

    // UPDATE USER STATUS
    updateUserStatus: async (userId, isActive) => {
        const response = await api.patch(
            `/admin/users/${userId}/status`,
            { is_active: isActive }
        );
        return response.data;
    },

    // UPDATE USER ROLES
    updateUserRoles: async (userId, roles) => {
        const response = await api.patch(
            `/admin/users/${userId}/roles`,
            { roles }
        );
        return response.data;
    }
};

export default adminUserService;
