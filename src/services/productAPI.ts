import { backendAPI } from './backendAPI';

export const productAPI = {
  getProducts: async (token?: string, params?: Record<string, any>) => {
    return await backendAPI.getProducts(params);
  },

  createProduct: async (data: any, token: string) => {
    return await backendAPI.createProduct(data);
  },

  updateProduct: async (id: string | number, data: any, token: string) => {
    return await backendAPI.updateProduct(id, data);
  },

  deleteProduct: async (id: string | number, token: string) => {
    return await backendAPI.deleteProduct(id);
  },

  bulkDeleteProducts: async (ids: number[], token: string) => {
    return await backendAPI.bulkDeleteProducts(ids);
  }
};
