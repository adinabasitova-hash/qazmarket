# AI usage

The course rules ask which AI tools we used, what for, and what we checked or changed.
Every member describes their own work. Write only what is true for you.

## darkhanerlan8-hash

| | |
|---|---|
| **Tool** | Claude (Anthropic) |
| **What for** | Comparing the repository with the exam requirements, then writing the missing parts |
| **Code written by AI** | `src/routes/adminProducts.js`, `src/routes/search.js`, roles in `src/helpers.js`, `src/routes/admin.js` and `src/routes/auth.js`, `db/migrate.js`, `db/migrate_staff_catalog.sql`, `seed/seed_ru.sql`, tests 21–32, the Products tab, search block and translation function in `public/app.js`, contrast fixes in `public/style.css` |
| **Other work done by AI** | Connected the FORGE product pictures to the catalog; recorded the backup video by running the real site with an automatic browser |
| **Documents drafted by AI** | `README.md` (top part), `docs/`, the group report, the individual report, this file |
| **Checked by AI** | API tests were run; the pages were opened in an automatic browser in English and Russian, in light and dark theme |
| **Problems found during that check and fixed** | Russian search returned nothing; language and theme buttons were invisible in the light theme; product names and prices were invisible in the dark theme; some Russian pages still had English text |
| **Checked or changed by me** | TODO: run the project, read the code, and write here what you checked or changed yourself |

## Other members

TODO: each member adds a section with the same rows (tool, what for, what was checked or changed). If you did not use AI, write that.

- ## adinabasitova-hash

| | |
|---|---|
| **Tool** | Claude (Anthropic) |
| **What for** | Structure of the catalog filters and the order status logic, a first draft of the API tests, help with the Render deploy (SSL errors) and the Kaspi/Telegram flow, the hard-coded admin password fix |
| **Checked or changed by me** | Tested every filter and order status by hand and in pgAdmin; moved the rating filter to HAVING and put status changes inside a transaction; rewrote the tests for our real API and ran them until all passed; ran the database migration and set the environment variables on Render myself |
- BaltinMiras: TODO
- TulegenovAmir: TODO
- yerzhastaltus-star: TODO
