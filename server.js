const express = require('express');
const fs = require('fs');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

const DATA_FILE = './data.json';

if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify({
    lotteries: [],
    orders: [],
    paymentNumbers: {
      bkash: "01764776065 (Send Money)",
      nagad: "01764776065 (Send Money)"
    }
  }, null, 2));
}

const readData = () => JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
const writeData = (data) => fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));

app.get('/api/data', (req, res) => {
  res.json(readData());
});

app.post('/api/order', (req, res) => {
  const data = readData();
  const newOrder = {
    id: Date.now(),
    lotteryTitle: req.body.lotteryTitle,
    method: req.body.method,
    phone: req.body.phone,
    trxId: req.body.trxId,
    status: "Pending",
    lotteryCode: ""
  };
  data.orders.push(newOrder);
  writeData(data);
  res.json({ success: true, message: "আপনার আবেদন জমা হয়েছে! পেমেন্ট যাচাইয়ের পর কোড পাঠানো হবে।" });
});

app.post('/api/admin/lottery', (req, res) => {
  const data = readData();
  data.lotteries.push({
    id: Date.now(),
    title: req.body.title,
    price: req.body.price,
    prize: req.body.prize,
    participants: req.body.participants || "২০০ জন",
    drawInfo: req.body.drawInfo || "জানুয়ারি মাসের ২০ তারিখ (২০০ জন পূর্ণ হলেই ড্র)",
    theme: req.body.theme || "blue"
  });
  writeData(data);
  res.json({ success: true });
});

app.post('/api/admin/approve', (req, res) => {
  const data = readData();
  const order = data.orders.find(o => o.id === req.body.id);
  if (order) {
    order.status = "Approved";
    order.lotteryCode = req.body.lotteryCode;
    writeData(data);
    return res.json({ success: true });
  }
  res.status(404).json({ success: false, message: "অর্ডার পাওয়া যায়নি" });
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
