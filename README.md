# Shop Goods

**Hackathon vertical** — Industries  
**Built for** — Small shop and supermarket owners

Shop Goods helps shopkeepers turn daily stock records into reorder decisions. It brings sales, deliveries, expiry and costs together so an owner can see what is on the shelf, what is already on order and what may run out before the next delivery.

## Run the prototype

Download or clone the repository, then open `index.html` in a modern browser. The file contains the complete standalone prototype in HTML, CSS and JavaScript. There is no build step, package installation or server setup. The interface also offers English and Hindi output.

## What to try

| Tab | What you can do |
| --- | --- |
| Add Goods | Browse or search a scrollable catalog of 240 sample products. Pick a size or brand variant, or enter your own goods with stock details, supplier lead time and an optional expiry date. |
| Stock Updates | Record daily unit sales and receipts by variant. The prototype calculates shelf stock from the recorded quantities and tracks incoming stock separately. Enter an optional expected delivery date for an existing order. |
| Profit & Loss | Review recorded sales margins using purchase and selling prices, see spoilage costs and record other expenses to calculate the resulting profit or loss. |
| Recommendations | Review reorder quantities and see when to wait or hold based on estimated demand, supplier lead time, incoming stock and expiry risk. |

## How reorder suggestions work

Demand is estimated per variant. The prototype uses a 15-day daily sales average when at least 15 units sold during that period. For slower movers it uses a 60-day average. It compares estimated time to stockout with the supplier's lead time. The estimate counts the unreceived balance of an order when its expected delivery date is today or later and falls before shelf stock is projected to run out. Excess units likely to expire, zero estimated demand or recorded spoilage costs exceeding the profit on recorded sales can trigger a hold. Stock already past its expiry date is flagged for removal.

## Demo assumptions

The catalog, inventory records and supplier data are samples. The spreadsheet-linking flows for Excel on OneDrive and Google Sheets, along with backend behavior, are simulated in the browser. The standalone preview has no persistent backend, and changes made during the demo may reset after a reload.
