const express = require("express");
const multer = require("multer");
const csv = require("csv-parser");
const cors = require("cors");
const fs = require("fs");
const validateRow = require("./validators");

const app = express();
app.use(cors());

const upload = multer({ dest: "uploads/" });

app.post("/upload", upload.single("file"), (req, res) => {
    const accepted = [];
    const rejected = [];
    let total = 0;

    fs.createReadStream(req.file.path)
        .pipe(csv())
        .on("data", (row) => {
            total++;
            const reason = validateRow(row);

            if (reason) {
                rejected.push({
                    rowNumber: total,
                    data: row,
                    reason
                });
            } else {
                accepted.push(row);
            }
        })
        .on("end", () => {
            fs.unlinkSync(req.file.path);

            res.json({
                metrics: {
                    total,
                    accepted: accepted.length,
                    rejected: rejected.length
                },
                accepted,
                rejected
            });
        });
});

app.listen(5000, () => {
    console.log("Backend running on port 5000");
});

//to run the project, first start the backend. Open a terminal, go to the backend folder, install dependencies if it’s the first time (npm init -y and npm install express multer csv-parser cors), and then start the server
// using node server.js. The backend should start without errors and keep running, and it will be available at http://localhost:5000. Next, open another terminal and go to the frontend folder. If the React app is not already created, run npx create-react-app .,
// otherwise just install dependencies if needed using npm install. Start the frontend with npm start, which will automatically open the application in the browser at http://localhost:3000. To test the system, upload a CSV file with headers exactly matching
// name,price,quantity. After selecting the file and clicking Upload, the system processes the CSV and displays metrics along with accepted and rejected records, including clear reasons for rejection. The search feature only works when at
// least three characters are entered, so typing one or two characters does not trigger filtering, while typing three or more characters performs the search. Repeating the same search does not call the backend again because the results are cached in the browser,
// which can be verified using the Network tab in DevTools.
// The correct order of execution is always to run the backend first, then the frontend, and finally access the application through the browser.
// Common issues include “Failed to fetch” errors when the backend is not running or the wrong port is used, missing node modules which can be fixed using npm install, and CSV files not working if the headers do not match the expected format.
//npm install chart.js react-chartjs-2
