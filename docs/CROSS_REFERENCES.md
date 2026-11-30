# Cross-references ("See also")

When you select a verse and tap **Look up**, Study help lists other verses that speak to it,
most relevant first. Tap one to jump there.

The links come from [OpenBible.info](https://www.openbible.info/labs/cross-references/): about
340,000 cross-references based on the public-domain *Treasury of Scripture Knowledge*, ranked by
community votes. They're free to use under the Creative Commons Attribution licence (CC-BY); the
app shows the credit "Cross-references from OpenBible.info, CC-BY" under every list, which is all
the licence asks.

## Adding them (one time, about two minutes)

1. Download <https://a.openbible.info/data/cross-references.zip> and unzip it. Inside is
   `cross_references.txt`.
2. In the `code-bible` folder, run:

   ```
   node scripts/build-cross-refs.js "C:\path\to\cross_references.txt"
   ```

3. Commit the new `data/cross-refs/` folder and push. (About 2–3 MB, one file per book.)

Until you do this the feature simply stays hidden; nothing else changes.

Options: `--max 20` keeps up to 20 links per verse instead of 12.

## Offline

Once the files are there, they're saved on the device along with the Bible (Settings > Offline),
so cross-references work with no connection too.
