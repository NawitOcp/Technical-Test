const express = require('express');
const app = express();
app.use(express.json());

/* ================================
   Mock In-Memory Database
================================ */
let products = [];
let currentId = 1;

const VALID_CATEGORIES = ["อาหาร", "เครื่องดื่ม", "ของใช้", "เสื้อผ้า"];

/* ================================
   Helper: Validate Product
================================ */
function validateProduct(data) {
    const errors = [];

    if (!data.name?.trim()) errors.push("ชื่อสินค้าต้องไม่ว่าง");

    if (!data.sku || data.sku.length < 3)
        errors.push("รหัสสินค้าต้องมีอย่างน้อย 3 ตัวอักษร");
    else if (products.some(p => p.sku === data.sku))
        errors.push("SKU ซ้ำกับสินค้าที่มีอยู่แล้ว");

    if (data.price == null || data.price <= 0)
        errors.push("ราคาต้องมากกว่า 0");

    if (data.stock == null || data.stock < 0)
        errors.push("จำนวนคงเหลือต้องไม่ติดลบ");

    if (!VALID_CATEGORIES.includes(data.category))
        errors.push("หมวดหมู่ไม่ถูกต้อง");

    return errors;
}

/* ================================
   1) เพิ่มสินค้าใหม่
   POST /api/products
================================ */
app.post('/api/products', (req, res) => {
    const errors = validateProduct(req.body);

    if (errors.length > 0) {
        return res.status(400).json({ errors });
    }

    const product = {
        id: currentId++,
        name: req.body.name,
        sku: req.body.sku,
        price: req.body.price,
        stock: req.body.stock,
        category: req.body.category,
        createdAt: new Date().toISOString()
    };

    products.push(product);

    res.status(201).json(product);
});

/* ================================
   2) ดึงรายการสินค้า (Filter ได้)
   GET /api/products?category=อาหาร
================================ */
app.get('/api/products', (req, res) => {
    const { category } = req.query;
    if (category) {
        return res.json(products.filter(p => p.category === category));
    }
    res.json(products);
});

/* ================================
   3) ตัดสต็อก
   POST /api/products/sell
================================ */
app.post('/api/products/sell', (req, res) => {
    const { productId, quantity } = req.body;

    if (!quantity || quantity <= 0)
        return res.status(400).json({ error: "จำนวนที่ขายต้องมากกว่า 0" });

    const product = products.find(p => p.id === productId);
    if (!product)
        return res.status(404).json({ error: "ไม่พบสินค้า" });

    if (product.stock < quantity)
        return res.status(400).json({ error: "สต็อกไม่พอ" });

    product.stock -= quantity;

    res.json({
        message: "ขายสินค้าสำเร็จ",
        product
    });
});

/* ================================
   4) ค้นหาสินค้า
   GET /api/products/search?keyword=ข้าว
================================ */
app.get('/api/products/search', (req, res) => {
    const { keyword } = req.query;
    if (!keyword) return res.json([]);

    const kw = keyword.toLowerCase();

    const result = products.filter(p =>
        p.name.toLowerCase().includes(kw) ||
        p.sku.toLowerCase().includes(kw)
    );

    res.json(result);
});

/* ================================
   5) อัพเดทราคารวมชุด
   PUT /api/products/bulk-price-update
================================ */
app.put('/api/products/bulk-price-update', (req, res) => {
    const updates = req.body; // [{productId, newPrice}]
    let success = 0;

    updates.forEach(u => {
        const product = products.find(p => p.id === u.productId);
        if (product && u.newPrice > 0) {
            product.price = u.newPrice;
            success++;
        }
    });

    res.json({
        message: "อัพเดทราคาเสร็จสิ้น",
        updated: success,
        total: updates.length
    });
});

/* ================================
   Start Server
================================ */
app.listen(3000, () => console.log("Server running on port 3000"));
