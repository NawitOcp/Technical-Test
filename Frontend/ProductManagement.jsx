import React, { useState } from "react";

export default function ProductManagement() {
  const categories = ["ทั้งหมด", "อาหาร", "เครื่องดื่ม", "ของใช้", "เสื้อผ้า"];
  const sortOptions = [
    { value: "", label: "ไม่จัดเรียง" },
    { value: "price-asc", label: "ราคาต่ำ → สูง" },
    { value: "price-desc", label: "ราคาสูง → ต่ำ" },
    { value: "stock-asc", label: "สต็อกน้อย → มาก" },
    { value: "stock-desc", label: "สต็อกมาก → น้อย" },
  ];

  // Mock Data
  const [products, setProducts] = useState([
    { id: 1, name: "ข้าวผัด", sku: "FOOD001", price: 45, stock: 20, category: "อาหาร", createdAt: new Date() },
    { id: 2, name: "น้ำส้ม", sku: "DRINK001", price: 25, stock: 50, category: "เครื่องดื่ม", createdAt: new Date() },
    { id: 3, name: "สบู่", sku: "CARE001", price: 35, stock: 0, category: "ของใช้", createdAt: new Date() },
    { id: 4, name: "เสื้อยืด", sku: "CLOTH001", price: 299, stock: 5, category: "เสื้อผ้า", createdAt: new Date() }
  ]);

  const [selectedCategory, setSelectedCategory] = useState("ทั้งหมด");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("");

  // Add product form
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    price: "",
    stock: "",
    category: "อาหาร"
  });

  const validate = {
    name: formData.name.length >= 3,
    sku: formData.sku.length >= 3 && !products.some(p => p.sku === formData.sku),
    price: Number(formData.price) > 0,
    stock: Number(formData.stock) >= 0
  };
  const formValid = Object.values(validate).every(Boolean);

  // Filtering
  const getFilteredProducts = () => {
    let list = [...products];

    if (selectedCategory !== "ทั้งหมด") {
      list = list.filter(p => p.category === selectedCategory);
    }

    // A+1: Search keyword
    if (search.trim() !== "") {
      const keyword = search.toLowerCase();
      list = list.filter(
        p =>
          p.name.toLowerCase().includes(keyword) ||
          p.sku.toLowerCase().includes(keyword)
      );
    }

    // A+2: Sorting
    if (sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc") list.sort((a, b) => b.price - a.price);
    if (sortBy === "stock-asc") list.sort((a, b) => a.stock - b.stock);
    if (sortBy === "stock-desc") list.sort((a, b) => b.stock - a.stock);

    return list;
  };

  // Summary
  const totalValue = getFilteredProducts().reduce((sum, p) => sum + p.price * p.stock, 0);

  // Sell product
  const sellProduct = (id) => {
    setProducts(prev =>
      prev.map(p => {
        if (p.id === id && p.stock > 0) return { ...p, stock: p.stock - 1 };
        return p;
      })
    );
    alert("ขายสินค้าสำเร็จ!");
  };

  // Add product
  const handleAddProduct = (e) => {
    e.preventDefault();

    const newProduct = {
      id: products.length + 1,
      ...formData,
      price: Number(formData.price),
      stock: Number(formData.stock),
      createdAt: new Date()
    };

    setProducts([...products, newProduct]);
    setFormData({ name: "", sku: "", price: "", stock: "", category: "อาหาร" });
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Product Management (A+2)</h1>

      {/* Filters */}
      <div className="flex gap-4 mb-4">
        <select className="border p-2" value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)}>
          {categories.map(c => <option key={c}>{c}</option>)}
        </select>

        {/* Search (A+1) */}
        <input
          className="border p-2 flex-1"
          placeholder="ค้นหา (ชื่อสินค้า / SKU)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {/* Sorting (A+2) */}
        <select className="border p-2" value={sortBy} onChange={e => setSortBy(e.target.value)}>
          {sortOptions.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      {/* Product Table */}
      <table className="w-full border">
        <thead className="bg-green-300">
          <tr>
            <th className="border p-2">SKU</th>
            <th className="border p-2">ชื่อสินค้า</th>
            <th className="border p-2">หมวดหมู่</th>
            <th className="border p-2">ราคา</th>
            <th className="border p-2">สต็อก</th>
            <th className="border p-2">จัดการ</th>
          </tr>
        </thead>
        <tbody>
          {getFilteredProducts().map(p => (
            <tr key={p.id} className={p.stock === 0 ? "bg-red-200" : ""}>
              <td className="border p-2">{p.sku}</td>
              <td className="border p-2">{p.name}</td>
              <td className="border p-2">{p.category}</td>
              <td className="border p-2">{p.price.toFixed(2)}</td>
              <td className={`border p-2 ${p.stock < 10 ? "text-red-600 font-bold" : ""}`}>{p.stock}</td>

              <td className="border p-2">
                <button
                  disabled={p.stock === 0}
                  onClick={() => sellProduct(p.id)}
                  className="px-3 py-1 bg-blue-500 text-white rounded disabled:opacity-50"
                >
                  ขาย
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Summary */}
      <div className="mt-4 p-3 bg-gray-100 rounded">
        <p>จำนวนสินค้าทั้งหมด: {getFilteredProducts().length}</p>
        <p>มูลค่ารวม: {totalValue.toFixed(2)} บาท</p>
      </div>

      {/* Add Product Form */}
      <form className="mt-6 grid grid-cols-2 gap-4" onSubmit={handleAddProduct}>
        <input
          className="border p-2"
          placeholder="ชื่อสินค้า"
          value={formData.name}
          onChange={e => setFormData({ ...formData, name: e.target.value })}
        />
        {!validate.name && <span className="text-red-500 col-span-2">ชื่อสินค้าต้อง ≥ 3 ตัว</span>}

        <input
          className="border p-2"
          placeholder="SKU"
          value={formData.sku}
          onChange={e => setFormData({ ...formData, sku: e.target.value })}
        />
        {!validate.sku && <span className="text-red-500 col-span-2">SKU ต้องไม่ซ้ำ และ ≥ 3 ตัว</span>}

        <input
          className="border p-2"
          type="number"
          placeholder="ราคา"
          value={formData.price}
          onChange={e => setFormData({ ...formData, price: e.target.value })}
        />
        {!validate.price && <span className="text-red-500 col-span-2">ราคาต้อง > 0</span>}

        <input
          className="border p-2"
          type="number"
          placeholder="สต็อก"
          value={formData.stock}
          onChange={e => setFormData({ ...formData, stock: e.target.value })}
        />
        {!validate.stock && <span className="text-red-500 col-span-2">สต็อกต้อง ≥ 0</span>}

        <select
          className="border p-2"
          value={formData.category}
          onChange={e => setFormData({ ...formData, category: e.target.value })}
        >
          {categories.filter(c => c !== "ทั้งหมด").map(c => <option key={c}>{c}</option>)}
        </select>

        <button
          disabled={!formValid}
          className="bg-green-500 text-white p-2 rounded col-span-2 disabled:opacity-50"
        >
          เพิ่มสินค้า
        </button>
      </form>
    </div>
  );
}
