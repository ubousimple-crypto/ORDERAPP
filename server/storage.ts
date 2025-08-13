import { type Product, type InsertProduct, type Order, type InsertOrder, type CartItem, type InsertCartItem } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Products
  getProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  getProductsByCategory(category: string): Promise<Product[]>;
  searchProducts(query: string): Promise<Product[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined>;

  // Orders
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(id: string, status: string, botcakeOrderId?: string): Promise<Order | undefined>;

  // Cart
  getCartItems(sessionId: string): Promise<CartItem[]>;
  addToCart(item: InsertCartItem): Promise<CartItem>;
  updateCartItem(id: string, item: Partial<InsertCartItem>): Promise<CartItem | undefined>;
  removeFromCart(id: string): Promise<void>;
  clearCart(sessionId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private products: Map<string, Product> = new Map();
  private orders: Map<string, Order> = new Map();
  private cartItems: Map<string, CartItem> = new Map();

  constructor() {
    // Initialize with sample data structure - will be replaced by Botcake API
    this.initializeSampleStructure();
  }

  private initializeSampleStructure() {
    // This is just for structure - real data will come from Botcake API
    const sampleProduct: Product = {
      id: "sample",
      name: "Loading...",
      description: "Đang tải dữ liệu từ Botcake",
      price: 0,
      category: "mon-xao",
      image: "",
      isAvailable: false,
      toppings: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.products.set("sample", sampleProduct);
  }

  // Products
  async getProducts(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async getProductsByCategory(category: string): Promise<Product[]> {
    return Array.from(this.products.values()).filter(
      (product) => product.category === category
    );
  }

  async searchProducts(query: string): Promise<Product[]> {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.products.values()).filter(
      (product) => 
        product.name.toLowerCase().includes(lowerQuery) ||
        product.description?.toLowerCase().includes(lowerQuery)
    );
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const now = new Date();
    const product: Product = { 
      ...insertProduct, 
      id, 
      createdAt: now,
      updatedAt: now,
      image: insertProduct.image || null,
      description: insertProduct.description || null,
      isAvailable: insertProduct.isAvailable ?? true,
      toppings: insertProduct.toppings || null
    };
    this.products.set(id, product);
    return product;
  }

  async updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product | undefined> {
    const product = this.products.get(id);
    if (!product) return undefined;

    const updatedProduct: Product = {
      ...product,
      ...updates,
      updatedAt: new Date(),
      image: updates.image !== undefined ? updates.image : product.image,
      description: updates.description !== undefined ? updates.description : product.description,
      isAvailable: updates.isAvailable !== undefined ? updates.isAvailable : product.isAvailable,
      toppings: updates.toppings !== undefined ? updates.toppings : product.toppings
    };
    this.products.set(id, updatedProduct);
    return updatedProduct;
  }

  // Orders
  async getOrder(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const order: Order = {
      ...insertOrder,
      id,
      status: "pending",
      botcakeOrderId: null,
      createdAt: new Date(),
      orderNotes: insertOrder.orderNotes || null
    };
    this.orders.set(id, order);
    return order;
  }

  async updateOrderStatus(id: string, status: string, botcakeOrderId?: string): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;

    const updatedOrder: Order = {
      ...order,
      status,
      botcakeOrderId: botcakeOrderId || order.botcakeOrderId,
    };
    this.orders.set(id, updatedOrder);
    return updatedOrder;
  }

  // Cart
  async getCartItems(sessionId: string): Promise<CartItem[]> {
    return Array.from(this.cartItems.values()).filter(
      (item) => item.sessionId === sessionId
    );
  }

  async addToCart(insertItem: InsertCartItem): Promise<CartItem> {
    const id = randomUUID();
    const item: CartItem = {
      ...insertItem,
      id,
      createdAt: new Date(),
      selectedToppings: insertItem.selectedToppings || null,
      notes: insertItem.notes || null
    };
    this.cartItems.set(id, item);
    return item;
  }

  async updateCartItem(id: string, updates: Partial<InsertCartItem>): Promise<CartItem | undefined> {
    const item = this.cartItems.get(id);
    if (!item) return undefined;

    const updatedItem: CartItem = {
      ...item,
      ...updates,
    };
    this.cartItems.set(id, updatedItem);
    return updatedItem;
  }

  async removeFromCart(id: string): Promise<void> {
    this.cartItems.delete(id);
  }

  async clearCart(sessionId: string): Promise<void> {
    const itemsToDelete = Array.from(this.cartItems.entries())
      .filter(([_, item]) => item.sessionId === sessionId)
      .map(([id]) => id);
    
    itemsToDelete.forEach(id => this.cartItems.delete(id));
  }
}

export const storage = new MemStorage();
