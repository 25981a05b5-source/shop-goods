# Shop Goods

**Hackathon vertical** — Industries  
**Built for** — Small shop and supermarket owners

Shop Goods helps shopkeepers turn daily stock records into reorder decisions. It brings sales, deliveries, expiry and costs together so an owner can see what is on the shelf, what is already on order and what may run out before the next delivery.

## Run the prototype

Download or clone the repository, then open `index.html` in a modern browser. Keep its accompanying JavaScript and `vendor` directory in place. There is no build step, package installation or server setup. The interface offers English and Hindi output. The app uses the bundled SheetJS Community Edition to read Excel workbooks in the browser.

## What to try

| Tab | What you can do |
| --- | --- |
| Add Goods | Browse 240 sample products, add items manually, or import an Excel (.xlsx) inventory. |
| Stock Updates | Edit sales, receipts, damaged units, prices, and expiry, or upload a daily Excel sheet. Sold and damaged units reduce shelf stock. |
| Profit & Loss | Review recorded sales margins, damage and spoilage losses at buy price, and entered expenses. |
| Recommendations | Review reorder quantities and see when to wait or hold based on estimated demand, supplier lead time, incoming stock and expiry risk. |

## How reorder suggestions work

Demand is estimated per variant. The prototype uses a 15-day daily sales average when at least 15 units sold during that period. For slower movers it uses a 60-day average. It compares estimated time to stockout with the supplier's lead time. The estimate counts the unreceived balance of an order when its expected delivery date is today or later and falls before shelf stock is projected to run out. Excess units likely to expire, zero estimated demand or recorded spoilage costs exceeding the profit on recorded sales can trigger a hold. Stock already past its expiry date is flagged for removal.

## Demo assumptions

The starting catalog, inventory records and supplier data are samples. Imported products estimate demand from up to 15 recorded sales days, including any sales entered today. The inventory workbook does not supply historical sales.

## Import an inventory

In **Add Goods**, select **Import spreadsheet**, choose an `.xlsx` file under 5 MB, then select **Import workbook**. Use the **Inventory** sheet or make inventory the first worksheet. The required headers are `Product ID`, `Product`, `Pack size` and `Stock units`. Optional headers are `Brand` or `Sample brand`, `Category`, `Batch ID`, `Expiry date`, `Cost (INR)` and `Price (INR)`. The included workbook format uses one row and one batch per product ID.

The first import replaces the sample catalog and keeps manually added products. A later inventory import sets the shelf count for each matching Product ID to the workbook’s **Stock units**. It keeps that day’s sales, receipts and damage, older records, and pending orders. Further edits to those daily totals change shelf stock only by the difference. Other products stay in the catalog. Blank workbook prices keep existing prices. Enter a price in the workbook to update it, or clear it manually in **Stock Updates**. The app reads Excel files locally and stores inventory and edits in the current browser.

## Upload daily stock totals

In **Stock Updates**, download the daily template. It lists the current inventory and product IDs. Enter the day's total **Units sold**, **Units received**, and **Damaged or spoiled units** where applicable. Save the workbook and use **Upload daily Excel** on the same screen.

Each populated quantity replaces that field's total for today. Leave a cell blank to keep its current value, or enter zero to clear the quantity. The app validates all rows before applying changes and rejects duplicate or unknown product IDs. If supplied, a row's date must match today. Re-uploading an identical file leaves the totals unchanged. For the next day, download a fresh template. Daily entries roll over when the app next opens or refreshes its view. Closing stock carries forward. Earlier days keep the sales margin and damage cost recorded when each day closed. Price edits apply to today’s totals. For older saved sales with quantities only, Shop Goods estimates margin using the prices saved before the change. The Profit & Loss tab flags missing amounts and excludes them from totals. The expense field holds the entered total for the displayed period until you update it.
