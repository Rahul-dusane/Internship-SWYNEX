import fs from "fs";
import path from "path";

// It keeps the original data read-only, save output to working dir .
const inputPath = path.join(import.meta.dirname, 'practice-data.csv');
const outputDir = path.join(import.meta.dirname, 'working');
const outputPath = path.join(outputDir, "inventory-data.json");

// Read the csv file as the plan text
const rawText = fs.readFileSync(inputPath, "utf-8");

// Split raw data in to lines for both windows and mac/linux and remove blank trailing lines .
const lines = rawText.split(/\r?\n/).filter((line) => line.trim() !== "");

// Will consider very first line of the practice-data.csv file as the header .
const headers = lines[0].split(",").map((h) => h.trim());

// Convert it line after the header into the object .
const records = lines.slice(1).map((line, index) => {
    const value = line.split(",").map((v) => v.trim());
    
    // Unique id for each object .
    const row = {id: index + 1};

    headers.forEach((header, colIndex) => {
        const rawValue = value[colIndex];
        
        if(rawValue === undefined || rawValue === ""){
            row[header] = null;
            return ;
        }

        // Convert the quantity and reorder_level into numbers .
        if(header === "quantity" || header === "reorder_level"){
            const num = Number(rawValue);
            row[header] = Number.isNaN(num) ? rawValue : num;
        }else{
            row[header] = rawValue;
        }
    });
    return row;
});

// Sava the object to working/inventory-data.json file .
fs.mkdirSync(outputDir, {recursive : true});
fs.writeFileSync(outputPath, JSON.stringify(records, null, 2), "utf-8");

console.log(`Header (${headers.length}): `, headers);
console.log(`Records parsed: ${records.length}`);
console.log(`First 2 records: `, records.slice(0, 2));
console.log(`Saved working copy to: ${outputPath}`);
