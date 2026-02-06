import axios from "axios";
import type { Category, CreateProductDto, Product } from "../types/product";

const API_BASE_URL = "http://localhost:3001/api";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const MOCK_PRODUCTS: Product[] = [
  {
    id: "1",
    name: "ข้าวกะเพราไก่ไข่ดาว",
    sku: "FOOD-001",
    price: 55,
    stock: 50,
    category: "อาหาร",
    createdAt: new Date().toISOString(),
  },
  {
    id: "2",
    name: "น้ำส้มคั้นสด",
    sku: "DRINK-001",
    price: 25,
    stock: 8,
    category: "เครื่องดื่ม",
    createdAt: new Date().toISOString(),
  },
  {
    id: "3",
    name: "เสื้อยืดรายการพิเศษ",
    sku: "CLOTH-001",
    price: 299,
    stock: 0,
    category: "เสื้อผ้า",
    createdAt: new Date().toISOString(),
  },
  {
    id: "4",
    name: "น้ำยาล้างจาน",
    sku: "HOUSE-001",
    price: 35,
    stock: 40,
    category: "ของใช้",
    createdAt: new Date().toISOString(),
  },
  {
    id: "5",
    name: "กาแฟเย็นสูตรโบราณ",
    sku: "DRINK-002",
    price: 45,
    stock: 30,
    category: "เครื่องดื่ม",
    createdAt: new Date().toISOString(),
  },
];

export const productApi = {
  getAll: async (category?: Category) => {
    await new Promise((resolve) => setTimeout(resolve, 800));

    if (category) {
      return MOCK_PRODUCTS.filter((p) => p.category === category);
    }
    return MOCK_PRODUCTS;
    /* 
    const response = await api.get<Product[]>("/products", {
      params: { category },
    });
    return response.data; 
    */
  },

  create: async (dto: CreateProductDto) => {
    const newProduct: Product = {
      ...dto,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    };
    MOCK_PRODUCTS.unshift(newProduct);
    return newProduct;
    /*
    const response = await api.post<Product>("/products", dto);
    return response.data;
    */
  },

  sell: async (productId: string, quantity: number) => {
    const productIndex = MOCK_PRODUCTS.findIndex((p) => p.id === productId);
    if (productIndex > -1) {
      MOCK_PRODUCTS[productIndex] = {
        ...MOCK_PRODUCTS[productIndex],
        stock: MOCK_PRODUCTS[productIndex].stock - quantity,
      };
      return MOCK_PRODUCTS[productIndex];
    }
    throw new Error("Product not found");
    /*
    const response = await api.post<Product>("/products/sell", {
      productId,
      quantity,
    });
    return response.data;
    */
  },

  update: async (id: string, dto: CreateProductDto) => {
    const index = MOCK_PRODUCTS.findIndex((p) => p.id === id);
    if (index > -1) {
      MOCK_PRODUCTS[index] = {
        ...MOCK_PRODUCTS[index],
        ...dto,
      };
      return MOCK_PRODUCTS[index];
    }
    throw new Error("Product not found");
  },

  delete: async (id: string) => {
    const index = MOCK_PRODUCTS.findIndex((p) => p.id === id);
    if (index > -1) {
      MOCK_PRODUCTS.splice(index, 1);
      return true;
    }
    throw new Error("Product not found");
  },

  search: async (keyword: string) => {
    const lowerKeyword = keyword.toLowerCase();
    return MOCK_PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(lowerKeyword) ||
        p.sku.toLowerCase().includes(lowerKeyword),
    );
    /*
    const response = await api.get<Product[]>("/products/search", {
      params: { keyword },
    });
    return response.data;
    */
  },

  bulkPriceUpdate: async (updates: { id: string; price: number }[]) => {
    updates.forEach((u) => {
      const idx = MOCK_PRODUCTS.findIndex((p) => p.id === u.id);
      if (idx > -1) {
        MOCK_PRODUCTS[idx].price = u.price;
      }
    });
    return MOCK_PRODUCTS;
    /*
    const response = await api.put<Product[]>("/products/bulk-price-update", {
      updates,
    });
    return response.data;
    */
  },
};
