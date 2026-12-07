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
| Stock Updates | Edit sales, receipts, buy and sell prices, and expiry by product. Shelf stock reflects the recorded quantities and incoming stock remains separate. |
| Profit & Loss | Review recorded sales margins using purchase and selling prices, see spoilage costs and record other expenses to calculate the resulting profit or loss. |
| Recommendations | Review reorder quantities and see when to wait or hold based on estimated demand, supplier lead time, incoming stock and expiry risk. |

## How reorder suggestions work

Demand is estimated per variant. The prototype uses a 15-day daily sales average when at least 15 units sold during that period. For slower movers it uses a 60-day average. It compares estimated time to stockout with the supplier's lead time. The estimate counts the unreceived balance of an order when its expected delivery date is today or later and falls before shelf stock is projected to run out. Excess units likely to expire, zero estimated demand or recorded spoilage costs exceeding the profit on recorded sales can trigger a hold. Stock already past its expiry date is flagged for removal.

## Demo assumptions

The starting catalog, inventory records and supplier data are samples. Imported products can use recorded sales for today to estimate demand. The workbook format does not provide sales history.

## Import an inventory

In **Add Goods**, select **Import spreadsheet**, choose an `.xlsx` file under 5 MB, then select **Import workbook**. Use the **Inventory** sheet or make inventory the first worksheet. The required headers are `Product ID`, `Product`, `Pack size` and `Stock units`. Optional headers are `Brand` or `Sample brand`, `Category`, `Batch ID`, `Expiry date`, `Cost (INR)` and `Price (INR)`. The included workbook format uses one row and one batch per product ID.

The first import replaces the sample catalog and keeps manually added products. Each later import updates matching product IDs, enters their stock counts from the workbook and resets their daily sales and receipt entries. Other products stay in the catalog. The app reads the file locally and stores inventory and edits in the current browser. To bring in edits made in Excel or Google Sheets, save or download the workbook as `.xlsx` and import it again.
