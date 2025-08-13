import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertOrderSchema, orderItemSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  const BOTCAKE_API_KEY = process.env.BOTCAKE_API_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjEwMzUwNDk5NTgyMTY3NiIsInRpbWVzdGFtcCI6MTc1NDY1OTA1NH0.Ll2X6y59A_r9CMw15IDzGvgBFvhE-GKgY4PCMM5WGik";
  const SHOP_ID = "103504995821676";
  const BOTCAKE_BASE_URL = "https://botcake.io/api/public_api/v1";

  // Get products - Using sample data based on menu images provided
  app.get("/api/products", async (req, res) => {
    try {
      // Sample menu data based on the Vietnamese restaurant menu images provided
      const products = [
        // Món Xào (Stir-fry dishes)
        {
          id: "canh-ca-loc-nau-bau",
          name: "Canh Cá Lóc Nấu Bầu",
          description: "Canh cá lóc nấu với bầu, thơm ngon đậm đà hương vị miền Tây",
          price: 60000,
          category: "mon-canh",
          image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: [
            { id: "t1", name: "Thêm rau", price: 5000, isRequired: false, category: "extra" },
            { id: "t2", name: "Ít cay", price: 0, isRequired: false, category: "taste" },
            { id: "t3", name: "Thêm cơm", price: 5000, isRequired: false, category: "extra" }
          ]
        },
        {
          id: "canh-chua-ca-bop",
          name: "Canh Chua Cá Bớp",
          description: "Canh chua cá bớp với cà chua, thơm, bí đao",
          price: 50000,
          category: "mon-canh",
          image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: [
            { id: "t4", name: "Thêm cơm", price: 5000, isRequired: false, category: "extra" },
            { id: "t5", name: "Ít chua", price: 0, isRequired: false, category: "taste" }
          ]
        },
        {
          id: "canh-chua-ca-tim",
          name: "Canh Chua Cá Tím",
          description: "Canh chua cá tím với rau thơm miền Tây",
          price: 50000,
          category: "mon-canh", 
          image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: []
        },
        {
          id: "canh-chua-ca-hu-ba-sa",
          name: "Canh Chua Cá Hú - Bá Sá",
          description: "Canh chua cá hú bá sá đặc sản miền Tây",
          price: 60000,
          category: "mon-canh",
          image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: []
        },
        {
          id: "kho-ca-loc-chien",
          name: "Kho Cá Lóc Chiên",
          description: "Cá lóc chiên kho với nước mắm đậm đà",
          price: 60000,
          category: "mon-chien",
          image: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: [
            { id: "t6", name: "Thêm cơm", price: 5000, isRequired: false, category: "extra" },
            { id: "t7", name: "Ít mặn", price: 0, isRequired: false, category: "taste" },
            { id: "t8", name: "Thêm rau sống", price: 3000, isRequired: false, category: "extra" }
          ]
        },
        {
          id: "ca-chien-khong-nau-thit-ba",
          name: "Cá Chiên Không Nấu Thịt Ba",
          description: "Cá chiên giòn ăn kèm với thịt ba rọi",
          price: 60000,
          category: "mon-chien",
          image: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: []
        },
        {
          id: "canh-khoi-mo",
          name: "Canh Khôi Mó",
          description: "Canh khôi mó truyền thống miền Tây",
          price: 60000,
          category: "mon-canh",
          image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: []
        },
        // Món Chiên
        {
          id: "ca-lac-pho-tieu",
          name: "Cá Lóc Phô Tiêu",
          description: "Cá lóc nướng phô tiêu thơm ngon",
          price: 60000,
          category: "mon-chien",
          image: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: []
        },
        {
          id: "ca-pao-sa-ot",
          name: "Cá Pào Sả Ớt", 
          description: "Cá pào nướng với sả ớt đặc biệt",
          price: 50000,
          category: "mon-chien",
          image: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: []
        },
        {
          id: "vit-kho-dung",
          name: "Vịt Kho Đung",
          description: "Vịt kho đung kiểu miền Tây",
          price: 50000,
          category: "mon-kho",
          image: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: []
        },
        {
          id: "ca-bien-kho-ca",
          name: "Cá Biên Kho Cá",
          description: "Cá biên kho đậm đà hương vị",
          price: 80000,
          category: "mon-kho",
          image: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: []
        },
        {
          id: "nam-chung",
          name: "Nấm Chung",
          description: "Nấm chung xào thơm ngon",
          price: 80000,
          category: "mon-xao",
          image: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: []
        },
        {
          id: "thi-kho-hot-vit",
          name: "Thịt Kho Hột Vịt",
          description: "Thịt kho với hột vịt đặc biệt",
          price: 50000,
          category: "mon-kho",
          image: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: []
        },
        {
          id: "com-kao-ho",
          name: "Cơm Kẻo Hờ",
          description: "Cơm kẻo hờ đặc sản",
          price: 140000,
          category: "mon-kho",
          image: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: []
        },
        {
          id: "luon-kho-sa-ot",
          name: "Lươn Kho Sả Ớt",
          description: "Lươn kho với sả ớt thơm ngon",
          price: 140000,
          category: "mon-kho",
          image: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: []
        },
        {
          id: "ech-xao-sa-ot",
          name: "Ếch Xào Sả Ớt",
          description: "Ếch xào sả ớt cay nồng",
          price: 120000,
          category: "mon-xao",
          image: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: []
        },
        {
          id: "suon-heo-ram-man",
          name: "Sườn Heo Ram Mắm",
          description: "Sườn heo ram mắm đậm đà",
          price: 120000,
          category: "mon-kho",
          image: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: []
        },
        // Lẩu Mắm
        {
          id: "lau-mam-nho",
          name: "Lẩu Mắm (Nhỏ)",
          description: "Lẩu mắm truyền thống size nhỏ 2-3 người",
          price: 220000,
          category: "lau-mam",
          image: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: [
            { id: "t20", name: "Bún tươi", price: 10000, isRequired: true, category: "base" },
            { id: "t21", name: "Thêm tôm", price: 15000, isRequired: false, category: "extra" },
            { id: "t22", name: "Thêm cá", price: 20000, isRequired: false, category: "extra" },
            { id: "t23", name: "Rau sống", price: 5000, isRequired: false, category: "extra" },
            { id: "t24", name: "Ít cay", price: 0, isRequired: false, category: "taste" }
          ]
        },
        {
          id: "lau-mam-vua",
          name: "Lẩu Mắm (Vừa)",
          description: "Lẩu mắm truyền thống size vừa 4-5 người",
          price: 260000,
          category: "lau-mam",
          image: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: [
            { id: "t25", name: "Bún tươi", price: 15000, isRequired: true, category: "base" },
            { id: "t26", name: "Thêm tôm", price: 20000, isRequired: false, category: "extra" },
            { id: "t27", name: "Thêm cá", price: 25000, isRequired: false, category: "extra" },
            { id: "t28", name: "Rau sống", price: 5000, isRequired: false, category: "extra" }
          ]
        },
        {
          id: "lau-mam-lon",
          name: "Lẩu Mắm (Lớn)",
          description: "Lẩu mắm truyền thống size lớn 6-8 người",
          price: 350000,
          category: "lau-mam",
          image: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: [
            { id: "t29", name: "Bún tươi", price: 20000, isRequired: true, category: "base" },
            { id: "t30", name: "Thêm tôm", price: 30000, isRequired: false, category: "extra" },
            { id: "t31", name: "Thêm cá", price: 35000, isRequired: false, category: "extra" },
            { id: "t32", name: "Thêm bạch tuộc", price: 25000, isRequired: false, category: "extra" },
            { id: "t33", name: "Rau sống", price: 10000, isRequired: false, category: "extra" }
          ]
        },
        // Giải khát
        {
          id: "tra-da",
          name: "Trá Đá",
          description: "Trà đá mát lạnh",
          price: 6000,
          category: "giai-khat",
          image: "https://images.unsplash.com/photo-1571934811086-9c9b5b22c3c1?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: []
        },
        {
          id: "nuoc-suoi",
          name: "Nước Suối",
          description: "Nước suối lạnh",
          price: 10000,
          category: "giai-khat",
          image: "https://images.unsplash.com/photo-1571934811086-9c9b5b22c3c1?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: []
        },
        {
          id: "nuoc-mat",
          name: "Nước Mắt",
          description: "Nước mắt truyền thống",
          price: 10000,
          category: "giai-khat",
          image: "https://images.unsplash.com/photo-1571934811086-9c9b5b22c3c1?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: []
        },
        {
          id: "nuoc-ngot",
          name: "Nước Ngọt",
          description: "Các loại nước ngọt",
          price: 15000,
          category: "giai-khat",
          image: "https://images.unsplash.com/photo-1571934811086-9c9b5b22c3c1?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: []
        },
        {
          id: "nuoc-ep-cam-dua-hau",
          name: "Nước Ép Cam / Dưa Hấu",
          description: "Nước ép cam hoặc dưa hấu tươi",
          price: 20000,
          category: "giai-khat",
          image: "https://images.unsplash.com/photo-1571934811086-9c9b5b22c3c1?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: []
        },
        {
          id: "bia-corona-330ml",
          name: "Bia Corona 330ml",
          description: "Bia Corona nhập khẩu",
          price: 35000,
          category: "giai-khat",
          image: "https://images.unsplash.com/photo-1571934811086-9c9b5b22c3c1?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: []
        },
        {
          id: "bia-hennessy-350ml",
          name: "Bia Hennessy 350ml",
          description: "Bia Hennessy cao cấp",
          price: 22000,
          category: "giai-khat",
          image: "https://images.unsplash.com/photo-1571934811086-9c9b5b22c3c1?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: []
        },
        {
          id: "bia-blanc-1664",
          name: "Bia Blanc 1664",
          description: "Bia Blanc 1664 Pháp",
          price: 20000,
          category: "giai-khat",
          image: "https://images.unsplash.com/photo-1571934811086-9c9b5b22c3c1?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: []
        }
      ];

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
      
      // Use the same product data as /api/products endpoint
      let products = [
        // Món Canh
        {
          id: "canh-ca-loc-nau-bau",
          name: "Canh Cá Lóc Nấu Bầu",
          description: "Canh cá lóc nấu với bầu, thơm ngon đậm đà hương vị miền Tây",
          price: 60000,
          category: "mon-canh",
          image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: [
            { id: "t1", name: "Thêm rau", price: 5000, isRequired: false, category: "extra" },
            { id: "t2", name: "Ít cay", price: 0, isRequired: false, category: "taste" },
            { id: "t3", name: "Thêm cơm", price: 5000, isRequired: false, category: "extra" }
          ]
        },
        {
          id: "canh-chua-ca-bop",
          name: "Canh Chua Cá Bớp",
          description: "Canh chua cá bớp với cà chua, thơm, bí đao",
          price: 50000,
          category: "mon-canh",
          image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: [
            { id: "t4", name: "Thêm cơm", price: 5000, isRequired: false, category: "extra" },
            { id: "t5", name: "Ít chua", price: 0, isRequired: false, category: "taste" }
          ]
        },
        {
          id: "kho-ca-loc-chien",
          name: "Kho Cá Lóc Chiên",
          description: "Cá lóc chiên kho với nước mắm đậm đà",
          price: 60000,
          category: "mon-chien",
          image: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: [
            { id: "t6", name: "Thêm cơm", price: 5000, isRequired: false, category: "extra" },
            { id: "t7", name: "Ít mặn", price: 0, isRequired: false, category: "taste" },
            { id: "t8", name: "Thêm rau sống", price: 3000, isRequired: false, category: "extra" }
          ]
        },
        {
          id: "lau-mam-nho",
          name: "Lẩu Mắm (Nhỏ)",
          description: "Lẩu mắm truyền thống size nhỏ 2-3 người",
          price: 220000,
          category: "lau-mam",
          image: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: [
            { id: "t20", name: "Bún tươi", price: 10000, isRequired: true, category: "base" },
            { id: "t21", name: "Thêm tôm", price: 15000, isRequired: false, category: "extra" },
            { id: "t22", name: "Thêm cá", price: 20000, isRequired: false, category: "extra" },
            { id: "t23", name: "Rau sống", price: 5000, isRequired: false, category: "extra" },
            { id: "t24", name: "Ít cay", price: 0, isRequired: false, category: "taste" }
          ]
        },
        {
          id: "tra-da",
          name: "Trà Đá",
          description: "Trà đá mát lạnh",
          price: 6000,
          category: "giai-khat",
          image: "https://images.unsplash.com/photo-1571934811086-9c9b5b22c3c1?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
          isAvailable: true,
          toppings: []
        }
      ];

      if (category && category !== 'all') {
        products = products.filter(p => p.category === category);
      }

      if (q) {
        const query = String(q).toLowerCase();
        products = products.filter(p => 
          p.name.toLowerCase().includes(query) ||
          (p.description && p.description.toLowerCase().includes(query))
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
