# Shop Goods

**Hackathon vertical** — Industries  
**Built for** — Small shop and supermarket owners

Shop Goods helps shopkeepers turn daily stock records into reorder decisions. It brings sales, deliveries, expiry and costs together so an owner can see what is on the shelf, what is already on order and what may run out before the next delivery.

## Run the prototype

Download or clone the repository, then open `index.html` in a modern browser. Keep its accompanying JavaScript and `vendor` directory in place. There is no build step, package installation or server setup. The interface offers English and Hindi output. The app uses the bundled SheetJS Community Edition to read Excel workbooks in the browser.

## What to try

| Tab | What you can do |
| --- | --- |
| Stock | Start with an empty inventory. Add products manually or import an Excel (.xlsx) inventory. |
| Daily Sales | Edit sales, receipts, damaged units, prices, and expiry, or upload a daily Excel sheet. Sold and damaged units reduce shelf stock. |
| Earnings | Review recorded sales margins, damage and spoilage losses at buy price, and entered expenses. |
| Recommendations | See one priority product each for **Buy**, **Sell at a discount**, and **Do not buy**, when applicable. |

## How reorder suggestions work

Demand is estimated per variant. Built-in demo products use a 15-day daily sales average when at least 15 units sold during that period. For slower movers the demo uses a 60-day average. Each product can appear in one card. The app uses these rules:

- **Buy** shows the most urgent stockout relative to supplier lead time. Pending stock counts when a recorded delivery date is today or later and falls by the projected stockout. Previously marked orders stay out of this card.
- **Sell at a discount** prioritizes the nearest expiry within the next 1–7 days when estimated sales leave stock unsold. The suggested price is 10% below the selling price, or 20% below when two days or less remain, rounded to paise and kept at or above buy cost. The card explains when the recorded prices leave no room for a discount.
- **Do not buy** prioritizes expired stock, then items expiring today, confirmed losses, and excess stock with at least three recorded sales days. Expiry is recorded by date, so the expiry day itself is excluded from discount suggestions.

Recommendations are advisory. They leave inventory prices and purchase orders unchanged.

## First visit

The first-visit guide points to five controls, one at a time. Choose **Next** to continue, **Skip** to close it, or **Done** on the last tip. The browser remembers that the guide was shown. Existing saved shops can continue directly to their inventory.

Choose the sun or moon beside **Your shop** to switch between light and dark. The site follows the device’s theme until you make a choice, then remembers your choice in the current browser.

## Download a six-month Earnings report

In **Earnings**, select **Download six-month report** to save an Excel workbook. It includes a summary, daily totals, sales margins and damage losses by product and date, and a separate list of goods with recorded losses. The report covers today and up to 184 past days available in the current browser. Dates without entries are skipped.

The report marks older sales with estimated or missing amounts. It uses recorded product-specific damage and spoilage costs. The Earnings expense entry covers a rolling seven-day period, so the workbook excludes that entry and undated spoilage from the six-month product totals.

## Try the demo

Judges can open **Stock**, select **Import spreadsheet**, and then select **Add demo data**. Opening the import panel leaves your shop inventory as it is. Selecting the demo button opens 240 sample products with stock, sales, and reorder examples in a separate demo. The Excel workbook form is a separate action. Select **Back to my shop** to return to your own inventory. Demo edits stay in that browser’s separate demo inventory. The app opens in your shop on reload.

New products begin with no sales history. For your own products, demand uses up to 15 recorded sales days, including today when recorded. An inventory workbook supplies the physical shelf count. Daily sales are entered in **Daily Sales**.

Older browser saves keep their real and imported products. The app moves identifiable built-in products and their saved edits into demo mode. An expense total from a mixed save stays with your shop. The original browser save is retained.

## Import an inventory

In **Stock**, select **Import spreadsheet**, choose an `.xlsx` file under 5 MB, then select **Import workbook**. Use the **Inventory** sheet or make inventory the first worksheet. The required headers are `Product ID`, `Product`, `Pack size` and `Stock units`. Optional headers are `Brand` or `Sample brand`, `Category`, `Batch ID`, `Expiry date`, `Cost (INR)` and `Price (INR)`. The included workbook format uses one row and one batch per product ID.

Imports keep existing products with other IDs, including manually added products. In demo mode only, the first inventory import replaces the built-in samples. An inventory import sets the shelf count for each matching Product ID to the workbook’s **Stock units**. It keeps that day’s sales, receipts and damage, older records, and pending orders. Further edits to those daily totals change shelf stock only by the difference. Other products stay in the catalog. Blank workbook prices keep existing prices. Enter a price in the workbook to update it, or clear it manually in **Daily Sales**. The app reads Excel files locally and stores inventory and edits in the current browser.

## Upload daily stock totals

In **Daily Sales**, select **Upload daily Excel** and choose your own `.xlsx` workbook. Use a sheet named **Daily stock** or put the daily records in the first sheet. Include **Product ID** and at least one of these columns: **Units sold**, **Units received**, or **Damaged or spoiled units**. Use the same product IDs as your inventory.

Each populated quantity replaces that field's total for today. Leave a cell blank to keep its current value, or enter zero to clear the quantity. The app validates all rows before applying changes and rejects duplicate or unknown product IDs. If supplied, a row's date must match today. Re-uploading an identical file leaves the totals unchanged. Daily entries roll over when the app next opens or refreshes its view. Closing stock carries forward. Shop Goods keeps today’s sales and up to 184 previous days of per-product sales quantities (about six months) in the current browser. This applies to saved sales going forward. The Earnings view still shows the last seven days. Earlier days keep the sales margin and damage cost recorded when each day closed. Price edits apply to today’s totals. For older saved sales with quantities only, Shop Goods estimates margin using the prices saved before the change. The Earnings tab flags missing amounts and excludes them from totals. The expense field holds the entered total for the displayed period until you update it.
