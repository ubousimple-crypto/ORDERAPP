const BOTCAKE_API_KEY = import.meta.env.VITE_BOTCAKE_API_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjEwMzUwNDk5NTgyMTY3NiIsInRpbWVzdGFtcCI6MTc1NDY1OTA1NH0.Ll2X6y59A_r9CMw15IDzGvgBFvhE-GKgY4PCMM5WGik";
const SHOP_ID = "103504995821676";
const BOTCAKE_BASE_URL = "https://botcake.io/api/public_api/v1";

export interface BotcakeProduct {
  id: string;
  name: string;
  description?: string;
  price: number;
  category: string;
  image_url?: string;
  is_available: boolean;
  toppings?: BotcakeTopping[];
}

export interface BotcakeTopping {
  id: string;
  name: string;
  price: number;
  is_required: boolean;
  category?: string;
}

export interface BotcakeOrder {
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  notes?: string;
  items: BotcakeOrderItem[];
  total_amount: number;
}

export interface BotcakeOrderItem {
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  toppings: BotcakeTopping[];
  notes?: string;
  total_price: number;
}

class BotcakeAPI {
  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${BOTCAKE_BASE_URL}/pages/${SHOP_ID}${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'access-token': BOTCAKE_API_KEY,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`Botcake API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  async getProducts(): Promise<BotcakeProduct[]> {
    try {
      const data = await this.request('/products');
      return data.data || [];
    } catch (error) {
      console.error('Failed to fetch products from Botcake:', error);
      return [];
    }
  }

  async createOrder(order: BotcakeOrder): Promise<{ success: boolean; order_id?: string; error?: string }> {
    try {
      const data = await this.request('/orders', {
        method: 'POST',
        body: JSON.stringify(order),
      });
      return { success: true, order_id: data.order_id };
    } catch (error) {
      console.error('Failed to create order in Botcake:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  async sendMessengerNotification(message: string, psid?: string): Promise<boolean> {
    try {
      await this.request('/flows/send_content', {
        method: 'POST',
        body: JSON.stringify({
          psid: psid || "broadcast",
          content: {
            version: "v2",
            content: {
              messages: [{
                type: "text",
                text: message
              }]
            }
          }
        }),
      });
      return true;
    } catch (error) {
      console.error('Failed to send Messenger notification:', error);
      return false;
    }
  }
}

export const botcakeAPI = new BotcakeAPI();
