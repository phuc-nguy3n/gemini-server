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
// 🎯 API Endpoint cho Chatbot (Đã bật Streaming)
app.post("/api/chat", async (req, res) => {
  // 1. Nhận câu hỏi từ Frontend
  const userQuestion = req.body.question;

  if (!userQuestion) {
    return res.status(400).end(); // Trả về lỗi 400 và kết thúc
  }

  try {
    const modelName = "gemini-2.5-flash";

    // 2. GỌI API GEMINI VÀ YÊU CẦU STREAM
    const stream = await ai.models.generateContentStream({
      model: modelName,
      contents: userQuestion,
    });

    // 3. THIẾT LẬP HEADER CHO STREAMING
    // Chúng ta gửi dữ liệu dưới dạng văn bản thuần (plain text) theo từng chunk
    res.setHeader("Content-Type", "text/plain");

    // 4. LẶP QUA STREAM VÀ GỬI TỪNG CHUNK VỀ FRONTEND
    for await (const chunk of stream) {
      // Sử dụng res.write() để gửi từng đoạn văn bản
      res.write(chunk.text);
    }

    // 5. KẾT THÚC KẾT NỐI
    res.end();
  } catch (error) {
    console.error("Lỗi khi gọi API Gemini:", error);
    // Trả về lỗi 500 nếu có sự cố
    res.status(500).end("Lỗi server khi giao tiếp với Gemini API.");
  }
});

// Khởi động Server
app.listen(PORT, () => {
  console.log(`Server đang chạy trên cổng ${PORT}`);
  console.log(`Kiểm tra API tại: http://localhost:${PORT}/api/chat`);
});
