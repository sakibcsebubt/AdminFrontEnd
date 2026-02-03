const fs = require("fs");
const path = require("path");

const releaseNoteDir = path.join(__dirname, "src", "assets", "release");
const indexFilePath = path.join(__dirname, "src", "assets", "release", "index.json");

fs.readdir(releaseNoteDir, (err, files) => {
    if(err) {
        console.error("Error reading the release directory:", err);
        process.exit(1);
    }

    const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

    let releaseNotes = files.filter(fileName => fileName !== "index.json");
    releaseNotes = releaseNotes.map(fileName => fileName.substring(0, fileName.lastIndexOf('.')));
    releaseNotes = releaseNotes.sort(collator.compare).reverse();

    const outputData = {
        releaseNotes
    };

    fs.writeFile(indexFilePath, JSON.stringify(outputData, null, 2), 'utf-8', err => {
        if(err) {
            console.error("Error writing the release note index file:", err);
            process.exit(1);
        }
    });
});