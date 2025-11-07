// Import các thư viện cần thiết
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
require("dotenv").config(); // Dùng để đọc file .env
const { GoogleGenAI } = require("@google/genai");

const app = express();
const PORT = process.env.PORT || 3001; // Server chạy trên cổng 3001

// Middlewares
// Cho phép frontend React gọi đến (Đảm bảo thay * bằng domain của frontend khi deploy)
app.use(cors());
app.use(bodyParser.json()); // Xử lý dữ liệu JSON gửi từ frontend

// Lấy Khóa API an toàn từ biến môi trường
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Khởi tạo client Gemini
const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

// 🎯 API Endpoint cho Chatbot
app.post("/api/chat", async (req, res) => {
  // 1. Nhận câu hỏi từ Frontend
  const userQuestion = req.body.question;

  if (!userQuestion) {
    return res.status(400).json({ error: "Câu hỏi không được để trống." });
  }

  try {
    const modelName = "gemini-2.5-flash";

    // 2. GỌI API GEMINI
    const response = await ai.models.generateContent({
      model: modelName,
      contents: userQuestion,
    });

    // 3. Gửi lại kết quả cho Frontend
    res.json({ answer: response.text });
  } catch (error) {
    console.error("Lỗi khi gọi API Gemini:", error);
    res.status(500).json({ error: "Lỗi server khi giao tiếp với Gemini API." });
  }
});

// Khởi động Server
app.listen(PORT, () => {
  console.log(`Server đang chạy trên cổng ${PORT}`);
  console.log(`Kiểm tra API tại: http://localhost:${PORT}/api/chat`);
});
