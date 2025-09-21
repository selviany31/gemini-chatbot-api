import { GoogleGenAI } from '@google/genai';
import 'dotenv/config';
import multer from 'multer';
import express from 'express';
import cors from 'cors';

const app = express();
const upload = multer();
const ai = new GoogleGenAI({});

// inisialisasi model AI
const geminiModels = {
  text: 'gemini-2.5-flash-lite',
  chat: 'gemini-2.5-pro',
  image: 'gemini-2.5-flash',
  audio: 'gemini-2.5-flash',
  video: 'gemini-2.5-flash',
  document: 'gemini-2.5-flash',
};

// initialisasi aplikasi backend/server
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const port = 3000;

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});

app.post('/chat', async (req, res) => {
  const { conversation } = req.body;

  // Guard clause 1 -- cek conversation-nya itu array atau bukan
  if (!conversation || !Array.isArray(conversation)) {
    res.status(400).json({
      success: false,
      data: null,
      message: 'Percakapan tidak valid',
    });
  }

  // Guard clause 2 --- cek integritas datanya
  let dataIsInvalid = false;

  conversation.forEach((item) => {
    if (!item) {
      dataIsInvalid = true;
    } else if (typeof item !== 'object') {
      dataIsInvalid = true;
    } else if (!item.role || !item.message) {
      dataIsInvalid = true;
    }
  });

  if (dataIsInvalid) {
    res.status(400).json({
      success: false,
      data: null,
      message: 'Ada data yang invalid pada percakapan yang dikirim',
    });
  }

  // Mapping
  const contents = conversation.map((item) => {
    return {
      role: item.role,
      parts: [{ text: item.message }],
    };
  });

  try {
    const aiResponse = await ai.models.generateContent({
      model: geminiModels.chat,
      contents,
    });
    return res.status(200).json({
      success: true,
      data: aiResponse.text,
    });
  } catch (error) {
    console.error(error);
    return res.status(error.code || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
});
