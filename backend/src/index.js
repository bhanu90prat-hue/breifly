import { createApp } from "./app.js";

const PORT = process.env.PORT || 3001;

createApp().listen(PORT, () => {
  console.log(`Briefly API listening on http://localhost:${PORT}`);
});
