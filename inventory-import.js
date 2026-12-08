"use strict";

function workbookRows(buffer,sheetName) {
  const workbook = XLSX.read(buffer, {type:"array",cellDates:false,sheetRows:5100});
  const sheet = workbook.Sheets[sheetName] || workbook.Sheets[workbook.SheetNames[0]];
  return {
    rows:sheet ? XLSX.utils.sheet_to_json(sheet,{header:1,raw:true,defval:null}) : [],
    date1904:workbook.Workbook?.WBProps?.date1904===true
  };
}

const cellText = value => String(value ?? "").trim();
const normalizeHeader = value => cellText(value).toLowerCase();

function calendarDate(value,date1904) {
  let date=cellText(value);
  if (typeof value==="number") {
    // Excel stores the calendar day as a serial number, with time in the fractional part.
    const parts=Number.isFinite(value) && XLSX.SSF.parse_date_code(Math.floor(value),{date1904});
    if (!parts) return null;
    const pad=(number,width)=>String(number).padStart(width,"0");
    date=`${pad(parts.y,4)}-${pad(parts.m,2)}-${pad(parts.d,2)}`;
  }
  if (!date) return "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const utc=Date.parse(date);
  return Number.isFinite(utc) && new Date(utc).toISOString().slice(0,10)===date ? date : null;
}

function readInventory(buffer) {
  const {rows,date1904} = workbookRows(buffer,"Inventory");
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
    const expiry = calendarDate(get("expiry date"),date1904);
    const key = sku.toUpperCase();
    if (!/^[A-Z0-9_-]{1,70}$/i.test(sku) || ids.has(key) || !name || !size ||
        !Number.isFinite(stock) || stock < 0 || expiry===null ||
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

const dailyColumns = {
  sold:["Units sold","Units sold today"],
  received:["Units received","Units received today"],
  damaged:["Damaged or spoiled units","Damaged units","Spoiled units","Units damaged","Units spoiled","Units damaged today"]
};

function readDailyStock(buffer,today) {
  const {rows,date1904}=workbookRows(buffer,"Daily stock");
  const headersAt=rows.findIndex(row=>row.some(cell=>normalizeHeader(cell)==="product id"));
  if (headersAt<0) throw new Error("dailyHeaders");
  const headers=rows[headersAt].map(normalizeHeader);
  const fields=Object.entries(dailyColumns).map(([field,aliases])=>[field,
    headers.map((header,index)=>aliases.some(alias=>normalizeHeader(alias)===header)?index:-1).filter(index=>index>=0)]);
  if (fields.every(([,columns])=>!columns.length)) throw new Error("dailyHeaders");
  const idAt=headers.indexOf("product id"), dateAt=headers.indexOf("date");
  const entries=[];
  for (const [offset,row] of rows.slice(headersAt+1).entries()) {
    const change={};
    const sheetRow=headersAt+offset+2;
    for (const [field,columns] of fields) {
      const values=columns.map(index=>row[index]).filter(cell=>cellText(cell)!=="");
      if (!values.length) continue;
      const numbers=values.map(Number);
      const total=numbers.reduce((sum,number)=>sum+number,0);
      if (field!=="damaged" && numbers.length>1 ||
          numbers.some(number=>!Number.isFinite(number)||number<0) || !Number.isFinite(total)) {
        throw Object.assign(new Error("dailyRow"),{row:sheetRow});
      }
      change[field]=total;
    }
    if (!Object.keys(change).length) continue;
    const date=calendarDate(row[dateAt],date1904);
    if (date===null || date && date!==today) throw Object.assign(new Error("dailyDate"),{row:sheetRow});
    entries.push({id:cellText(row[idAt]).toUpperCase(),row:sheetRow,change});
  }
  if (!entries.length) throw new Error("empty");
  if (entries.length>5000 || rows.length>=5100) throw new Error("size");
  return entries;
}
