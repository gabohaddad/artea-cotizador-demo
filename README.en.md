# ARTEA Quoting Tool · User Guide

[Open the public demo](https://gabohaddad.github.io/artea-cotizador-demo/) · [Leer en español](README.md)

ARTEA is a quoting and profitability tool for paint and material sales, turnkey installation, and fixed-price projects. **It helps you determine the selling price needed to achieve your target profit margin**, based on estimated costs. Compare labor costs per square meter or per day and assess how commissions or partner arrangements affect profitability before issuing a quote. Then generate a PDF proposal and track sales, payments, and outstanding balances.

The demo requires no account. The catalog includes 542 Spiver and Novacolor product presentations, with coverage rates where available. Prices and costs are fictional. Use sample customer details. Drafts, quotes, and payments stay in your browser. You can download PDFs. Direct email and WhatsApp delivery are disabled.

## Price a quote for a target margin

1. In **Advanced** mode, estimate materials, labor, and shared job costs. Compare labor methods using the same scope.
2. Use your target profit margin to set the pre-tax selling price. Check how commissions and discounts affect the result.
3. Compare the proposed price with the estimated profitability before generating the PDF.

**Illustrative example.** If estimated costs are USD 750 and your target margin is 25% of sales, the pre-tax price is USD 1,000, assuming no commissions or discounts. Estimated profit is USD 250, or 25% of the selling price. Review the margin again if costs or commercial terms change.

## Modules

| Module | What you can do |
| --- | --- |
| New Quote | Enter the customer and project, add line items, and check the total. |
| Commercial Terms | Review the terms that apply to the proposal before generating the PDF. |
| Catalog | Browse Spiver and Novacolor products, packaging, coverage rates, and sample prices. |
| Technical Advisor | Open the area reserved for technical guidance. Use catalog coverage and the quoting tools for the examples in this guide. |
| History | Review finalized proposals and create a revision when prices or the scope of work change. |
| Payments and Receipts | Record sample payments against a finalized quote, check the outstanding balance, and create receipts. |
| Sales Report | Filter won sales by closing date and export the results as CSV. |

## Your first quote in five minutes

1. Open **New Quote**. Under **Customer and Project**, enter **Sample Customer** and **Living Room Renovation**.
2. Select **Product Sales**. Choose a product, confirm its package size, and enter the quantity.
3. Select **Add Products**. Check the line item, subtotal, ITBMS (Panama sales tax), and total. If you add a discount, review the updated total.
4. Review **Commercial Terms**, return to the quote, and select **Continue · Review PDF Output**. Select **Download PDF**.
5. To test collections, complete the finalization steps on screen, check that the proposal appears in **History**, and open it in **Payments and Receipts**.

## Choose how to price each line item

| Quote type | When to use it | What to enter |
| --- | --- | --- |
| Product Sales | The customer buys packaged materials. | Product, package size, and quantity. |
| Turnkey per m² | The quote includes materials and installation. | Area, waste allowance, finish, system materials, labor, and selling price per m². |
| Signature Wall | The customer agrees to a fixed price for a decorative wall or custom design. | Surface, scope, and fixed price. Review costs in Advanced mode if needed. |

### Price turnkey work by area

1. Choose **Turnkey per m²** and identify the room and surface.
2. Choose **By Dimensions** to enter width, height, and quantity, and deduct openings where applicable. Choose **Direct Area** if you already know the area. A 5 m × 4 m wall without openings has 20 m² of surface area. With a 10% waste allowance, the billable area is 22 m².
3. Select and confirm a finish. Review its coverage and add the appropriate primer, base coat, finish, or sealer.
4. Enter labor and the selling price. Review the cost and profitability calculation. Enter shared job costs once, in the overall analysis, when applicable.
5. Add the line item and check the effect of other items, discounts, and tax on the proposal total.

### Basic and Advanced modes

Use **Basic** for a quick quote and PDF. Use **Advanced** to review materials, labor per m² or per day, commission, and profitability. Check the cost of doing the job and the customer-facing price separately.

## From proposal to payment

### Drafts, history, and revisions

A draft is a quote you can keep editing. A finalized proposal appears in History under its proposal number. If the customer requests changes, open the original proposal and create a revision so you can refer back to the previous version.

Review the scope and total in the exported PDF. Proposals and receipts in the demo do not replace tax invoices.

### Payments and receipts

1. Open **Payments and Receipts** and choose a finalized proposal that is still active.
2. Review the contract amount, total paid, and outstanding balance.
3. Enter a payment date, a sample amount up to the outstanding balance, a payment method, and an optional reference.
4. Save the payment and check the new balance and receipt in payment history.
5. A partial payment changes the status to **Partially Paid**. A zero balance changes it to **Paid**. If you void a sample receipt, check the recalculated balance.

### Sales report

Open **Sales Report**, enter a **From** and **To** date, and select **Apply Filter**. The report includes won sales by closing date. For proposals with valid payments, the first payment determines the closing date. The table shows the pretax amount, ITBMS, invoice total, collected amount, and balance as of the end date. Voided receipts are excluded.

To try it, record a sample payment and select a period that includes its date. Use **Download CSV** to review the results in Excel or Google Sheets.

## Troubleshooting

- **You cannot add a line item.** Check the product, quantity or area, and required pricing fields.
- **The total still shows zero.** Add the line item after entering its details.
- **A proposal is missing from Payments.** Make sure it was finalized and remains active.
- **The report is empty.** Check the proposal's sales status and closing date.
- **You opened the demo on another device.** Each browser profile has its own local records.

## Run locally

From the repository root, run `python -m http.server 8000` and open [localhost:8000](http://localhost:8000). The public site is served by GitHub Pages from the root of the **main** branch.
