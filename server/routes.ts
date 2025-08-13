import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertOrderSchema, orderItemSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  const BOTCAKE_API_KEY = process.env.BOTCAKE_API_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjEwMzUwNDk5NTgyMTY3NiIsInRpbWVzdGFtcCI6MTc1NDY1OTA1NH0.Ll2X6y59A_r9CMw15IDzGvgBFvhE-GKgY4PCMM5WGik";
  const SHOP_ID = "103504995821676";
  const BOTCAKE_BASE_URL = "https://botcake.io/api/public_api/v1";

  // Get products from Botcake API
  app.get("/api/products", async (req, res) => {
    try {
      // Fetch from Botcake Store API
      const response = await fetch(`${BOTCAKE_BASE_URL}/pages/${SHOP_ID}/products`, {
        headers: {
          'access-token': BOTCAKE_API_KEY,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        // If Botcake API fails, return empty array with error message
        console.error(`Botcake API error: ${response.status} ${response.statusText}`);
        return res.json({
          success: false,
          products: [],
          error: "Không thể tải menu từ hệ thống. Vui lòng thử lại sau."
        });
      }

      const data = await response.json();
      
      // Transform Botcake data to our format
      const products = (data.data || []).map((item: any) => ({
        id: item.id || item.product_id,
        name: item.name || item.title,
        description: item.description || "",
        price: parseInt(item.price) || 0,
        category: mapBotcakeCategory(item.category),
        image: item.image_url || item.image,
        isAvailable: item.is_available !== false,
        toppings: (item.toppings || []).map((topping: any) => ({
          id: topping.id,
          name: topping.name,
          price: parseInt(topping.price) || 0,
          isRequired: topping.is_required || false,
          category: topping.category
        }))
      }));

      res.json({ success: true, products });
    } catch (error) {
      console.error("Error fetching products:", error);
      res.json({
        success: false,
        products: [],
        error: "Lỗi kết nối. Vui lòng kiểm tra internet và thử lại."
      });
    }
  });

  // Search products
  app.get("/api/products/search", async (req, res) => {
    try {
      const { q, category } = req.query;
      let products = await storage.getProducts();

      if (category && category !== 'all') {
        products = products.filter(p => p.category === category);
      }

      if (q) {
        const query = String(q).toLowerCase();
        products = products.filter(p => 
          p.name.toLowerCase().includes(query) ||
          p.description?.toLowerCase().includes(query)
        );
      }

      res.json({ success: true, products });
    } catch (error) {
      console.error("Search error:", error);
      res.status(500).json({ success: false, error: "Lỗi tìm kiếm" });
    }
  });

  // Create order
  app.post("/api/orders", async (req, res) => {
    try {
      const orderData = insertOrderSchema.parse(req.body);
      
      // Validate order items
      const validatedItems = orderData.items.map(item => orderItemSchema.parse(item));
      
      // Create order in our system first
      const order = await storage.createOrder({
        ...orderData,
        items: validatedItems
      });

      try {
        // Create order in Botcake system
        const botcakeOrderData = {
          customer_name: orderData.customerName,
          customer_phone: orderData.customerPhone,
          customer_address: orderData.customerAddress,
          notes: orderData.orderNotes,
          items: validatedItems.map(item => ({
            product_id: item.productId,
            product_name: item.productName,
            quantity: item.quantity,
            unit_price: item.unitPrice,
            toppings: item.selectedToppings,
            notes: item.notes,
            total_price: item.totalPrice
          })),
          total_amount: orderData.total
        };

        const botcakeResponse = await fetch(`${BOTCAKE_BASE_URL}/pages/${SHOP_ID}/orders`, {
          method: 'POST',
          headers: {
            'access-token': BOTCAKE_API_KEY,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(botcakeOrderData)
        });

        if (botcakeResponse.ok) {
          const botcakeResult = await botcakeResponse.json();
          await storage.updateOrderStatus(order.id, "confirmed", botcakeResult.order_id);
          
          // Send Messenger notification through Botcake
          try {
            await fetch(`${BOTCAKE_BASE_URL}/pages/${SHOP_ID}/flows/send_content`, {
              method: 'POST',
              headers: {
                'access-token': BOTCAKE_API_KEY,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                psid: "broadcast", // or specific customer PSID
                content: {
                  version: "v2",
                  content: {
                    messages: [{
                      type: "text",
                      text: `🍚 Đơn hàng mới từ ${orderData.customerName}\nSĐT: ${orderData.customerPhone}\nTổng tiền: ${formatPrice(orderData.total)}`
                    }]
                  }
                }
              })
            });
          } catch (notificationError) {
            console.error("Failed to send notification:", notificationError);
          }
        }
      } catch (botcakeError) {
        console.error("Botcake order creation failed:", botcakeError);
        await storage.updateOrderStatus(order.id, "pending");
      }

      res.json({ 
        success: true, 
        order,
        message: "Đơn hàng đã được tạo thành công!"
      });

    } catch (error) {
      console.error("Order creation error:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ 
          success: false, 
          error: "Dữ liệu đơn hàng không hợp lệ",
          details: error.errors 
        });
      } else {
        res.status(500).json({ 
          success: false, 
          error: "Không thể tạo đơn hàng. Vui lòng thử lại." 
        });
      }
    }
  });

  // Get order status
  app.get("/api/orders/:id", async (req, res) => {
    try {
      const order = await storage.getOrder(req.params.id);
      if (!order) {
        return res.status(404).json({ success: false, error: "Không tìm thấy đơn hàng" });
      }
      res.json({ success: true, order });
    } catch (error) {
      console.error("Get order error:", error);
      res.status(500).json({ success: false, error: "Lỗi server" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

function mapBotcakeCategory(category: string): string {
  const categoryMap: Record<string, string> = {
    'stir_fry': 'mon-xao',
    'braised': 'mon-kho',
    'soup': 'mon-canh', 
    'fried': 'mon-chien',
    'beverage': 'giai-khat',
    'hotpot': 'lau-mam'
  };
  
  return categoryMap[category] || 'mon-xao';
}

function formatPrice(price: number): string {
  return price.toLocaleString('vi-VN') + 'đ';
}
