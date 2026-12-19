const mongoose = require("mongoose");
mongoose
  .connect(process.env.DB_base)
  .then(() => {
    console.log("Database connection established");
  })
  .catch((err) => {
    console.log("Unable to connect to db " + err);
  });
