import type { Express } from "express";
import { createServer, type Server } from "http";

export async function registerRoutes(app: Express): Promise<Server> {
  // Các biến môi trường giả định
  const BOTCAKE_API_KEY = process.env.BOTCAKE_API_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...";
  const SHOP_ID = "103504995821676";
  const BOTCAKE_BASE_URL = "https://botcake.io/api/public_api/v1";

  // Dữ liệu sản phẩm mẫu
  const products = [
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
    // ... các sản phẩm khác giữ nguyên ...
  ];

  // GET /api/products
  app.get("/api/products", async (req, res) => {
    try {
      res.json({ success: true, products });
    } catch (error) {
      console.error("Error fetching products:", error);
      res.json({ success: false, products: [], error: "Lỗi kết nối. Vui lòng kiểm tra internet và thử lại." });
    }
  });

  // GET /api/products/search
  app.get("/api/products/search", async (req, res) => {
    try {
      const { q, category } = req.query;

      let filteredProducts = products;

      if (category && typeof category === "string") {
        filteredProducts = filteredProducts.filter(p => p.category === category);
      }

      if (q && typeof q === "string") {
        const queryLower = q.toLowerCase();
        filteredProducts = filteredProducts.filter(p =>
          p.name.toLowerCase().includes(queryLower) ||
          p.description.toLowerCase().includes(queryLower)
        );
      }

      res.json({ success: true, products: filteredProducts });
    } catch (error) {
      console.error("Error searching products:", error);
      res.json({ success: false, products: [], error: "Lỗi tìm kiếm. Vui lòng thử lại." });
    }
  });

  // POST /api/orders xử lý đặt hàng
  app.post("/api/orders", (req, res) => {
    try {
      const orderData = req.body; // Lấy dữ liệu đơn hàng từ client

      // TODO: Bạn có thể lưu đơn hàng, gọi API bên ngoài hoặc xử lý thêm ở đây

      // Trả về kết quả thành công cùng dữ liệu đơn hàng
      res.status(200).json({
        success: true,
        message: "Đơn hàng đã được ghi nhận",
        order: orderData
      });
    } catch (error) {
      console.error("Error processing order:", error);
      res.status(500).json({
        success: false,
        message: "Đã xảy ra lỗi khi xử lý đơn hàng"
      });
    }
  });

  // Tạo và trả về server HTTP chạy app
  return createServer(app);
}
