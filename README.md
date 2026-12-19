# Lotclair

Compare delivered costs across suppliers in a small sourcing event. Open **index.html** in a modern browser. The app starts in French. Choose **EN** or append **#en** to the URL for English. No installation, account or hosted service is required to run the local version.

## Try the one-cent decision

Open the generated HTML file with **#cent-en** at the end of its address, or use **#cent-fr** for French. The fragment stays in the browser. A fictional kitchen has two offers for chickpeas. Choose one to see how an order minimum changes the price of the whole delivery. Open either outcome to inspect each supplier and the reassigned items. **Undo change** returns to the starting basket. The link only selects this built-in example on first load and cannot import quotes or place an order.

## Try these decisions

1. The eight-item kitchen example needs delivery within three days. Compare the two-supplier cost of €2,425.15 before tax with the best single-supplier cost of €2,711.25.
2. Click **Long-grain rice**. Forcing Atlas raises the cost of the entire order by €170.70. Reassigning the remaining items is part of this calculation.
3. Reduce the deadline to two days. The best cost becomes €2,655.90. At zero days no supplier qualifies. Undo each change to return to the example.
4. Open **Order sheets** for a draft broken down by supplier. Confirm quantities, stock and terms independently. The app cannot place or transmit orders.

## Negotiating a price

Choose **Order plan → Price target**. The sample opens with an alternative offer for peeled tomatoes from Cime. Keep the savings goal at €20. Enter €11.06, then €11.05 per pack. The first price saves €19.90 on the complete basket and the second saves €20.15. Click **Apply to matrix** to try the change, then **Undo change** to reverse it. No price is sent to a supplier.

Try **Chickpeas → Atlas** with the same goal. This stress test uses deliberately unrealistic discounts to show why a lower unit price need not be better. Both €0.01–€0.35 and €1.25–€2.04 qualify. At €1.25 per pack, 17 packs plus tomatoes and lemons add up to €450.05 before freight at Atlas. Cutting the pack price to €1.24 puts the same allocation at €449.88, below the €450 minimum. Reassigning oil and lemons restores feasibility. The best total jumps from €2,391.70 to €2,420.18.

For a selected offer, reserve one supplier slot and price all possible assignments of the other items to the remaining suppliers. For each possible bundle at the selected supplier, the total is a fixed cost plus a whole number of packs times the proposed price. The minimum and free delivery threshold delimit the valid price intervals. Intersect those intervals with the desired saving and merge their union. This finds disconnected price ranges exactly. A single binary search could miss them.

The largest qualifying price assumes only that one quote changes. The simulation ignores unsolicited extras, rebates on unrelated products, taxes and volume rules. Validate the quoted terms with the supplier.

## Replace the sample

Choose **File** and **Start a new basket**. Change the supplier names and terms on **Suppliers**. Click an item or a pack price to edit its row. Prices are euros before tax, per whole pack. Type 0 in the shipping threshold to disable that threshold. Use a zero fee for unconditional free shipping.

Use **Paste quotes** to replace all lines while retaining supplier terms. Each row contains item, unit, quantity needed, then pack quantity and pack price for every supplier in the displayed order. Use kg, L or pc. No header. Use tabs or semicolons and a dot or comma for decimals. Leave both fields empty for an unavailable quote. The following two lines are an example for two suppliers with no minimum.

    Rice;kg;55;10;25,99;5;11,99
    Trays;pc;350;100;25;200;44

Save with **File → Save JSON file** before closing the tab. The file contains the supplier terms and all quotes in clear text. Store it privately. Uploading quotations is unnecessary. The browser calculates locally, with no analytics, external fonts, API or persistent browser storage. The host can still log requests for the HTML if you serve it online.

## Model

A complete allocation assigns each line to exactly one eligible supplier and pays for the smallest integer number of packs covering that line. Minimum spend and the free-shipping threshold apply to each supplier's merchandise subtotal. The engine adds one freight fee per participating supplier if required. Ties favor fewer suppliers. Surplus is shown. Tax, quantity discounts, splitting an item and buying extra stock solely to reach a threshold are outside this model.

For each supplier the engine prices every feasible subset of lines. It then processes suppliers one at a time. Each state records the lowest cost for a subset with exactly k suppliers. A transition skips the supplier or assigns it a nonempty subset disjoint from the previous purchase. Every valid partition has one of these last steps, so induction yields the optimum for this model. Backtracking reconstructs the pack counts. With n items and m suppliers, the work is O(m² 3ⁿ) and reconstruction storage is O(m² 2ⁿ). Limits are 12 lines and 5 suppliers. Monetary calculations use integer cents. Quantities use thousandths of the base unit, and pieces must be whole.

## Rebuild and verify

With Node.js 24 installed, run the following commands from the repository root. No dependencies are required.

    node build.cjs
    node test.cjs
    node targets.cjs
    node walkthrough.cjs
    node release.cjs

The deterministic suite compares every feasible supplier count with exhaustive enumeration across 1,400 generated cases. It also covers thresholds, invalid inputs, missing offers and the largest supported grid. A second suite checks 950 baskets, including 19,808 revised prices compared cent by cent with a separate exhaustive implementation. The walkthrough reconciles the worked example in English and French. The release test rebuilds in memory, requires exactly one deployable file, checks basic privacy properties and prints a SHA-256 digest. The generated public folder contains a single HTML file. Serve only that folder if deploying.

## Static hosting

The AWS Amplify skill from the Agent Toolkit for AWS was installed locally in the project and consulted for the static build. The app uses a prebuilt public folder and browser fragments for the guided example. No server route, rewrite rule or database is required. From an initialized Amplify project with an approved free-tier environment, the intended deployment input is only the output of the build, using `aws amplifygen3 deploy --prebuilt public`. Do not deploy the parent directory. The offline copy has no AWS dependency.

See [the deployment notes](AMPLIFY.md) for the reasoning behind the static build.

## License

[MIT](LICENSE) · Copyright (c) 2026 Yehuda Chelli.
