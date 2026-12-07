"use strict";

function readInventory(buffer) {
  const workbook = XLSX.read(buffer, {type:"array",cellDates:true,sheetRows:5100});
  const sheet = workbook.Sheets.Inventory || workbook.Sheets[workbook.SheetNames[0]];
  const rows = sheet ? XLSX.utils.sheet_to_json(sheet,{header:1,raw:true,defval:null}) : [];
  const normalizeHeader = value => String(value ?? "").trim().toLowerCase();
  const required = ["product id","product","pack size","stock units"];
  const headersAt = rows.findIndex(row => {
    const headers = row.map(normalizeHeader);
    return required.every(header => headers.includes(header));
  });
  if (headersAt < 0) throw new Error("headers");
  const headers = rows[headersAt].map(normalizeHeader);
  const ids = new Set();
  const inventory = [];
  for (const [offset,row] of rows.slice(headersAt+1).entries()) {
    const get = label => row[headers.indexOf(label)];
    const value = label => String(get(label) ?? "").trim();
    if (row.every(cell => cell == null || String(cell).trim() === "")) continue;
    const sku = value("product id");
    const name = value("product");
    const size = value("pack size");
    const quantity = get("stock units");
    const stock = quantity == null || String(quantity).trim()==="" ? NaN : Number(quantity);
    const readPrice = label => {
      const input = value(label);
      return input === "" ? null : Number(input);
    };
    const cost = readPrice("cost (inr)");
    const price = readPrice("price (inr)");
    const expiryCell = get("expiry date");
    const expiry = expiryCell instanceof Date && Number.isFinite(expiryCell.getTime())
      ? expiryCell.toISOString().slice(0,10) : value("expiry date");
    const parsed = new Date(expiry);
    const dateOk = !expiry || /^\d{4}-\d{2}-\d{2}$/.test(expiry) &&
      Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0,10) === expiry;
    const key = sku.toUpperCase();
    if (!/^[A-Z0-9_-]{1,70}$/i.test(sku) || ids.has(key) || !name || !size ||
        !Number.isFinite(stock) || stock < 0 || !dateOk ||
        [cost,price].some(number => number !== null && (!Number.isFinite(number) || number < 0))) {
      const error = new Error("row");
      error.row = headersAt+offset+2;
      throw error;
    }
    ids.add(key);
    inventory.push({
      id:`import-${key}`,sku,name,size,stock,cost,price,expiry,
      brand:value("sample brand") || value("brand"),
      category:value("category") || "other",
      batchId:value("batch id")
    });
  }
  if (!inventory.length) throw new Error("empty");
  if (inventory.length > 5000 || rows.length >= 5100) throw new Error("size");
  return inventory;
}
